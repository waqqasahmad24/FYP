/**
 * NakshaAI Constraint-Based & Procedural Floor-Plan Generation Engine
 *
 * Coordinate Convention (single source of truth):
 *   x: 0 (left plot boundary) -> plotWidth (right plot boundary), in feet
 *   y: 0 (rear plot boundary) -> plotLength (front street gate), in feet
 *   height: vertical ceiling height in feet (maps to Three.js Y axis)
 *   Note: Three.js maps backend `y` -> Three.js `z`, backend `x` -> Three.js `x`.
 */

const { validateFloorPlan } = require('./validationEngine');

const DEFAULT_FLOOR_HEIGHT = 9.5;
const DEFAULT_WALL_THICKNESS = 0.45;

function round2(n) {
  return Math.round(n * 100) / 100;
}

function makeRoom({
  id,
  name,
  type,
  x,
  y,
  width,
  length,
  height = DEFAULT_FLOOR_HEIGHT,
  rotation = 0,
  doors = [],
  windows = [],
  extra = {}
}) {
  return {
    id,
    name,
    type,
    x: round2(x),
    y: round2(y),
    width: round2(width),
    length: round2(length),
    height,
    rotation,
    doors,
    windows,
    ...extra
  };
}

function buildDoorsAndWindows(rooms, { rearGap, sideGap, builtWidth }) {
  const globalDoors = [];
  const globalWindows = [];

  for (const room of rooms) {
    // Attach default interior door if none exists and room is enclosed
    if (!['garden', 'lawn_strip', 'porch'].includes(room.type) && room.doors.length === 0) {
      const doorWidth = room.type === 'bathroom' || room.type === 'store' ? 2.5 : 3.2;
      const d = {
        x: round2(room.x + room.width * 0.5),
        y: round2(room.y + room.length),
        orientation: 'h',
        width: doorWidth,
        swing: -1
      };
      room.doors.push(d);
      globalDoors.push({ ...d, roomId: room.id });
    }

    // Add ventilation windows on gallery-facing walls
    if (['bedroom', 'bathroom', 'kitchen', 'lounge', 'dining'].includes(room.type)) {
      if (rearGap > 0 && Math.abs(room.y - rearGap) < 0.6) {
        const w = {
          x: round2(room.x + room.width / 2),
          y: round2(room.y),
          length: round2(Math.min(4.5, room.width * 0.48)),
          orientation: 'h'
        };
        room.windows.push(w);
        globalWindows.push({ ...w, roomId: room.id });
      }
      if (sideGap > 0 && Math.abs(room.x + room.width - builtWidth) < 0.6) {
        const w = {
          x: round2(room.x + room.width),
          y: round2(room.y + room.length / 2),
          length: round2(Math.min(4.5, room.length * 0.48)),
          orientation: 'v'
        };
        room.windows.push(w);
        globalWindows.push({ ...w, roomId: room.id });
      }
    }

    // Front window for drawing room
    if (room.type === 'drawing') {
      const w = {
        x: round2(room.x + room.width / 2),
        y: round2(room.y + room.length),
        length: round2(Math.min(6, room.width * 0.52)),
        orientation: 'h'
      };
      room.windows.push(w);
      globalWindows.push({ ...w, roomId: room.id });
    }
  }

  return { globalDoors, globalWindows };
}

/**
 * Generates one procedural floor-plan candidate using variant ratios & layout strategies.
 */
