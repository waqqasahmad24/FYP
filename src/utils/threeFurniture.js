import * as THREE from 'three';

/**
 * Modular 3D Architectural Furniture, Wall Sconces, Staircase, Commode, Dressing Area & Lighting
 * Units: 1 Three.js unit = 1 foot
 */

/**
 * Wall-mounted architectural sconce light (attached directly to interior walls, never floating in sky)
 */
export function createWallSconce(x, y, z, rotY = 0, isNight = true, intensity = 1.5, color = 0xffe4b5) {
  const group = new THREE.Group();

  const metalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.25 });
  const shadeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: color,
    emissiveIntensity: isNight ? 2.8 : 0.45,
    roughness: 0.2
  });

  // Wall mounting backplate
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.9, 0.1), metalMat);
  plate.position.set(0, 0, 0.05);
  group.add(plate);

  // Glowing sconce diffuser projecting from wall
  const shade = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.65, 0.35), shadeMat);
  shade.position.set(0, 0.05, 0.26);
  group.add(shade);

  // PointLight just in front of sconce
  const light = new THREE.PointLight(color, isNight ? intensity * 2.6 : intensity * 0.45, 24, 1.4);
  light.position.set(0, 0, 0.8);
  light.castShadow = false;
  group.add(light);

  group.rotation.y = rotY;
  group.position.set(x, y, z);
  return group;
}

export function createStaircase(x, z, w, d, wallHeight) {
  const group = new THREE.Group();
  const stepMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.45 });
  const riserMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.25 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    transparent: true,
    opacity: 0.3,
    roughness: 0.1
  });

  const numSteps = 13;
  const landingD = Math.min(3.2, d * 0.28);
  const runD = d - landingD;
  const stepRise = wallHeight / numSteps;
  const stepRun = runD / numSteps;
  const stairW = Math.min(w, 4.2);

  for (let i = 0; i < numSteps; i++) {
    const sy = (i + 1) * stepRise;
    const sz = d - (i + 0.5) * stepRun;

    const riser = new THREE.Mesh(new THREE.BoxGeometry(stairW, stepRise, 0.12), riserMat);
    riser.position.set(w / 2, sy - stepRise / 2, sz + stepRun / 2);
    riser.castShadow = true;
    riser.receiveShadow = true;
    group.add(riser);

    const tread = new THREE.Mesh(new THREE.BoxGeometry(stairW + 0.1, 0.14, stepRun + 0.12), stepMat);
    tread.position.set(w / 2, sy, sz);
    tread.castShadow = true;
    tread.receiveShadow = true;
    group.add(tread);
  }

  // Top 2nd-floor landing slab (no 2nd floor printed, just stairs + landing)
  const landing = new THREE.Mesh(new THREE.BoxGeometry(w, 0.35, landingD), riserMat);
  landing.position.set(w / 2, wallHeight - 0.15, landingD / 2);
  landing.castShadow = true;
  landing.receiveShadow = true;
  group.add(landing);

  const totalLen = Math.hypot(runD, wallHeight);
  const angle = Math.atan2(wallHeight, runD);
  const stringer = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.55, totalLen), railMat);
  stringer.position.set(w / 2 - stairW / 2 - 0.1, wallHeight / 2 - 0.2, landingD + runD / 2);
  stringer.rotation.x = angle;
  group.add(stringer);

  const handrail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, totalLen), railMat);
  handrail.position.set(w / 2 - stairW / 2 - 0.05, wallHeight / 2 + 2.8, landingD + runD / 2);
  handrail.rotation.x = angle;
  group.add(handrail);

  const glassPanel = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.6, totalLen * 0.92), glassMat);
  glassPanel.position.set(w / 2 - stairW / 2 - 0.05, wallHeight / 2 + 1.45, landingD + runD / 2);
  glassPanel.rotation.x = angle;
  group.add(glassPanel);

  [0, 0.5, 1].forEach((t) => {
    const py = t * wallHeight;
    const pz = d - t * runD;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.9, 0.14), railMat);
    post.position.set(w / 2 - stairW / 2 - 0.05, py + 1.45, pz);
    group.add(post);
  });

  group.position.set(x, 0, z);
  return group;
}

