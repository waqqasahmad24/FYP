/**
 * Peshawar PDA Ground Floor Naksha Layout Engine
 * Generates architectural room coordinates (in feet), doors, windows, and 2nd-floor staircase
 * for both 2D CAD Naksha & 3D Scene.
 *
 * Coordinate system (1 unit = 1 ft):
 *   x: 0 (left boundary) -> width (right boundary)
 *   z: 0 (rear boundary) -> depth (front street gate)
 */

export function generateNakshaLayout({
  plot,
  roomsOnGround,
  wantsGallery,
  wantsGarden,
  preferences = {}
}) {
  const W = plot.widthFt;
  const D = plot.depthFt;
  const marla = plot.marla;

  // PDA Setbacks / Ventilation Gallery
  const rearGap = wantsGallery ? (marla === 10 ? 5.5 : marla === 7 ? 4.5 : marla === 5 ? 4 : 3) : 0;
  const sideGap = wantsGallery ? (marla === 10 ? 4.5 : marla >= 5 ? 3 : 2.5) : 0;

  // Front zone depth (Car Porch + Front Lawn if 10 Marla garden)
  const hasFrontGarden = marla === 10 && wantsGarden;
  const frontZoneD = marla === 3 ? 11.5 : marla === 5 ? 13.5 : marla === 7 ? 15 : hasFrontGarden ? 16.5 : 14.5;

  // Built envelope
  const bx = 0;
  const bw = W - sideGap;
  const bz = rearGap;
  const bd = D - rearGap - frontZoneD;

  const rooms = [];
  const doors = [];
  const windows = [];

  const addRoom = (id, name, type, x, z, w, d, extra = {}) => {
    rooms.push({ id, name, type, x, z, w, d, ...extra });
  };

  const addDoor = (x, z, orientation = 'h', width = 3.2, swing = 1) => {
    doors.push({ x, z, orientation, width, swing });
  };

  // 1. FRONT ZONE: Car Porch & Front Lawn / Garden
  const isBikeOnly = preferences.parking === 'bike_only';
  const porchW = isBikeOnly
    ? 6.5
    : marla === 3
    ? 10
    : marla === 5
    ? 11.5
    : marla === 7
    ? 13.5
    : 16;
  const porchX = W - porchW;
  const porchZ = D - frontZoneD;

  addRoom('porch', isBikeOnly ? 'Bike Porch' : 'Car Porch', 'porch', porchX, porchZ, porchW, frontZoneD, {
    hasCar: !isBikeOnly,
    carCount: marla === 10 && porchW >= 15 ? 2 : 1
  });

  if (hasFrontGarden) {
    addRoom('garden', 'Front Garden', 'garden', 0, porchZ, porchX, frontZoneD);
  } else if (marla >= 5) {
    const frontLawnD = marla === 10 ? 5.5 : 4;
    addRoom('front_setback', marla === 10 ? 'Front Yard' : 'Front Terrace', 'lawn_strip', 0, D - frontLawnD, porchX, frontLawnD);
  }

  // 2. REAR ZONE: Bedrooms + Attached Baths
  const bedZoneD = marla === 3 ? bd * 0.46 : marla === 5 ? bd * 0.42 : marla === 7 ? bd * 0.40 : bd * 0.37;
  const bathD = marla === 3 ? 5 : 5.8;

  if (roomsOnGround === 1) {
    const bathW = Math.min(7.5, bw * 0.3);
    addRoom('bed1', 'Master Bedroom', 'bedroom', bx, bz, bw - bathW, bedZoneD, {
      bedSize: 'king',
      headboardWall: 'rear'
    });
    addRoom('bath1', 'Master Bath', 'bathroom', bx + bw - bathW, bz, bathW, bedZoneD);
    addDoor(bx + bw - bathW, bz + bedZoneD * 0.65, 'v', 2.6, 1);
    addDoor(bx + (bw - bathW) * 0.55, bz + bedZoneD, 'h', 3.2, -1);
  } else {
    const bedW = bw / 2;
    const bathW = Math.min(6.2, bedW * 0.44);
    addRoom('bed1', 'Master Bedroom', 'bedroom', bx, bz, bedW, bedZoneD - bathD, {
      bedSize: 'king',
      headboardWall: 'rear'
    });
    addRoom('bed2', 'Bedroom 2', 'bedroom', bx + bedW, bz, bedW, bedZoneD - bathD, {
      bedSize: 'queen',
      headboardWall: 'rear'
    });
    addRoom('bath1', 'Bath 1', 'bathroom', bx, bz + bedZoneD - bathD, bathW, bathD);
    addRoom('bath2', 'Bath 2', 'bathroom', bx + bw - bathW, bz + bedZoneD - bathD, bathW, bathD);

    // Doors for Bed 1 & Bed 2 and their baths
    addDoor(bx + bathW * 0.5, bz + bedZoneD - bathD, 'h', 2.5, -1);
    addDoor(bx + bw - bathW * 0.5, bz + bedZoneD - bathD, 'h', 2.5, -1);
    addDoor(bx + bathW + (bedW - bathW) * 0.5, bz + bedZoneD - bathD, 'h', 3.2, -1);
    addDoor(bx + bedW + (bedW - bathW) * 0.5, bz + bedZoneD - bathD, 'h', 3.2, -1);
  }

  // 3. MIDDLE & FRONT LIVING ZONE (TV Lounge, Kitchen, Drawing Room, Extra Bedrooms, Stairs)
  const midZ = bz + bedZoneD;
  const midD = bd - bedZoneD;
  let stairs = null;

  if (roomsOnGround <= 2) {
    const frontRoomD = midD * 0.46;
    const loungeD = midD - frontRoomD;
    const kitW = marla === 3 ? bw * 0.35 : bw * 0.31;

    addRoom('kitchen', 'Kitchen', 'kitchen', bx, midZ, kitW, loungeD);
    addRoom('lounge', 'TV Lounge & Dining', 'lounge', bx + kitW, midZ, bw - kitW, loungeD);

    const drawW = marla === 3 ? bw * 0.62 : bw * 0.60;
    const lobbyW = bw - drawW;
    addRoom('drawing', 'Drawing Room', 'drawing', bx, midZ + loungeD, drawW, frontRoomD);
    addRoom('lobby', 'Stair Lobby', 'lobby', bx + drawW, midZ + loungeD, lobbyW, frontRoomD);

    stairs = {
      x: bx + drawW + 0.5,
      z: midZ + loungeD + 0.6,
      w: Math.max(3.4, lobbyW - 1.0),
      d: Math.max(6.5, frontRoomD - 1.2),
      direction: 'up-rear'
    };

    // Doors
    addDoor(bx + kitW, midZ + loungeD * 0.5, 'v', 3.0, 1); // Kitchen to Lounge
    addDoor(bx + drawW * 0.5, midZ + loungeD, 'h', 3.4, 1); // Lounge to Drawing
    addDoor(bx + drawW + lobbyW * 0.5, midZ + loungeD, 'h', 3.6, -1); // Lobby to Lounge
    addDoor(bx + drawW + lobbyW * 0.5, midZ + midD, 'h', 3.8, -1); // Main Entrance from Porch
  } else if (roomsOnGround === 3) {
    const frontRoomD = midD * 0.45;
    const loungeD = midD - frontRoomD;
    const bed3W = bw * 0.38;
    const stairW = Math.max(4.5, bw * 0.22);

    addRoom('bed3', 'Bedroom 3', 'bedroom', bx, midZ, bed3W, loungeD, {
      bedSize: 'queen',
      headboardWall: 'left'
    });
    addRoom('lounge', 'TV Lounge', 'lounge', bx + bed3W, midZ, bw - bed3W - stairW, loungeD);
    addRoom('lobby', 'Stair Lobby', 'lobby', bx + bw - stairW, midZ, stairW, loungeD);

    stairs = {
      x: bx + bw - stairW + 0.5,
      z: midZ + 0.6,
      w: stairW - 1.0,
      d: Math.max(6.5, loungeD - 1.2),
      direction: 'up-rear'
    };

    const drawW = bw * 0.58;
    addRoom('drawing', 'Drawing Room', 'drawing', bx, midZ + loungeD, drawW, frontRoomD);
    addRoom('kitchen', 'Kitchen', 'kitchen', bx + drawW, midZ + loungeD, bw - drawW, frontRoomD);

    // Doors
    addDoor(bx + bed3W, midZ + loungeD * 0.5, 'v', 3.2, 1);
    addDoor(bx + drawW * 0.45, midZ + loungeD, 'h', 3.4, 1);
    addDoor(bx + drawW + (bw - drawW) * 0.4, midZ + loungeD, 'h', 3.0, -1);
    addDoor(bx + drawW * 0.85, midZ + midD, 'h', 3.6, -1); // Main entrance
  } else if (roomsOnGround === 4) {
    const frontRoomD = midD * 0.45;
    const loungeD = midD - frontRoomD;
    const sideBedW = bw * 0.34;
    const kitW = bw * 0.24;

    addRoom('bed3', 'Bedroom 3', 'bedroom', bx, midZ, sideBedW, loungeD, {
      bedSize: 'queen',
      headboardWall: 'left'
    });
    addRoom('lounge', 'TV Lounge & Dining', 'lounge', bx + sideBedW, midZ, bw - sideBedW - kitW, loungeD);
    addRoom('kitchen', 'Kitchen', 'kitchen', bx + bw - kitW, midZ, kitW, loungeD);

    addRoom('bed4', 'Guest Bedroom 4', 'bedroom', bx, midZ + loungeD, sideBedW, frontRoomD, {
      bedSize: 'queen',
      headboardWall: 'left'
    });
    const drawW = (bw - sideBedW) * 0.65;
    const lobbyW = bw - sideBedW - drawW;
    addRoom('drawing', 'Drawing Room', 'drawing', bx + sideBedW, midZ + loungeD, drawW, frontRoomD);
    addRoom('lobby', 'Stair Lobby', 'lobby', bx + sideBedW + drawW, midZ + loungeD, lobbyW, frontRoomD);

    stairs = {
      x: bx + sideBedW + drawW + 0.5,
      z: midZ + loungeD + 0.6,
      w: Math.max(3.5, lobbyW - 1.0),
      d: Math.max(6.5, frontRoomD - 1.2),
      direction: 'up-rear'
    };

    addDoor(bx + sideBedW, midZ + loungeD * 0.5, 'v', 3.2, 1);
    addDoor(bx + sideBedW, midZ + loungeD + frontRoomD * 0.5, 'v', 3.2, 1);
    addDoor(bx + bw - kitW, midZ + loungeD * 0.5, 'v', 3.0, -1);
    addDoor(bx + sideBedW + drawW * 0.5, midZ + loungeD, 'h', 3.4, 1);
    addDoor(bx + sideBedW + drawW + lobbyW * 0.5, midZ + midD, 'h', 3.8, -1);
  }

  // 4. Ventilation Gallery Zones
  const galleries = [];
  if (wantsGallery) {
    if (rearGap > 0) {
      galleries.push({ id: 'rear_gallery', name: `Rear Ventilation Gallery (${rearGap}')`, x: 0, z: 0, w: W, d: rearGap });
    }
    if (sideGap > 0) {
      galleries.push({ id: 'side_gallery', name: `Side Gallery (${sideGap}')`, x: bw, z: rearGap, w: sideGap, d: bd });
    }
  }

  // Windows on gallery-facing walls
  if (wantsGallery) {
    rooms.forEach((r) => {
      if (r.type === 'bedroom' || r.type === 'bathroom' || r.type === 'kitchen' || r.type === 'lounge') {
        if (Math.abs(r.z - rearGap) < 0.5) {
          windows.push({ x: r.x + r.w / 2, z: r.z, length: Math.min(4.5, r.w * 0.48), orientation: 'h' });
        }
        if (Math.abs(r.x + r.w - bw) < 0.5 && sideGap > 0) {
          windows.push({ x: r.x + r.w, z: r.z + r.d / 2, length: Math.min(4.5, r.d * 0.48), orientation: 'v' });
        }
      }
    });
  }

  // Front-facing window for drawing room
  const drawingRoom = rooms.find((r) => r.type === 'drawing');
  if (drawingRoom) {
    windows.push({
      x: drawingRoom.x + drawingRoom.w / 2,
      z: drawingRoom.z + drawingRoom.d,
      length: Math.min(6, drawingRoom.w * 0.52),
      orientation: 'h'
    });
  }

  return {
    plotWidth: W,
    plotDepth: D,
    builtWidth: bw,
    builtDepth: bd,
    rearGap,
    sideGap,
    frontZoneD,
    rooms,
    stairs,
    galleries,
    windows,
    doors,
    pdaCompliant: !(marla === 10 && wantsGarden && roomsOnGround >= 4)
  };
}
