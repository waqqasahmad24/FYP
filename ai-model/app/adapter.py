"""
Temporary Development Adapter for NakshaAI Architectural Instruction Parsing.

IMPORTANT:
This is NOT a trained machine-learning model. It is a clearly labeled,
deterministic development adapter that produces the exact structured JSON contract
expected by the Node.js backend until your custom-trained model checkpoint is placed
in `ai-model/models/`.
"""

import re
from typing import List, Optional
from .schemas import PredictRequest, PredictResponse, RoomContext, ModelInfo


ROOM_TYPE_KEYWORDS = [
    ("master bedroom", "bedroom"),
    ("guest bedroom", "bedroom"),
    ("bedroom", "bedroom"),
    ("washroom", "bathroom"),
    ("bathroom", "bathroom"),
    ("attached bath", "bathroom"),
    ("bath", "bathroom"),
    ("toilet", "bathroom"),
    ("kitchen", "kitchen"),
    ("drawing room", "drawing"),
    ("drawing", "drawing"),
    ("living room", "lounge"),
    ("tv lounge", "lounge"),
    ("lounge", "lounge"),
    ("dining room", "dining"),
    ("dining", "dining"),
    ("store room", "store"),
    ("store", "store"),
]


def _extract_room_type(text: str) -> Optional[str]:
    for phrase, rtype in ROOM_TYPE_KEYWORDS:
        if phrase in text:
            return rtype
    return None


def _match_room(rooms: List[RoomContext], text: str, rtype: Optional[str]) -> Optional[RoomContext]:
    if "master" in text:
        for r in rooms:
            if r.id == "bedroom_1" or "master" in r.name.lower():
                return r
    # Check numbered room references (e.g. "bedroom 2", "bath 2", "washroom 1")
    num_match = re.search(r"(?:bedroom|bed|washroom|bathroom|bath)\s*(\d+)", text)
    if num_match:
        target_num = num_match.group(1)
        for r in rooms:
            if rtype and r.type == rtype and target_num in r.id:
                return r
            if target_num in r.name:
                return r
    for r in rooms:
        if r.id.lower() in text or r.name.lower() in text:
            return r
    if rtype:
        for r in rooms:
            if r.type == rtype:
                return r
    return None


def _extract_amount(text: str, default: float = 2.0) -> float:
    m = re.search(r"(\d+(?:\.\d+)?)\s*(?:ft|feet|foot)?", text)
    if m:
        val = float(m.group(1))
        if 0.5 <= val <= 15:
            return val
    return default


def _extract_zone(text: str) -> Optional[str]:
    if "back" in text or "rear" in text:
        return "rear"
    if "front" in text:
        return "front"
    if "left" in text:
        return "left"
    if "right" in text:
        return "right"
    if "middle" in text or "center" in text or "centre" in text:
        return "middle"
    return None


def _extract_relative_shift(text: str):
    """Detects explicit directional shifts like 'move bath 3 ft right' or 'shift kitchen 2 ft up'."""
    amt = _extract_amount(text, default=2.0)
    has_shift = any(w in text for w in ("by ", "ft", "feet", "foot"))
    if not has_shift:
        return None
    if "left" in text:
        return {"deltaX": -amt, "deltaY": 0}
    if "right" in text:
        return {"deltaX": amt, "deltaY": 0}
    if "back" in text or "rear" in text or "up" in text:
        return {"deltaX": 0, "deltaY": -amt}
    if "front" in text or "down" in text:
        return {"deltaX": 0, "deltaY": amt}
    return None