/**
 * Open Dressing Area / Wardrobe with Hanging Dresses, Folded Shelves & Dressing Mirror
 */
function createDressingWardrobe(x, z, length, isNight) {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.5 });
  const shelfMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.6 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.9, roughness: 0.15 });
  const mirrorMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, metalness: 0.9, roughness: 0.08 });

  const wD = 1.65;
  const wH = 6.8;

  // Back & side panels of open dressing wardrobe
  const backPanel = new THREE.Mesh(new THREE.BoxGeometry(0.12, wH, length), woodMat);
  backPanel.position.set(-wD / 2 + 0.06, wH / 2, 0);
  backPanel.castShadow = true;
  group.add(backPanel);

  [-length / 2, length / 2].forEach((sz) => {
    const side = new THREE.Mesh(new THREE.BoxGeometry(wD, wH, 0.14), woodMat);
    side.position.set(0, wH / 2, sz);
    side.castShadow = true;
    group.add(side);
  });

  // Top & middle shelves
  [wH - 0.1, wH - 1.3, 1.8].forEach((sy) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(wD - 0.1, 0.12, length - 0.1), shelfMat);
    shelf.position.set(0, sy, 0);
    group.add(shelf);
  });

  // Chrome hanging rod
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, length - 0.3, 10), chromeMat);
  rod.rotation.x = Math.PI / 2;
  rod.position.set(0.1, wH - 1.65, 0);
  group.add(rod);

  // Hanging Dresses & Shirts in varied fabric colors
  const dressColors = [0xbe123c, 0x1d4ed8, 0x047857, 0xd97706, 0x7c3aed, 0x0f172a, 0xe11d48];
  const count = Math.max(4, Math.floor((length - 0.6) / 0.55));
  for (let i = 0; i < count; i++) {
    const dz = -length / 2 + 0.45 + i * ((length - 0.9) / Math.max(1, count - 1));
    const isLongDress = i % 2 === 0;
    const dressH = isLongDress ? 2.9 : 2.1;
    const dressColor = dressColors[i % dressColors.length];
    const dressMat = new THREE.MeshStandardMaterial({ color: dressColor, roughness: 0.8 });

    // Hanger hook
    const hook = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.25, 0.05), chromeMat);
    hook.position.set(0.1, wH - 1.8, dz);
    group.add(hook);

    // Garment body
    const garment = new THREE.Mesh(new THREE.BoxGeometry(0.85, dressH, 0.24), dressMat);
    garment.position.set(0.1, wH - 1.9 - dressH / 2, dz);
    garment.castShadow = true;
    group.add(garment);
  }

  // Folded clothes stacks on bottom shelf
  [0x3b82f6, 0xf59e0b, 0x10b981].forEach((c, idx) => {
    const stack = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.45, 0.8),
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 })
    );
    stack.position.set(0.1, 2.08, -length * 0.28 + idx * (length * 0.28));
    group.add(stack);
  });

  // Subtle LED wardrobe strip
  if (isNight) {
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.06, length * 0.85),
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfef08a, emissiveIntensity: 2.0 })
    );
    led.position.set(0.3, wH - 1.4, 0);
    group.add(led);
  }

  // Full-length Dressing Mirror beside wardrobe
  const fullMirror = new THREE.Mesh(new THREE.BoxGeometry(0.12, 5.4, 1.8), mirrorMat);
  fullMirror.position.set(-wD / 2 + 0.12, 3.0, length / 2 + 1.2);
  group.add(fullMirror);

  group.position.set(x, 0, z);
  return group;
}

