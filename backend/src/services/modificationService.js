const db = require('../config/db');
const AppError = require('../utils/AppError');
const plansRepo = require('../repositories/plansRepository');
const revisionsRepo = require('../repositories/revisionsRepository');
const requirementsRepo = require('../repositories/requirementsRepository');
const { formatRequirementRow } = require('./requirementsService');
const { formatPlanRow, formatRevisionRow } = require('./planService');
const { validateFloorPlan } = require('../engines/validationEngine');
const { aiActionSchema } = require('../validators/aiActionValidator');

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function findRoomIndex(rooms, roomId, roomTypeHint) {
  if (roomId) {
    const exact = rooms.findIndex((r) => r.id === roomId);
    if (exact !== -1) return exact;
    const byName = rooms.findIndex(
      (r) => String(r.name || '').toLowerCase() === String(roomId).toLowerCase()
    );
    if (byName !== -1) return byName;
  }
  if (roomTypeHint) {
    return rooms.findIndex((r) => r.type === roomTypeHint);
  }
  return -1;
}

/**
 * Applies a validated action to a cloned floorPlanData and returns { proposedFloorPlan, summary }.
 */
function applyActionToPlanData(originalData, action) {
  const plan = clone(originalData);
  const rooms = Array.isArray(plan.rooms) ? plan.rooms : [];
  const plotW = Number(plan.plot?.width || 25);
  const plotL = Number(plan.plot?.length || 45);
  const params = action.parameters || {};
  let summary = '';

  switch (action.intent) {
    case 'RESIZE_ROOM': {
      const idx = findRoomIndex(rooms, action.roomId, params.roomType);
      if (idx === -1) {
        throw new AppError(`Room not found for RESIZE_ROOM: ${action.roomId || params.roomType}`, 404);
      }
      const room = rooms[idx];
      const dw = Number(params.widthChange || 0);
      const dl = Number(params.lengthChange || 0);
      if (dw === 0 && dl === 0) {
        throw new AppError('RESIZE_ROOM requires a non-zero widthChange or lengthChange.', 400);
      }
      const newW = round2(room.width + dw);
      const newL = round2(room.length + dl);
      if (newW <= 0 || newL <= 0) {
        throw new AppError('Proposed room dimensions must be positive.', 400);
      }
      room.width = newW;
      room.length = newL;
      summary = `Resized ${room.name} (${room.id}) to ${newW}' × ${newL}'.`;
      break;
    }

    case 'MOVE_ROOM': {
      const idx = findRoomIndex(rooms, action.roomId, params.roomType);
      if (idx === -1) {
        throw new AppError(`Room not found for MOVE_ROOM: ${action.roomId || params.roomType}`, 404);
      }
      const room = rooms[idx];
      if (params.deltaX !== undefined || params.deltaY !== undefined) {
        room.x = round2(room.x + Number(params.deltaX || 0));
        room.y = round2(room.y + Number(params.deltaY || 0));
      } else if (params.targetZone) {
        const rearMargin = Number(plan.setbacks?.rear || 0);
        const rightMargin = Number(plan.setbacks?.right || 0);
        const leftMargin = Number(plan.setbacks?.left || 0);
        if (params.targetZone === 'rear') room.y = round2(rearMargin);
        else if (params.targetZone === 'front') room.y = round2(plotL - room.length);
        else if (params.targetZone === 'left') room.x = round2(leftMargin);
        else if (params.targetZone === 'right') room.x = round2(plotW - rightMargin - room.width);
        else if (params.targetZone === 'middle') room.y = round2((plotL - room.length) / 2);
      } else if (params.nearRoomId) {
        const target = rooms.find((r) => r.id === params.nearRoomId);
        if (!target) {
          throw new AppError(`Target room '${params.nearRoomId}' not found.`, 404);
        }
        room.x = round2(target.x + target.width);
        room.y = round2(target.y);
      } else {
        throw new AppError('MOVE_ROOM requires deltaX/deltaY, targetZone, or nearRoomId.', 400);
      }
      summary = `Moved ${room.name} (${room.id}) to (${room.x}', ${room.y}').`;
      break;
    }

    case 'ADD_ROOM': {
      const roomType = params.roomType || 'store';
      const defaultSizes = {
        bedroom: { width: 10, length: 10 },
        bathroom: { width: 5, length: 6 },
        kitchen: { width: 7, length: 8 },
        lounge: { width: 12, length: 12 },
        drawing: { width: 11, length: 12 },
        dining: { width: 9, length: 9 },
        store: { width: 5, length: 5 }
      };
      const def = defaultSizes[roomType] || { width: 6, length: 6 };
      const w = round2(Number(params.width || def.width));
      const l = round2(Number(params.length || def.length));
      const countOfType = rooms.filter((r) => r.type === roomType).length;
      const id = action.roomId || `${roomType}_${countOfType + 1}`;
      const name =
        params.roomName ||
        `${roomType.charAt(0).toUpperCase() + roomType.slice(1)} ${countOfType + 1}`;

      // Place inside rear-left of open area unless explicit coordinates given
      const x = round2(params.x !== undefined ? Number(params.x) : Number(plan.setbacks?.left || 0));
      const y = round2(params.y !== undefined ? Number(params.y) : Number(plan.setbacks?.rear || 0));

      rooms.push({
        id,
        name,
        type: roomType,
        x,
        y,
        width: w,
        length: l,
        height: plan.floorHeight || 9.5,
        rotation: 0,
        doors: [],
        windows: []
      });
      summary = `Added ${name} (${w}' × ${l}') at (${x}', ${y}').`;
      break;
    }

    case 'REMOVE_ROOM': {
      const idx = findRoomIndex(rooms, action.roomId, params.roomType);
      if (idx === -1) {
        throw new AppError(`Room not found for REMOVE_ROOM: ${action.roomId || params.roomType}`, 404);
      }
      const removed = rooms.splice(idx, 1)[0];
      summary = `Removed ${removed.name} (${removed.id}).`;
      break;
    }

    default:
      throw new AppError(`Unsupported modification intent: ${action.intent}`, 400);
  }

  plan.rooms = rooms;
  return { proposedFloorPlan: plan, summary };
}

