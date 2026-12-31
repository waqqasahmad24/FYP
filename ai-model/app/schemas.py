from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field


class RoomContext(BaseModel):
    id: str
    name: str
    type: str
    width: float
    length: float
    x: float
    y: float


class PredictRequest(BaseModel):
    message: str = Field(..., min_length=2, max_length=1000)
    rooms: List[RoomContext] = Field(default_factory=list)
    plot: Optional[Dict[str, Any]] = None


class ModelInfo(BaseModel):
    mode: str = "development_adapter"
    trainedModelLoaded: bool = False
    notice: str = (
        "Temporary rule-based development adapter active. "
        "No custom-trained AI model checkpoint is loaded yet."
    )


class PredictResponse(BaseModel):
    intent: Optional[Literal["RESIZE_ROOM", "MOVE_ROOM", "ADD_ROOM", "REMOVE_ROOM"]] = None
    roomId: Optional[str] = None
    parameters: Dict[str, Any] = Field(default_factory=dict)
    requiresConfirmation: bool = True
    explanation: str = ""
    rejected: bool = False
    modelInfo: ModelInfo = Field(default_factory=ModelInfo)