export function createBedSet(cx, cz, roomW, roomD, isNight, headboardWall = 'rear') {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x4a2e1b, roughness: 0.5 });
  const mattressMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });
  const duvetMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.75 });
  const pillowMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 });
  const rugMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.95 });

  const localW = headboardWall === 'left' ? roomD : roomW;
  const localD = headboardWall === 'left' ? roomW : roomD;

  const bedW = Math.min(5.5, localW * 0.48);
  const bedL = Math.min(6.3, localD * 0.52);

  // Woven rug under bed
  const rug = new THREE.Mesh(new THREE.BoxGeometry(bedW + 2.4, 0.04, bedL + 1.2), rugMat);
  rug.position.set(0, 0.02, 0.2);
  rug.receiveShadow = true;
  group.add(rug);

  // Bed frame
  const frame = new THREE.Mesh(new THREE.BoxGeometry(bedW + 0.3, 0.7, bedL + 0.3), woodMat);
  frame.position.set(0, 0.35, -localD * 0.08);
  frame.castShadow = true;
  frame.receiveShadow = true;
  group.add(frame);

  // Headboard
  const headboard = new THREE.Mesh(new THREE.BoxGeometry(bedW + 0.4, 3.4, 0.35), woodMat);
  headboard.position.set(0, 1.7, -localD * 0.08 - bedL / 2 - 0.1);
  headboard.castShadow = true;
  group.add(headboard);

  // Wall painting above headboard
  const artFrame = new THREE.Mesh(
    new THREE.BoxGeometry(3.0, 1.8, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
  );
  artFrame.position.set(0, 5.2, -localD / 2 + 0.55);
  group.add(artFrame);

  // Mattress
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(bedW, 0.6, bedL), mattressMat);
  mattress.position.set(0, 0.95, -localD * 0.08);
  mattress.castShadow = true;
  group.add(mattress);

  // Duvet
  const duvet = new THREE.Mesh(new THREE.BoxGeometry(bedW + 0.08, 0.24, bedL * 0.64), duvetMat);
  duvet.position.set(0, 1.2, -localD * 0.08 + bedL * 0.17);
  duvet.castShadow = true;
  group.add(duvet);

  // Pillows
  [-bedW * 0.24, bedW * 0.24].forEach((px) => {
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(bedW * 0.36, 0.3, 1.1), pillowMat);
    pillow.position.set(px, 1.38, -localD * 0.08 - bedL / 2 + 0.85);
    pillow.castShadow = true;
    group.add(pillow);
  });

  // Nightstands + glowing lamps
  [-bedW / 2 - 1.0, bedW / 2 + 1.0].forEach((tx) => {
    const table = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.55, 1.25), woodMat);
    table.position.set(tx, 0.78, -localD * 0.08 - bedL / 2 + 0.6);
    table.castShadow = true;
    group.add(table);

    const lampShade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.44, 0.55, 16),
      new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        emissive: 0xfbbf24,
        emissiveIntensity: isNight ? 2.2 : 0.35
      })
    );
    lampShade.position.set(tx, 2.0, -localD * 0.08 - bedL / 2 + 0.6);
    group.add(lampShade);
  });

  // Dressing Area with Hanging Dresses along left wall
  if (localW >= 8.5) {
    group.add(createDressingWardrobe(-localW / 2 + 1.2, 0.2, Math.min(4.2, localD * 0.36), isNight));
  }

  // Dressing Table + Mirror + Stool on opposite side
  if (localW >= 10) {
    const dresser = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.3, 2.8), woodMat);
    dresser.position.set(localW / 2 - 1.0, 1.15, 0.4);
    dresser.castShadow = true;
    group.add(dresser);

    const mirror = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 2.6, 2.0),
      new THREE.MeshStandardMaterial({ color: 0xbae6fd, metalness: 0.85, roughness: 0.1 })
    );
    mirror.position.set(localW / 2 - 0.45, 3.6, 0.4);
    group.add(mirror);

    const stool = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.65, 1.3, 14),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 })
    );
    stool.position.set(localW / 2 - 2.3, 0.65, 0.4);
    stool.castShadow = true;
    group.add(stool);
  }

  if (headboardWall === 'left') {
    group.rotation.y = Math.PI / 2;
  }
  group.position.set(cx, 0, cz);
  return group;
}