async function previewModification(planId, rawAction) {
  const parsed = aiActionSchema.safeParse(rawAction);
  if (!parsed.success) {
    throw new AppError('Invalid modification action schema', 400, {
      issues: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message }))
    });
  }
  const action = parsed.data;

  const planRow = await plansRepo.getPlanById(planId);
  if (!planRow) {
    throw new AppError(`Plan not found: ${planId}`, 404);
  }

  const reqRow = await requirementsRepo.getRequirementsByProjectId(planRow.project_id);
  const requirements = reqRow ? formatRequirementRow(reqRow) : {};

  const { proposedFloorPlan, summary } = applyActionToPlanData(planRow.floor_plan_data, action);
  const validation = validateFloorPlan(proposedFloorPlan, requirements);

  return {
    planId,
    currentVersion: Number(planRow.current_version),
    action,
    summary,
    requiresConfirmation: true,
    canApply: validation.valid,
    validationReport: validation,
    proposedFloorPlanData: proposedFloorPlan
  };
}

async function applyModification(planId, { action: rawAction, confirmed = false }) {
  const parsed = aiActionSchema.safeParse(rawAction);
  if (!parsed.success) {
    throw new AppError('Invalid modification action schema', 400, {
      issues: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message }))
    });
  }
  const action = parsed.data;

  if (action.requiresConfirmation && !confirmed) {
    throw new AppError(
      'Confirmation is required before applying this modification. Send confirmed: true after reviewing the preview.',
      409
    );
  }

  return db.withTransaction(async (client) => {
    const planRow = await plansRepo.getPlanById(planId, client);
    if (!planRow) {
      throw new AppError(`Plan not found: ${planId}`, 404);
    }

    const reqRow = await requirementsRepo.getRequirementsByProjectId(planRow.project_id, client);
    const requirements = reqRow ? formatRequirementRow(reqRow) : {};

    const previousFloorPlanData = planRow.floor_plan_data;
    const { proposedFloorPlan, summary } = applyActionToPlanData(previousFloorPlanData, action);
    const validation = validateFloorPlan(proposedFloorPlan, requirements);

    if (!validation.valid) {
      throw new AppError('Modification rejected because the resulting floor plan is invalid.', 422, {
        validationReport: validation
      });
    }

    const nextVersion = Number(planRow.current_version) + 1;

    // 1. Preserve previous version in plan_revisions
    const revisionRow = await revisionsRepo.createRevision(
      {
        planId,
        versionNumber: Number(planRow.current_version),
        actionType: action.intent,
        actionPayload: action,
        previousFloorPlanData,
        newFloorPlanData: proposedFloorPlan,
        validationReport: validation,
        changeSummary: summary
      },
      client
    );

    // 2. Update plans row to new validated version
    const updatedPlanRow = await plansRepo.updatePlanData(
      planId,
      {
        floorPlanData: proposedFloorPlan,
        validationReport: validation,
        feasibilityStatus: validation.status,
        coveredAreaSqft: validation.metrics.coveredAreaSqft,
        currentVersion: nextVersion
      },
      client
    );

    return {
      plan: formatPlanRow(updatedPlanRow),
      revision: formatRevisionRow(revisionRow),
      summary
    };
  });
}

module.exports = {
  previewModification,
  applyModification,
  applyActionToPlanData
};