function generateSingleCandidate(requirements, variantIndex) {
  const plotW = Number(requirements.plotWidth);
  const plotL = Number(requirements.plotLength);
  const plotSize = Number(requirements.plotSize || 5);
  const marlaSqft = Number(requirements.marlaSqft || 272);
  const bedrooms = Number(requirements.bedrooms || 2);
  const bathrooms = Number(requirements.bathrooms ?? Math.min(bedrooms, 3));
  const wantsGallery = requirements.wantsGallery !== false;
  const wantsGarden = Boolean(requirements.wantsGarden);
  const wantsKitchen = requirements.kitchen !== false;
  const wantsDrawing = requirements.drawingRoom !== false;
  const wantsDining = Boolean(requirements.diningRoom);
  const wantsStore = Boolean(requirements.storeRoom);
  const parking = requirements.parking || 'car_porch';
  const desired = requirements.desiredRoomDimensions || {};

  // Setbacks: honor explicit user values, otherwise apply gallery defaults
  const userSetbacks = requirements.setbacks || {};
  const rearGap =
    userSetbacks.rear !== undefined
      ? Number(userSetbacks.rear)
      : wantsGallery
      ? plotSize >= 10
        ? 5.5
        : plotSize >= 7
        ? 4.5
        : plotSize >= 5
        ? 4
        : 3
      : 0;
  const sideGap =
    userSetbacks.right !== undefined
      ? Number(userSetbacks.right)
      : wantsGallery
      ? plotSize >= 10
        ? 4.5
        : plotSize >= 5
        ? 3
        : 2.5
      : 0;
  const leftGap = Number(userSetbacks.left || 0);
  const frontSetback = Number(userSetbacks.front || 0);

  // Variant parameters so every candidate is meaningfully distinct
  const bedDepthRatio = 0.36 + ((variantIndex % 5) * 0.025); // 0.36 .. 0.46
  const splitRatio = 0.44 + (((variantIndex * 3) % 5) * 0.03); // 0.44 .. 0.56
  const kitchenPosition = variantIndex % 3 === 0 ? 'left' : variantIndex % 3 === 1 ? 'right' : 'front';
  const mirrorHorizontal = variantIndex % 4 === 2;
  const frontZoneScale = 0.94 + ((variantIndex % 4) * 0.04);

  const isBikeOnly = parking === 'bike_only';
  const hasFrontGarden = plotSize >= 10 && wantsGarden;
  const baseFrontD =
    plotSize <= 3 ? 11.2 : plotSize <= 5 ? 13.0 : plotSize <= 7 ? 14.5 : hasFrontGarden ? 16.0 : 14.0;
  const frontZoneD = round2(Math.max(frontSetback, baseFrontD * frontZoneScale));

  const bx = leftGap;
  const bw = round2(plotW - leftGap - sideGap);
  const bz = rearGap;
  const bd = round2(plotL - rearGap - frontZoneD);

  const rooms = [];

  // 1. FRONT ZONE: Car Porch & Garden / Front Terrace
  const porchW = round2(
    Math.min(
      plotW - 5,
      isBikeOnly ? 6.5 : plotSize <= 3 ? 10 : plotSize <= 5 ? 11.5 : plotSize <= 7 ? 13.5 : 15.5
    )
  );
  const porchX = mirrorHorizontal ? 0 : plotW - porchW;
  const porchY = plotL - frontZoneD;

  rooms.push(
    makeRoom({
      id: 'porch',
      name: isBikeOnly ? 'Bike Porch' : 'Car Porch',
      type: 'porch',
      x: porchX,
      y: porchY,
      width: porchW,
      length: frontZoneD,
      extra: {
        hasCar: !isBikeOnly,
        carCount: plotSize >= 10 && porchW >= 15 ? 2 : 1
      }
    })
  );

  const lawnW = plotW - porchW;
  if (lawnW >= 4) {
    if (hasFrontGarden) {
      rooms.push(
        makeRoom({
          id: 'garden',
          name: 'Front Garden',
          type: 'garden',
          x: mirrorHorizontal ? porchW : 0,
          y: porchY,
          width: lawnW,
          length: frontZoneD
        })
      );
    } else if (plotSize >= 5) {
      const stripD = round2(Math.min(frontZoneD, plotSize >= 10 ? 5.5 : 4));
      rooms.push(
        makeRoom({
          id: 'front_setback',
          name: plotSize >= 10 ? 'Front Yard' : 'Front Terrace',
          type: 'lawn_strip',
          x: mirrorHorizontal ? porchW : 0,
          y: plotL - stripD,
          width: lawnW,
          length: stripD
        })
      );
    }
  }

  // 2. REAR ZONE: Primary Bedrooms + Attached Baths
  const desiredMasterW = desired.masterBedroom?.width ? Number(desired.masterBedroom.width) : null;
  const bedZoneD = round2(Math.min(bd * 0.48, Math.max(10.5, bd * bedDepthRatio)));
  const bathD = round2(Math.min(6.2, Math.max(4.6, bedZoneD * 0.34)));

  if (bedrooms === 1) {
    const bathW = round2(Math.min(7.5, bw * 0.3));
    const bedW = round2(bw - bathW);
    rooms.push(
      makeRoom({
        id: 'bedroom_1',
        name: 'Master Bedroom',
        type: 'bedroom',
        x: bx,
        y: bz,
        width: bedW,
        length: bedZoneD,
        extra: { bedSize: 'king', headboardWall: 'rear' }
      })
    );
    if (bathrooms >= 1) {
      rooms.push(
        makeRoom({
          id: 'bath_1',
          name: 'Master Bath',
          type: 'bathroom',
          x: bx + bedW,
          y: bz,
          width: bathW,
          length: bedZoneD
        })
      );
    }
  } else {
    let bed1W = round2(bw * splitRatio);
    if (desiredMasterW && desiredMasterW >= 8 && desiredMasterW <= bw - 8) {
      const offsetSteps = [0, 0.5, -0.5, 1.0, -1.0, 1.5, -1.5, 0.25, -0.25, 0.75];
      const delta = offsetSteps[variantIndex % offsetSteps.length];
      bed1W = round2(Math.min(bw - 8, Math.max(8, desiredMasterW + delta)));
    }
    const bed2W = round2(bw - bed1W);
    const bath1W = round2(Math.min(6.2, bed1W * 0.46));
    const bath2W = round2(Math.min(6.2, bed2W * 0.46));

    rooms.push(
      makeRoom({
        id: 'bedroom_1',
        name: 'Master Bedroom',
        type: 'bedroom',
        x: bx,
        y: bz,
        width: bed1W,
        length: bedZoneD - bathD,
        extra: { bedSize: 'king', headboardWall: 'rear' }
      })
    );
    rooms.push(
      makeRoom({
        id: 'bedroom_2',
        name: 'Bedroom 2',
        type: 'bedroom',
        x: bx + bed1W,
        y: bz,
        width: bed2W,
        length: bedZoneD - bathD,
        extra: { bedSize: 'queen', headboardWall: 'rear' }
      })
    );

    if (bathrooms >= 1) {
      rooms.push(
        makeRoom({
          id: 'bath_1',
          name: 'Bath 1',
          type: 'bathroom',
          x: bx,
          y: bz + bedZoneD - bathD,
          width: bath1W,
          length: bathD
        })
      );
    }
    if (bathrooms >= 2) {
      rooms.push(
        makeRoom({
          id: 'bath_2',
          name: 'Bath 2',
          type: 'bathroom',
          x: bx + bw - bath2W,
          y: bz + bedZoneD - bathD,
          width: bath2W,
          length: bathD
        })
      );
    }
  }

  // 3. MIDDLE & FRONT LIVING ZONE
  const midY = round2(bz + bedZoneD);
  const midD = round2(bd - bedZoneD);
  const frontRowD = round2(midD * (0.43 + ((variantIndex % 3) * 0.03)));
  const loungeRowD = round2(midD - frontRowD);

  let stairs = null;

  if (bedrooms <= 2) {
    // TV Lounge + Kitchen (+ Optional Dining / Store) in middle row
    const kitW = wantsKitchen ? round2(Math.max(5.5, Math.min(bw * 0.34, 10))) : 0;
    const storeW = wantsStore && bw - kitW > 14 ? 4.5 : 0;
    const loungeW = round2(bw - kitW - storeW);

    if (kitchenPosition === 'right') {
      rooms.push(
        makeRoom({
          id: 'lounge_1',
          name: wantsDining ? 'TV Lounge & Dining' : 'TV Lounge',
          type: 'lounge',
          x: bx,
          y: midY,
          width: loungeW,
          length: loungeRowD
        })
      );
      if (wantsKitchen) {
        rooms.push(
          makeRoom({
            id: 'kitchen_1',
            name: 'Kitchen',
            type: 'kitchen',
            x: bx + loungeW,
            y: midY,
            width: kitW,
            length: loungeRowD
          })
        );
      }
      if (storeW > 0) {
        rooms.push(
          makeRoom({
            id: 'store_1',
            name: 'Store Room',
            type: 'store',
            x: bx + loungeW + kitW,
            y: midY,
            width: storeW,
            length: loungeRowD
          })
        );
      }
    } else {
      if (wantsKitchen) {
        rooms.push(
          makeRoom({
            id: 'kitchen_1',
            name: 'Kitchen',
            type: 'kitchen',
            x: bx,
            y: midY,
            width: kitW,
            length: loungeRowD
          })
        );
      }
      rooms.push(
        makeRoom({
          id: 'lounge_1',
          name: wantsDining ? 'TV Lounge & Dining' : 'TV Lounge',
          type: 'lounge',
          x: bx + kitW,
          y: midY,
          width: loungeW,
          length: loungeRowD
        })
      );
      if (storeW > 0) {
        rooms.push(
          makeRoom({
            id: 'store_1',
            name: 'Store Room',
            type: 'store',
            x: bx + kitW + loungeW,
            y: midY,
            width: storeW,
            length: loungeRowD
          })
        );
      }
    }

    // Front Row: Drawing Room + Stair Lobby
    const drawW = wantsDrawing ? round2(bw * 0.6) : round2(bw * 0.5);
    const lobbyW = round2(bw - drawW);
    if (wantsDrawing) {
      rooms.push(
        makeRoom({
          id: 'drawing_1',
          name: 'Drawing Room',
          type: 'drawing',
          x: bx,
          y: midY + loungeRowD,
          width: drawW,
          length: frontRowD
        })
      );
    } else {
      rooms.push(
        makeRoom({
          id: 'dining_1',
          name: 'Dining Area',
          type: 'dining',
          x: bx,
          y: midY + loungeRowD,
          width: drawW,
          length: frontRowD
        })
      );
    }
    rooms.push(
      makeRoom({
        id: 'lobby_1',
        name: 'Stair Lobby',
        type: 'lobby',
        x: bx + drawW,
        y: midY + loungeRowD,
        width: lobbyW,
        length: frontRowD
      })
    );
    stairs = {
      x: round2(bx + drawW + 0.5),
      y: round2(midY + loungeRowD + 0.6),
      width: round2(Math.max(3.4, lobbyW - 1.0)),
      length: round2(Math.max(6.2, frontRowD - 1.2)),
      direction: 'up-rear'
    };
  } else if (bedrooms === 3) {
    const bed3W = round2(Math.max(8.5, bw * 0.37));
    const stairW = round2(Math.max(4.5, bw * 0.21));
    const loungeW = round2(bw - bed3W - stairW);

    rooms.push(
      makeRoom({
        id: 'bedroom_3',
        name: 'Bedroom 3',
        type: 'bedroom',
        x: bx,
        y: midY,
        width: bed3W,
        length: loungeRowD,
        extra: { bedSize: 'queen', headboardWall: 'left' }
      })
    );
    rooms.push(
      makeRoom({
        id: 'lounge_1',
        name: wantsDining ? 'TV Lounge & Dining' : 'TV Lounge',
        type: 'lounge',
        x: bx + bed3W,
        y: midY,
        width: loungeW,
        length: loungeRowD
      })
    );
    rooms.push(
      makeRoom({
        id: 'lobby_1',
        name: 'Stair Lobby',
        type: 'lobby',
        x: bx + bed3W + loungeW,
        y: midY,
        width: stairW,
        length: loungeRowD
      })
    );
    stairs = {
      x: round2(bx + bed3W + loungeW + 0.5),
      y: round2(midY + 0.6),
      width: round2(Math.max(3.4, stairW - 1.0)),
      length: round2(Math.max(6.2, loungeRowD - 1.2)),
      direction: 'up-rear'
    };

    const drawW = round2(bw * 0.58);
    rooms.push(
      makeRoom({
        id: 'drawing_1',
        name: 'Drawing Room',
        type: 'drawing',
        x: bx,
        y: midY + loungeRowD,
        width: drawW,
        length: frontRowD
      })
    );
    if (wantsKitchen) {
      rooms.push(
        makeRoom({
          id: 'kitchen_1',
          name: 'Kitchen',
          type: 'kitchen',
          x: bx + drawW,
          y: midY + loungeRowD,
          width: round2(bw - drawW),
          length: frontRowD
        })
      );
    }
  } else {
    // 4+ Bedrooms (10 Marla+)
    const sideBedW = round2(Math.max(8.5, bw * 0.34));
    const kitW = round2(Math.max(6.0, bw * 0.24));
    const loungeW = round2(bw - sideBedW - kitW);

    rooms.push(
      makeRoom({
        id: 'bedroom_3',
        name: 'Bedroom 3',
        type: 'bedroom',
        x: bx,
        y: midY,
        width: sideBedW,
        length: loungeRowD,
        extra: { bedSize: 'queen', headboardWall: 'left' }
      })
    );
    rooms.push(
      makeRoom({
        id: 'lounge_1',
        name: 'TV Lounge & Dining',
        type: 'lounge',
        x: bx + sideBedW,
        y: midY,
        width: loungeW,
        length: loungeRowD
      })
    );
    rooms.push(
      makeRoom({
        id: 'kitchen_1',
        name: 'Kitchen',
        type: 'kitchen',
        x: bx + sideBedW + loungeW,
        y: midY,
        width: kitW,
        length: loungeRowD
      })
    );

    const drawW = round2((bw - sideBedW) * 0.65);
    const lobbyW = round2(bw - sideBedW - drawW);
    rooms.push(
      makeRoom({
        id: 'bedroom_4',
        name: 'Guest Bedroom 4',
        type: 'bedroom',
        x: bx,
        y: midY + loungeRowD,
        width: sideBedW,
        length: frontRowD,
        extra: { bedSize: 'queen', headboardWall: 'left' }
      })
    );
    rooms.push(
      makeRoom({
        id: 'drawing_1',
        name: 'Drawing Room',
        type: 'drawing',
        x: bx + sideBedW,
        y: midY + loungeRowD,
        width: drawW,
        length: frontRowD
      })
    );
    rooms.push(
      makeRoom({
        id: 'lobby_1',
        name: 'Stair Lobby',
        type: 'lobby',
        x: bx + sideBedW + drawW,
        y: midY + loungeRowD,
        width: lobbyW,
        length: frontRowD
      })
    );
    stairs = {
      x: round2(bx + sideBedW + drawW + 0.5),
      y: round2(midY + loungeRowD + 0.6),
      width: round2(Math.max(3.5, lobbyW - 1.0)),
      length: round2(Math.max(6.2, frontRowD - 1.2)),
      direction: 'up-rear'
    };
  }

  // Galleries metadata
  const galleries = [];
  if (rearGap > 0) {
    galleries.push({
      id: 'rear_gallery',
      name: `Rear Ventilation Gallery (${rearGap}')`,
      x: 0,
      y: 0,
      width: plotW,
      length: rearGap
    });
  }
  if (sideGap > 0) {
    galleries.push({
      id: 'side_gallery',
      name: `Side Gallery (${sideGap}')`,
      x: round2(plotW - sideGap),
      y: rearGap,
      width: sideGap,
      length: bd
    });
  }

  const { globalDoors, globalWindows } = buildDoorsAndWindows(rooms, {
    rearGap,
    sideGap,
    builtWidth: bx + bw
  });

  const floorPlanData = {
    coordinateConvention: {
      units: 'feet',
      origin: 'rear-left plot corner (0, 0)',
      xAxis: 'left -> right (plot width)',
      yAxis: 'rear -> front street (plot length; maps to Three.js Z)',
      heightAxis: 'vertical elevation (maps to Three.js Y)'
    },
    plot: {
      width: plotW,
      length: plotL,
      size: plotSize,
      unit: requirements.plotUnit || 'marla',
      marlaSqft,
      areaSqft: round2(plotW * plotL)
    },
    setbacks: {
      front: frontSetback,
      rear: rearGap,
      left: leftGap,
      right: sideGap
    },
    builtEnvelope: {
      x: bx,
      y: bz,
      width: bw,
      length: bd
    },
    floorHeight: DEFAULT_FLOOR_HEIGHT,
    wallThickness: DEFAULT_WALL_THICKNESS,
    rooms,
    stairs,
    galleries,
    doors: globalDoors,
    windows: globalWindows,
    metadata: {
      generator: 'NakshaAI Procedural Constraint Engine v1.0',
      variantIndex,
      kitchenPosition,
      mirrored: mirrorHorizontal,
      splitRatio: round2(splitRatio),
      bedDepthRatio: round2(bedDepthRatio),
      disclaimer: 'Automated layout candidate. Not certified for legal or municipal construction approval.'
    }
  };

  return floorPlanData;
}