export function createSofaSet(cx, cz, roomW, roomD, accentColor = 0x334155, isNight = true, includeDining = false) {
  const group = new THREE.Group();
  const fabricMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.85 });
  const cushionMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.75 });
  const tableMat = new THREE.MeshStandardMaterial({ color: 0x3f2718, roughness: 0.4 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.45, roughness: 0.1 });
  const rugMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.95 });
  const tvMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2, metalness: 0.5 });

  const rugW = Math.min(7.5, roomW * 0.56);
  const rugD = Math.min(6.0, roomD * 0.54);
  const rug = new THREE.Mesh(new THREE.BoxGeometry(rugW, 0.05, rugD), rugMat);
  rug.position.set(-roomW * 0.08, 0.03, 0);
  rug.receiveShadow = true;
  group.add(rug);

  const sofaW = Math.min(6.2, roomW * 0.52);
  const base1 = new THREE.Mesh(new THREE.BoxGeometry(sofaW, 1.1, 2.4), fabricMat);
  base1.position.set(-roomW * 0.08, 0.55, -rugD / 2 - 0.2);
  base1.castShadow = true;
  group.add(base1);

  const back1 = new THREE.Mesh(new THREE.BoxGeometry(sofaW, 1.6, 0.5), fabricMat);
  back1.position.set(-roomW * 0.08, 1.6, -rugD / 2 - 1.15);
  back1.castShadow = true;
  group.add(back1);

  [-sofaW * 0.28, 0, sofaW * 0.28].forEach((px) => {
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(sofaW * 0.26, 0.8, 0.32), cushionMat);
    cushion.position.set(-roomW * 0.08 + px, 1.45, -rugD / 2 - 0.72);
    group.add(cushion);
  });

  const sofa2D = Math.min(4.6, roomD * 0.44);
  const base2 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, sofa2D), fabricMat);
  base2.position.set(-roomW * 0.08 - rugW / 2 - 0.3, 0.55, 0.4);
  base2.castShadow = true;
  group.add(base2);

  const back2 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.6, sofa2D), fabricMat);
  back2.position.set(-roomW * 0.08 - rugW / 2 - 1.15, 1.6, 0.4);
  back2.castShadow = true;
  group.add(back2);

  const table = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.85, 1.8), tableMat);
  table.position.set(-roomW * 0.08 + 0.2, 0.42, 0.2);
  table.castShadow = true;
  group.add(table);

  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.08, 1.9), glassMat);
  tableTop.position.set(-roomW * 0.08 + 0.2, 0.9, 0.2);
  group.add(tableTop);

  // TV Console
  const tvConsole = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.3, 1.1), tableMat);
  tvConsole.position.set(-roomW * 0.08, 0.65, rugD / 2 + 0.9);
  tvConsole.castShadow = true;
  group.add(tvConsole);

  const tvScreen = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.0, 0.14), tvMat);
  tvScreen.position.set(-roomW * 0.08, 2.5, rugD / 2 + 1.1);
  group.add(tvScreen);

  // Corner Floor Lamp
  const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 5.2, 8), tableMat);
  lampPole.position.set(roomW * 0.35, 2.6, -roomD * 0.32);
  group.add(lampPole);

  const lampHead = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.65, 0.75, 14),
    new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xfbbf24,
      emissiveIntensity: isNight ? 2.0 : 0.35
    })
  );
  lampHead.position.set(roomW * 0.35, 5.3, -roomD * 0.32);
  group.add(lampHead);

  if (includeDining && roomW >= 13) {
    const dx = roomW * 0.28;
    const dz = 0.5;
    const diningTop = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.15, 2.6), tableMat);
    diningTop.position.set(dx, 2.4, dz);
    diningTop.castShadow = true;
    group.add(diningTop);

    [[-1.6, -1.0], [1.6, -1.0], [-1.6, 1.0], [1.6, 1.0]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.4, 0.15), tableMat);
      leg.position.set(dx + lx, 1.2, dz + lz);
      group.add(leg);
    });

    [[-0.9, -1.6], [0.9, -1.6], [-0.9, 1.6], [0.9, 1.6]].forEach(([cxOff, czOff]) => {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.3, 1.1), fabricMat);
      seat.position.set(dx + cxOff, 0.65, dz + czOff);
      seat.castShadow = true;
      group.add(seat);
    });
  }

  group.position.set(cx, 0, cz);
  return group;
}

