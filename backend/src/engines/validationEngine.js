/**
 * NakshaAI Geometry & Feasibility Validation Engine
 *
 * Coordinate Convention (consistent across Backend, 2D SVG, and Three.js):
 *   x: 0 (left plot boundary) -> plot.width (right plot boundary), in feet
 *   y: 0 (rear plot boundary) -> plot.length (front street gate), in feet
 *      (Note: In Three.js, backend `y` maps to Three.js `z`, and `height` maps to Three.js `y`.)
 */

const MIN_ROOM_DIMENSIONS = {
  bedroom: { minWidth: 8, minLength: 8, minArea: 80 },
  bathroom: { minWidth: 4, minLength: 4.5, minArea: 20 },
  kitchen: { minWidth: 5, minLength: 6, minArea: 36 },
  lounge: { minWidth: 9, minLength: 9, minArea: 90 },
  drawing: { minWidth: 9, minLength: 9, minArea: 90 },
  dining: { minWidth: 7, minLength: 7, minArea: 56 },
  store: { minWidth: 4, minLength: 4, minArea: 18 },
  lobby: { minWidth: 3.5, minLength: 5, minArea: 20 },
  porch: { minWidth: 5.5, minLength: 10, minArea: 60 },
  garden: { minWidth: 4, minLength: 4, minArea: 20 },
  lawn_strip: { minWidth: 3, minLength: 2, minArea: 6 }
};

const NON_COVERED_TYPES = new Set(['garden', 'lawn_strip']);
const EPS = 0.05; // Floating point tolerance in feet

function rectsOverlap(a, b) {
  const overlapX = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
  const overlapY = Math.min(a.y + a.length, b.y + b.length) - Math.max(a.y, b.y);
  if (overlapX > EPS && overlapY > EPS) {
    return {
      overlaps: true,
      overlapWidth: Number(overlapX.toFixed(2)),
      overlapLength: Number(overlapY.toFixed(2)),
      overlapArea: Number((overlapX * overlapY).toFixed(2))
    };
  }
  return { overlaps: false };
}