def parse_instruction(req: PredictRequest) -> PredictResponse:
    text = req.message.lower().strip()
    model_info = ModelInfo()
    rtype = _extract_room_type(text)
    matched = _match_room(req.rooms, text, rtype)

    # 1. REMOVE_ROOM
    if any(k in text for k in ("remove", "delete", "drop")):
        if not matched and not rtype:
            return PredictResponse(
                rejected=True,
                explanation="Could not identify which room or washroom to remove. Example: 'remove store room'.",
                modelInfo=model_info,
            )
        return PredictResponse(
            intent="REMOVE_ROOM",
            roomId=matched.id if matched else None,
            parameters={"roomType": rtype or (matched.type if matched else "store")},
            requiresConfirmation=True,
            explanation=f"Proposed removing {matched.name if matched else rtype}.",
            modelInfo=model_info,
        )

    # 2. ADD_ROOM
    if any(k in text for k in ("add", "include", "create", "insert")):
        if not rtype:
            return PredictResponse(
                rejected=True,
                explanation="Specify which architectural room to add (bedroom, bathroom/washroom, kitchen, lounge, drawing, dining, or store).",
                modelInfo=model_info,
            )
        return PredictResponse(
            intent="ADD_ROOM",
            parameters={
                "roomType": rtype,
                "roomName": rtype.capitalize(),
            },
            requiresConfirmation=True,
            explanation=f"Proposed adding a new {rtype}.",
            modelInfo=model_info,
        )

    # 3. MOVE_ROOM (supports rooms AND washrooms: zones, relative shifts, or "closer to <room>")
    if any(k in text for k in ("move", "shift", "relocate", "change position", "reposition", "closer")):
        if not matched and not rtype:
            return PredictResponse(
                rejected=True,
                explanation="Specify which room or washroom to move (e.g. 'move washroom 1 to the right' or 'move kitchen to the back').",
                modelInfo=model_info,
            )
        params = {"roomType": rtype or (matched.type if matched else None)}

        # Check "closer to <another room>"
        if "closer to" in text or "next to" in text or "near" in text:
            other = next(
                (r for r in req.rooms if (not matched or r.id != matched.id) and r.name.lower() in text),
                None,
            )
            if other:
                params["nearRoomId"] = other.id
                return PredictResponse(
                    intent="MOVE_ROOM",
                    roomId=matched.id if matched else None,
                    parameters=params,
                    requiresConfirmation=True,
                    explanation=f"Proposed moving {matched.name if matched else rtype} next to {other.name}.",
                    modelInfo=model_info,
                )

        # Check relative ft shift
        shift = _extract_relative_shift(text)
        if shift:
            params.update(shift)
            return PredictResponse(
                intent="MOVE_ROOM",
                roomId=matched.id if matched else None,
                parameters=params,
                requiresConfirmation=True,
                explanation=f"Proposed shifting {matched.name if matched else rtype} by ({shift['deltaX']} ft, {shift['deltaY']} ft).",
                modelInfo=model_info,
            )

        # Otherwise move to named zone (front/rear/left/right/middle)
        zone = _extract_zone(text)
        if zone:
            params["targetZone"] = zone
        else:
            params["deltaY"] = -2.0
        return PredictResponse(
            intent="MOVE_ROOM",
            roomId=matched.id if matched else None,
            parameters=params,
            requiresConfirmation=True,
            explanation=f"Proposed moving {matched.name if matched else rtype}" + (f" to the {zone}." if zone else "."),
            modelInfo=model_info,
        )

    # 4. RESIZE_ROOM
    if any(k in text for k in ("increase", "enlarge", "larger", "bigger", "expand", "decrease", "smaller", "shrink", "reduce", "resize")):
        if not matched and not rtype:
            return PredictResponse(
                rejected=True,
                explanation="Specify which room or washroom to resize (e.g. 'increase the master bedroom size').",
                modelInfo=model_info,
            )
        delta = _extract_amount(text, default=2.0)
        if any(k in text for k in ("decrease", "smaller", "shrink", "reduce")):
            delta = -abs(delta)
        return PredictResponse(
            intent="RESIZE_ROOM",
            roomId=matched.id if matched else None,
            parameters={
                "roomType": rtype or (matched.type if matched else None),
                "widthChange": delta,
                "lengthChange": 0,
            },
            requiresConfirmation=True,
            explanation=f"Proposed resizing {matched.name if matched else rtype} width by {delta:+} ft.",
            modelInfo=model_info,
        )

    return PredictResponse(
        rejected=True,
        explanation=(
            "This assistant is restricted to NakshaAI architectural floor-plan actions: "
            "RESIZE_ROOM, MOVE_ROOM, ADD_ROOM, and REMOVE_ROOM."
        ),
        modelInfo=model_info,
    )