export function createKitchenSet(cx, cz, roomW, roomD, isNight = true) {
  const group = new THREE.Group();
  const cabinetMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45 });
  const upperMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4 });
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.2 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.8, roughness: 0.2 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3 });

  const cW = Math.min(roomW - 1.4, 9);
  const cD = 2.1;

  const base = new THREE.Mesh(new THREE.BoxGeometry(cW, 2.8, cD), cabinetMat);
  base.position.set(0, 1.4, -roomD / 2 + cD / 2 + 0.35);
  base.castShadow = true;
  group.add(base);

  const top = new THREE.Mesh(new THREE.BoxGeometry(cW + 0.1, 0.18, cD + 0.1), marbleMat);
  top.position.set(0, 2.85, -roomD / 2 + cD / 2 + 0.35);
  group.add(top);

  const upper = new THREE.Mesh(new THREE.BoxGeometry(cW, 2.2, 1.2), upperMat);
  upper.position.set(0, 6.2, -roomD / 2 + 0.95);
  upper.castShadow = true;
  group.add(upper);

  if (isNight) {
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(cW * 0.85, 0.06, 0.1),
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfef08a, emissiveIntensity: 2.0 })
    );
    strip.position.set(0, 5.05, -roomD / 2 + 0.9);
    group.add(strip);
  }

  const stove = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 1.5), darkMat);
  stove.position.set(-cW * 0.2, 2.98, -roomD / 2 + cD / 2 + 0.35);
  group.add(stove);

  const sink = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.1, 1.3), steelMat);
  sink.position.set(cW * 0.22, 2.96, -roomD / 2 + cD / 2 + 0.35);
  group.add(sink);

  const fridge = new THREE.Mesh(new THREE.BoxGeometry(2.4, 5.8, 2.2), steelMat);
  fridge.position.set(-roomW / 2 + 1.5, 2.9, roomD * 0.15);
  fridge.castShadow = true;
  group.add(fridge);

  group.position.set(cx, 0, cz);
  return group;
}

export function createCar(cx, cz, isNight, bodyColor = 0x1e3a8a) {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, metalness: 0.65, roughness: 0.25 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.9, roughness: 0.1 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.8 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.85, roughness: 0.2 });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.5, 11.6), bodyMat);
  chassis.position.set(0, 1.25, 0);
  chassis.castShadow = true;
  group.add(chassis);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.4, 6.0), glassMat);
  cabin.position.set(0, 2.6, -0.3);
  cabin.castShadow = true;
  group.add(cabin);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.18, 5.4), bodyMat);
  roof.position.set(0, 3.32, -0.3);
  group.add(roof);

  const wheelGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.65, 20);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.68, 16);
  rimGeo.rotateZ(Math.PI / 2);

  [[-2.75, 3.5], [2.75, 3.5], [-2.75, -3.5], [2.75, -3.5]].forEach(([wx, wz]) => {
    const wheel = new THREE.Mesh(wheelGeo, wheelMat);
    wheel.position.set(wx, 0.95, wz);
    wheel.castShadow = true;
    group.add(wheel);

    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.position.set(wx, 0.95, wz);
    group.add(rim);
  });

  const headMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfef08a,
    emissiveIntensity: isNight ? 2.4 : 0.4
  });
  [-1.9, 1.9].forEach((hx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.45, 0.2), headMat);
    hl.position.set(hx, 1.4, 5.82);
    group.add(hl);
  });

  group.position.set(cx, 0, cz);
  return group;
}