/**
 * Scores a candidate plan separating hard constraints from soft architectural preferences.
 */
function scoreCandidate(floorPlanData, validation, requirements) {
  let score = 100;

  // Hard constraint penalties
  if (validation.status === 'infeasible') score -= 45;
  if (validation.status === 'needs_improvement') score -= 12;
  score -= validation.errors.length * 15;
  score -= validation.warnings.length * 4;

  // Soft preference bonuses
  const rooms = floorPlanData.rooms;
  const master = rooms.find((r) => r.id === 'bedroom_1');
  const kitchen = rooms.find((r) => r.type === 'kitchen');
  const lounge = rooms.find((r) => r.type === 'lounge');

  // Good coverage utilization (target 60%–82%)
  const cov = validation.metrics.coveragePercent;
  if (cov >= 58 && cov <= 84) score += 8;
  else if (cov < 45 || cov > 92) score -= 6;

  // Adjacency bonus: kitchen close to lounge
  if (kitchen && lounge) {
    const dist = Math.hypot(
      kitchen.x + kitchen.width / 2 - (lounge.x + lounge.width / 2),
      kitchen.y + kitchen.length / 2 - (lounge.y + lounge.length / 2)
    );
    if (dist <= 16) score += 6;
  }

  // Master bedroom proportion bonus
  if (master) {
    const ratio = master.width / Math.max(1, master.length);
    if (ratio >= 0.7 && ratio <= 1.45) score += 5;
  }

  // Gallery/ventilation preference bonus
  if (requirements.wantsGallery && floorPlanData.galleries.length > 0) {
    score += 4;
  }

  return round2(Math.max(0, Math.min(100, score)));
}

function generateFloorPlanCandidates(requirements, count = 10) {
  const safeCount = Math.max(1, Math.min(30, Number(count) || 10));
  const candidates = [];

  for (let i = 0; i < safeCount; i += 1) {
    const floorPlanData = generateSingleCandidate(requirements, i);
    const validation = validateFloorPlan(floorPlanData, requirements);
    const rankScore = scoreCandidate(floorPlanData, validation, requirements);

    candidates.push({
      candidateIndex: i + 1,
      rankScore,
      coveredAreaSqft: validation.metrics.coveredAreaSqft,
      usableAreaSqft: validation.metrics.usableAreaSqft,
      plotAreaSqft: validation.metrics.plotAreaSqft,
      floorPlanData,
      validation
    });
  }

  // Rank candidates highest score first
  candidates.sort((a, b) => b.rankScore - a.rankScore || a.candidateIndex - b.candidateIndex);

  return candidates;
}

module.exports = {
  generateFloorPlanCandidates,
  generateSingleCandidate,
  scoreCandidate,
  DEFAULT_FLOOR_HEIGHT,
  DEFAULT_WALL_THICKNESS
};