function validateFloorPlan(floorPlanData, requirements = {}) {
  const errors = [];
  const warnings = [];
  const checks = {
    roomsInsidePlot: true,
    noRoomOverlaps: true,
    minimumDimensionsMet: true,
    coveredAreaWithinLimit: true,
    setbacksRespected: true,
    doorsFeasible: true
  };

  const plot = floorPlanData?.plot;
  const rooms = Array.isArray(floorPlanData?.rooms) ? floorPlanData.rooms : [];

  if (!plot || !(plot.width > 0) || !(plot.length > 0)) {
    return {
      status: 'infeasible',
      valid: false,
      checks: {
        ...checks,
        roomsInsidePlot: false
      },
      metrics: {
        plotAreaSqft: 0,
        usableAreaSqft: 0,
        coveredAreaSqft: 0,
        coveragePercent: 0
      },
      errors: [{ code: 'INVALID_PLOT', message: 'Plot dimensions are missing or invalid.' }],
      warnings: [],
      note: 'Automated geometric feasibility check only. Not a substitute for licensed architectural or legal PDA approval.'
    };
  }

  const plotW = Number(plot.width);
  const plotL = Number(plot.length);
  const plotAreaSqft = Number((plotW * plotL).toFixed(2));

  const setbacks = {
    front: Number(floorPlanData?.setbacks?.front ?? requirements?.setbacks?.front ?? 0),
    rear: Number(floorPlanData?.setbacks?.rear ?? requirements?.setbacks?.rear ?? 0),
    left: Number(floorPlanData?.setbacks?.left ?? requirements?.setbacks?.left ?? 0),
    right: Number(floorPlanData?.setbacks?.right ?? requirements?.setbacks?.right ?? 0)
  };

  const usableW = Math.max(0, plotW - setbacks.left - setbacks.right);
  const usableL = Math.max(0, plotL - setbacks.front - setbacks.rear);
  const usableAreaSqft = Number((usableW * usableL).toFixed(2));

  if (rooms.length === 0) {
    errors.push({ code: 'EMPTY_PLAN', message: 'Floor plan contains no rooms.' });
  }

  let coveredAreaSqft = 0;

  // 0. Marla Plot Rules (bedrooms limit & garden space conflict)
  const plotSizeMarla = Number(plot.size ?? requirements.plotSize ?? 0);
  const bedroomCount = rooms.filter((r) => r.type === 'bedroom').length;
  const hasGarden = rooms.some((r) => r.type === 'garden');
  if (plotSizeMarla > 0 && plotSizeMarla <= 3 && bedroomCount > 2) {
    errors.push({
      code: 'MARLA_ROOM_LIMIT_EXCEEDED',
      message: `3 Marla plots allow at most 2 ground-floor bedrooms (found ${bedroomCount}).`
    });
  } else if (plotSizeMarla > 3 && plotSizeMarla <= 7 && bedroomCount > 3) {
    errors.push({
      code: 'MARLA_ROOM_LIMIT_EXCEEDED',
      message: `${plotSizeMarla} Marla plots allow at most 3 ground-floor bedrooms (found ${bedroomCount}).`
    });
  } else if (plotSizeMarla >= 10 && hasGarden && bedroomCount >= 4) {
    errors.push({
      code: 'GARDEN_ROOM_CONFLICT',
      message: '10 Marla plots with a Front Garden allow fewer than 4 ground-floor bedrooms.'
    });
  }

  // 1. Check each room: bounds, setbacks, minimum dimensions, doors
  for (const room of rooms) {
    const x = Number(room.x);
    const y = Number(room.y);
    const w = Number(room.width);
    const l = Number(room.length);

    if (![x, y, w, l].every(Number.isFinite) || w <= 0 || l <= 0) {
      checks.roomsInsidePlot = false;
      errors.push({
        code: 'INVALID_ROOM_GEOMETRY',
        roomId: room.id,
        message: `Room '${room.name || room.id}' has invalid coordinates or non-positive dimensions.`
      });
      continue;
    }

    if (!NON_COVERED_TYPES.has(room.type)) {
      coveredAreaSqft += w * l;
    }

    // Inside plot boundary
    if (x < -EPS || y < -EPS || x + w > plotW + EPS || y + l > plotL + EPS) {
      checks.roomsInsidePlot = false;
      errors.push({
        code: 'ROOM_OUT_OF_BOUNDS',
        roomId: room.id,
        message: `Room '${room.name || room.id}' extends outside plot boundaries (${plotW}' × ${plotL}').`
      });
    }

    // Respect setbacks (for covered rooms excluding front porch/garden/lawn)
    if (!NON_COVERED_TYPES.has(room.type) && room.type !== 'porch') {
      if (setbacks.rear > 0 && y < setbacks.rear - EPS) {
        checks.setbacksRespected = false;
        errors.push({
          code: 'REAR_SETBACK_VIOLATION',
          roomId: room.id,
          message: `Room '${room.name || room.id}' violates rear setback of ${setbacks.rear}'.`
        });
      }
      if (setbacks.right > 0 && x + w > plotW - setbacks.right + EPS) {
        checks.setbacksRespected = false;
        errors.push({
          code: 'RIGHT_SETBACK_VIOLATION',
          roomId: room.id,
          message: `Room '${room.name || room.id}' violates right setback of ${setbacks.right}'.`
        });
      }
      if (setbacks.left > 0 && x < setbacks.left - EPS) {
        checks.setbacksRespected = false;
        errors.push({
          code: 'LEFT_SETBACK_VIOLATION',
          roomId: room.id,
          message: `Room '${room.name || room.id}' violates left setback of ${setbacks.left}'.`
        });
      }
      if (setbacks.front > 0 && y + l > plotL - setbacks.front + EPS) {
        checks.setbacksRespected = false;
        warnings.push({
          code: 'FRONT_SETBACK_WARNING',
          roomId: room.id,
          message: `Room '${room.name || room.id}' encroaches on front setback zone (${setbacks.front}').`
        });
      }
    }

    // Minimum dimension check
    const minSpec = MIN_ROOM_DIMENSIONS[room.type];
    if (minSpec) {
      const area = w * l;
      if (w + EPS < minSpec.minWidth || l + EPS < minSpec.minLength) {
        checks.minimumDimensionsMet = false;
        warnings.push({
          code: 'BELOW_MIN_DIMENSION',
          roomId: room.id,
          message: `Room '${room.name || room.id}' (${w.toFixed(1)}' × ${l.toFixed(1)}') is below recommended minimum (${minSpec.minWidth}' × ${minSpec.minLength}').`
        });
      } else if (area + EPS < minSpec.minArea) {
        checks.minimumDimensionsMet = false;
        warnings.push({
          code: 'BELOW_MIN_AREA',
          roomId: room.id,
          message: `Room '${room.name || room.id}' area (${area.toFixed(1)} sq.ft) is below recommended minimum (${minSpec.minArea} sq.ft).`
        });
      }
    }

    // Doors feasibility check
    if (Array.isArray(room.doors)) {
      for (const door of room.doors) {
        const dw = Number(door.width || 0);
        if (dw <= 0 || dw > Math.max(w, l)) {
          checks.doorsFeasible = false;
          warnings.push({
            code: 'DOOR_WIDTH_WARNING',
            roomId: room.id,
            message: `Door in '${room.name || room.id}' has width ${dw}' which may not fit wall.`
          });
        }
      }
    }
  }

  // 2. Pairwise room overlap checks
  for (let i = 0; i < rooms.length; i += 1) {
    for (let j = i + 1; j < rooms.length; j += 1) {
      const a = rooms[i];
      const b = rooms[j];
      const overlap = rectsOverlap(a, b);
      if (overlap.overlaps) {
        checks.noRoomOverlaps = false;
        errors.push({
          code: 'ROOM_OVERLAP',
          roomIds: [a.id, b.id],
          overlapArea: overlap.overlapArea,
          message: `Rooms '${a.name || a.id}' and '${b.name || b.id}' overlap by ${overlap.overlapArea} sq.ft.`
        });
      }
    }
  }

  // 3. Covered area check
  coveredAreaSqft = Number(coveredAreaSqft.toFixed(2));
  const coveragePercent = plotAreaSqft > 0 ? Number(((coveredAreaSqft / plotAreaSqft) * 100).toFixed(2)) : 0;

  // Hard limit: covered area cannot exceed plot area
  if (coveredAreaSqft > plotAreaSqft + EPS) {
    checks.coveredAreaWithinLimit = false;
    errors.push({
      code: 'COVERED_AREA_EXCEEDED',
      message: `Total covered area (${coveredAreaSqft} sq.ft) exceeds plot area (${plotAreaSqft} sq.ft).`
    });
  } else if (usableAreaSqft > 0 && coveredAreaSqft > usableAreaSqft * 1.15 + EPS) {
    checks.coveredAreaWithinLimit = false;
    warnings.push({
      code: 'USABLE_AREA_HIGH',
      message: `Covered area (${coveredAreaSqft} sq.ft) significantly exceeds setback-adjusted usable area (${usableAreaSqft} sq.ft).`
    });
  }

  let status = 'feasible';
  if (errors.length > 0) {
    status = 'infeasible';
  } else if (warnings.length > 0) {
    status = 'needs_improvement';
  }

  return {
    status,
    valid: status !== 'infeasible',
    checks,
    metrics: {
      plotAreaSqft,
      usableAreaSqft,
      coveredAreaSqft,
      coveragePercent
    },
    errors,
    warnings,
    note: 'Geometric feasibility validation only. Verify against official municipal/PDA building bylaws before construction.'
  };
}

module.exports = {
  validateFloorPlan,
  MIN_ROOM_DIMENSIONS,
  rectsOverlap
};