export function createTree(cx, cz, scale = 1) {
  const group = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });
  const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.8 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35 * scale, 0.5 * scale, 3.2 * scale, 10), trunkMat);
  trunk.position.set(0, 1.6 * scale, 0);
  trunk.castShadow = true;
  group.add(trunk);

  const canopy1 = new THREE.Mesh(new THREE.SphereGeometry(2.2 * scale, 14, 12), leafMat);
  canopy1.position.set(0, 4.2 * scale, 0);
  canopy1.castShadow = true;
  group.add(canopy1);

  const canopy2 = new THREE.Mesh(new THREE.SphereGeometry(1.6 * scale, 12, 10), leafMat2);
  canopy2.position.set(0.8 * scale, 5.1 * scale, 0.5 * scale);
  canopy2.castShadow = true;
  group.add(canopy2);

  group.position.set(cx, 0, cz);
  return group;
}

/**
 * Detailed Washroom Set with Realistic Ceramic Commode (Pedestal + Bowl + Seat + Tank + Flush),
 * Vanity Basin + Backlit Mirror, and Glass Shower Enclosure
 */
export function createBathroomSet(cx, cz, roomW, roomD, isNight = true) {
  const group = new THREE.Group();
  const porcelainMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3 });
  const vanityMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.9, roughness: 0.15 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.35, roughness: 0.1 });

  // Vanity Cabinet + Basin + Faucet
  const vanity = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.4, 1.4), vanityMat);
  vanity.position.set(-roomW * 0.22, 1.2, -roomD / 2 + 1.0);
  vanity.castShadow = true;
  group.add(vanity);

  const basin = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.24, 1.1), porcelainMat);
  basin.position.set(-roomW * 0.22, 2.45, -roomD / 2 + 1.0);
  group.add(basin);

  const faucet = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.45, 10), chromeMat);
  faucet.position.set(-roomW * 0.22, 2.75, -roomD / 2 + 0.65);
  group.add(faucet);

  // Backlit Vanity Mirror
  const mirror = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 2.2, 0.08),
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      metalness: 0.85,
      roughness: 0.08,
      emissive: isNight ? 0xfef9c3 : 0x000000,
      emissiveIntensity: isNight ? 0.35 : 0
    })
  );
  mirror.position.set(-roomW * 0.22, 4.2, -roomD / 2 + 0.48);
  group.add(mirror);

  // Realistic Commode (WC) against rear wall
  const commodeX = roomW * 0.22;
  const commodeZ = -roomD / 2 + 1.15;

  // Pedestal base
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 1.1, 16), porcelainMat);
  pedestal.position.set(commodeX, 0.55, commodeZ + 0.25);
  pedestal.castShadow = true;
  group.add(pedestal);

  // Contoured Bowl
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.45, 0.45, 18), porcelainMat);
  bowl.scale.set(0.95, 1, 1.25);
  bowl.position.set(commodeX, 1.25, commodeZ + 0.3);
  bowl.castShadow = true;
  group.add(bowl);

  // Toilet Seat & Lid
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.1, 18), seatMat);
  lid.scale.set(0.95, 1, 1.25);
  lid.position.set(commodeX, 1.5, commodeZ + 0.3);
  group.add(lid);

  // Rear Flush Tank / Cistern
  const tank = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.4, 0.55), porcelainMat);
  tank.position.set(commodeX, 2.0, commodeZ - 0.38);
  tank.castShadow = true;
  group.add(tank);

  // Chrome Flush Button
  const flushBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 12), chromeMat);
  flushBtn.position.set(commodeX, 2.72, commodeZ - 0.38);
  group.add(flushBtn);

  // Glass Shower Partition + Chrome Showerhead
  if (roomD >= 5.0) {
    const showerGlass = new THREE.Mesh(new THREE.BoxGeometry(0.08, 6.2, 2.3), glassMat);
    showerGlass.position.set(0, 3.1, roomD / 2 - 1.4);
    group.add(showerGlass);

    const showerHead = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.2, 0.12, 16), chromeMat);
    showerHead.position.set(-roomW * 0.25, 6.5, roomD / 2 - 1.1);
    group.add(showerHead);
  }

  group.position.set(cx, 0, cz);
  return group;
}
