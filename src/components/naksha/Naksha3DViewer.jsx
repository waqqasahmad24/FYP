import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  createWallSconce,
  createStaircase,
  createBedSet,
  createSofaSet,
  createKitchenSet,
  createCar,
  createTree,
  createBathroomSet
} from '../../utils/threeFurniture';
import { Sun, Moon, Eye, EyeOff, ArrowLeft, Camera } from 'lucide-react';

export default function Naksha3DViewer({
  layout,
  plot,
  isNight = false,
  onToggleNight,
  onBackTo2D
}) {
  const mountRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  const rendererRef = useRef(null);

  const [showOuterWalls, setShowOuterWalls] = useState(true);
  const [cameraPreset, setCameraPreset] = useState('iso');

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    // Scene: Bright crisp white architectural studio in Light Mode; rich night sky in Dark Mode
    const scene = new THREE.Scene();
    const bgHex = isNight ? 0x070b14 : 0xf8fafc;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.Fog(bgHex, 95, 250);

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 500);
    camera.position.set(layout.plotWidth * 0.9, 44, layout.plotDepth * 1.15);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = isNight ? 1.15 : 1.18;
    rendererRef.current = renderer;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.target.set(0, 2.5, 0);
    controls.maxPolarAngle = Math.PI / 2.02;
    controlsRef.current = controls;

    // Bright Daylight / Hemisphere Lighting vs Night Lighting
    const hemi = new THREE.HemisphereLight(
      isNight ? 0x334155 : 0xffffff,
      isNight ? 0x0f172a : 0xe2e8f0,
      isNight ? 0.55 : 1.2
    );
    scene.add(hemi);

    const dirLight = new THREE.DirectionalLight(isNight ? 0x93c5fd : 0xffffff, isNight ? 0.45 : 1.55);
    dirLight.position.set(42, 70, 48);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 10;
    dirLight.shadow.camera.far = 170;
    const d = Math.max(layout.plotWidth, layout.plotDepth) * 0.85;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    scene.add(dirLight);

    // Center offset
    const offsetX = -layout.plotWidth / 2;
    const offsetZ = -layout.plotDepth / 2;
    const houseGroup = new THREE.Group();
    houseGroup.position.set(offsetX, 0, offsetZ);
    scene.add(houseGroup);

    // Ground surrounding plot (bright light slate in light mode, dark slate in night mode)
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(340, 340),
      new THREE.MeshStandardMaterial({ color: isNight ? 0x0f172a : 0xe2e8f0, roughness: 0.92 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.15;
    ground.receiveShadow = true;
    scene.add(ground);

    // Plot base slab
    const baseSlab = new THREE.Mesh(
      new THREE.BoxGeometry(layout.plotWidth, 0.3, layout.plotDepth),
      new THREE.MeshStandardMaterial({ color: isNight ? 0x334155 : 0xcbd5e1, roughness: 0.85 })
    );
    baseSlab.position.set(layout.plotWidth / 2, -0.05, layout.plotDepth / 2);
    baseSlab.receiveShadow = true;
    houseGroup.add(baseSlab);

    // Front Street Road
    const road = new THREE.Mesh(
      new THREE.BoxGeometry(layout.plotWidth + 24, 0.2, 16),
      new THREE.MeshStandardMaterial({ color: isNight ? 0x1e293b : 0x64748b, roughness: 0.9 })
    );
    road.position.set(layout.plotWidth / 2, -0.1, layout.plotDepth + 8);
    road.receiveShadow = true;
    houseGroup.add(road);

    const wallH = 9.5;
    const wallMat = new THREE.MeshStandardMaterial({
      color: isNight ? 0xe2e8f0 : 0xffffff,
      roughness: 0.6
    });
    const outerWallMat = new THREE.MeshStandardMaterial({
      color: isNight ? 0x334155 : 0x94a3b8,
      roughness: 0.65
    });
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.55 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35, roughness: 0.1 });

    const getFloorMat = (type) => {
      if (type === 'bedroom') return new THREE.MeshStandardMaterial({ color: isNight ? 0x7c5338 : 0xc29b75, roughness: 0.5 });
      if (type === 'drawing' || type === 'lounge') return new THREE.MeshStandardMaterial({ color: isNight ? 0xd6d3d1 : 0xf5f5f4, roughness: 0.3 });
      if (type === 'kitchen') return new THREE.MeshStandardMaterial({ color: isNight ? 0x94a3b8 : 0xe2e8f0, roughness: 0.4 });
      if (type === 'bathroom') return new THREE.MeshStandardMaterial({ color: isNight ? 0x475569 : 0xdbeafe, roughness: 0.3 });
      if (type === 'garden' || type === 'lawn_strip') return new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.95 });
      if (type === 'porch') return new THREE.MeshStandardMaterial({ color: isNight ? 0x475569 : 0xcbd5e1, roughness: 0.7 });
      return new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.5 });
    };

    // Build Rooms
    layout.rooms.forEach((r) => {
      const cx = r.x + r.w / 2;
      const cz = r.z + r.d / 2;

      const floor = new THREE.Mesh(new THREE.BoxGeometry(r.w - 0.1, 0.2, r.d - 0.1), getFloorMat(r.type));
      floor.position.set(cx, 0.12, cz);
      floor.receiveShadow = true;
      houseGroup.add(floor);

      if (r.type !== 'garden' && r.type !== 'lawn_strip' && r.type !== 'porch') {
        const t = 0.45;
        const h = showOuterWalls ? wallH : 3.2;

        const wRear = new THREE.Mesh(new THREE.BoxGeometry(r.w, h, t), wallMat);
        wRear.position.set(cx, h / 2, r.z + t / 2);
        wRear.castShadow = true;
        wRear.receiveShadow = true;
        houseGroup.add(wRear);

        const wLeft = new THREE.Mesh(new THREE.BoxGeometry(t, h, r.d), wallMat);
        wLeft.position.set(r.x + t / 2, h / 2, cz);
        wLeft.castShadow = true;
        wLeft.receiveShadow = true;
        houseGroup.add(wLeft);

        const wRight = new THREE.Mesh(new THREE.BoxGeometry(t, h, r.d), wallMat);
        wRight.position.set(r.x + r.w - t / 2, h / 2, cz);
        wRight.castShadow = true;
        wRight.receiveShadow = true;
        houseGroup.add(wRight);

        if (showOuterWalls) {
          const wFrontL = new THREE.Mesh(new THREE.BoxGeometry(r.w * 0.34, h, t), wallMat);
          wFrontL.position.set(r.x + r.w * 0.17, h / 2, r.z + r.d - t / 2);
          wFrontL.castShadow = true;
          houseGroup.add(wFrontL);

          const wFrontR = new THREE.Mesh(new THREE.BoxGeometry(r.w * 0.34, h, t), wallMat);
          wFrontR.position.set(r.x + r.w - r.w * 0.17, h / 2, r.z + r.d - t / 2);
          wFrontR.castShadow = true;
          houseGroup.add(wFrontR);
        }

        // Wall-mounted sconce lights directly attached to interior walls (never floating in sky!)
        const sconceY = showOuterWalls ? 6.8 : 2.5;
        houseGroup.add(
          createWallSconce(cx, sconceY, r.z + t + 0.02, 0, isNight, r.type === 'bathroom' ? 0.95 : 1.45)
        );
        if (r.w >= 11 && r.type !== 'bathroom') {
          houseGroup.add(
            createWallSconce(r.x + r.w - t - 0.02, sconceY, cz, -Math.PI / 2, isNight, 1.15)
          );
        }
      }

      // Room-specific oriented furniture
      if (r.type === 'bedroom') {
        houseGroup.add(createBedSet(cx, cz, r.w, r.d, isNight, r.headboardWall || 'rear'));
      } else if (r.type === 'drawing') {
        houseGroup.add(createSofaSet(cx, cz, r.w, r.d, 0x334155, isNight, false));
      } else if (r.type === 'lounge') {
        houseGroup.add(createSofaSet(cx, cz, r.w, r.d, 0x7c2d12, isNight, true));
      } else if (r.type === 'kitchen') {
        houseGroup.add(createKitchenSet(cx, cz, r.w, r.d, isNight));
      } else if (r.type === 'bathroom') {
        houseGroup.add(createBathroomSet(cx, cz, r.w, r.d, isNight));
      } else if (r.type === 'porch') {
        const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(r.w, 0.5, r.d), outerWallMat);
        porchRoof.position.set(cx, wallH, cz);
        porchRoof.castShadow = true;
        houseGroup.add(porchRoof);

        [r.x + 0.5, r.x + r.w - 0.5].forEach((px) => {
          const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.9, wallH, 0.9), wallMat);
          pillar.position.set(px, wallH / 2, r.z + r.d - 0.5);
          pillar.castShadow = true;
          houseGroup.add(pillar);
        });

        // Porch wall sconce on house front wall
        houseGroup.add(createWallSconce(cx, 7.2, r.z + 0.45, 0, isNight, 1.6, 0xfef08a));

        if (r.hasCar) {
          if (r.carCount === 2) {
            houseGroup.add(createCar(cx - 3.3, cz, isNight, 0x1e3a8a));
            houseGroup.add(createCar(cx + 3.3, cz, isNight, 0x334155));
          } else {
            houseGroup.add(createCar(cx, cz, isNight, 0x1e3a8a));
          }
        }
      } else if (r.type === 'garden') {
        houseGroup.add(createTree(r.x + 3.5, r.z + 4, 0.95));
        houseGroup.add(createTree(r.x + r.w - 3.5, r.z + r.d - 4, 0.85));
        // Garden boundary wall sconce
        houseGroup.add(createWallSconce(r.x + 0.55, 4.2, cz, Math.PI / 2, isNight, 1.2, 0xfde68a));
      } else if (r.type === 'lawn_strip') {
        houseGroup.add(createTree(r.x + 3, cz, 0.65));
      }
    });

    // Open Wooden Door Leaves for Walk-In Realism
    layout.doors.forEach((d) => {
      const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(d.width * 0.85, 7.0, 0.14), doorMat);
      if (d.orientation === 'h') {
        doorLeaf.rotation.y = d.swing * 0.85;
        doorLeaf.position.set(d.x - d.width * 0.25, 3.5, d.z + d.swing * 0.9);
      } else {
        doorLeaf.rotation.y = Math.PI / 2 + d.swing * 0.85;
        doorLeaf.position.set(d.x + d.swing * 0.9, 3.5, d.z - d.width * 0.25);
      }
      doorLeaf.castShadow = true;
      houseGroup.add(doorLeaf);
    });

    // Staircase to 2nd Floor (no 2nd floor printed, just stairs included!)
    if (layout.stairs) {
      houseGroup.add(
        createStaircase(layout.stairs.x, layout.stairs.z, layout.stairs.w, layout.stairs.d, wallH)
      );
    }

    // Plot Boundary Wall
    const bwH = 5.5;
    const rearB = new THREE.Mesh(new THREE.BoxGeometry(layout.plotWidth, bwH, 0.5), outerWallMat);
    rearB.position.set(layout.plotWidth / 2, bwH / 2, 0.25);
    rearB.castShadow = true;
    houseGroup.add(rearB);

    const leftB = new THREE.Mesh(new THREE.BoxGeometry(0.5, bwH, layout.plotDepth), outerWallMat);
    leftB.position.set(0.25, bwH / 2, layout.plotDepth / 2);
    leftB.castShadow = true;
    houseGroup.add(leftB);

    const rightB = new THREE.Mesh(new THREE.BoxGeometry(0.5, bwH, layout.plotDepth), outerWallMat);
    rightB.position.set(layout.plotWidth - 0.25, bwH / 2, layout.plotDepth / 2);
    rightB.castShadow = true;
    houseGroup.add(rightB);

    const porch = layout.rooms.find((r) => r.type === 'porch');
    if (porch) {
      const gateL = new THREE.Mesh(new THREE.BoxGeometry(porch.x, bwH, 0.5), outerWallMat);
      gateL.position.set(porch.x / 2, bwH / 2, layout.plotDepth - 0.25);
      houseGroup.add(gateL);

      const gateMetal = new THREE.Mesh(
        new THREE.BoxGeometry(porch.w - 0.8, 4.8, 0.25),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7, roughness: 0.3 })
      );
      gateMetal.position.set(porch.x + porch.w / 2, 2.4, layout.plotDepth - 0.2);
      houseGroup.add(gateMetal);
    }

    // Windows
    layout.windows.forEach((w) => {
      const winGeo =
        w.orientation === 'h'
          ? new THREE.BoxGeometry(w.length, 4.5, 0.6)
          : new THREE.BoxGeometry(0.6, 4.5, w.length);
      const winMesh = new THREE.Mesh(winGeo, glassMat);
      winMesh.position.set(w.x, 5.2, w.z);
      houseGroup.add(winMesh);
    });

    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const nw = container.clientWidth;
      const nh = container.clientHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      renderer.dispose();
    };
  }, [layout, isNight, showOuterWalls]);

  const moveCamera = (preset) => {
    setCameraPreset(preset);
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;

    if (preset === 'iso') {
      cam.position.set(layout.plotWidth * 0.9, 44, layout.plotDepth * 1.15);
      ctrl.target.set(0, 2.5, 0);
    } else if (preset === 'top') {
      cam.position.set(0, Math.max(layout.plotWidth, layout.plotDepth) * 1.4, 0.1);
      ctrl.target.set(0, 0, 0);
    } else if (preset === 'front') {
      cam.position.set(0, 14, layout.plotDepth * 1.05);
      ctrl.target.set(0, 3, 4);
    } else if (preset === 'walkin') {
      cam.position.set(0, 5.6, layout.plotDepth * 0.35);
      ctrl.target.set(0, 4.2, -layout.plotDepth * 0.25);
    }
    ctrl.update();
  };

  const handleSaveSnapshot = () => {
    const renderer = rendererRef.current;
    if (!renderer) return;
    const dataUrl = renderer.domElement.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${plot.id}-3d-naksha.png`;
    a.click();
  };

  return (
    <div className="space-y-4">
      {/* Control Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackTo2D}
            className="px-3 py-2 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-white border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>2D Plan</span>
          </button>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-400/20 text-amber-800 dark:text-amber-300">
              Interactive 3D Model
            </span>
            <h2 className="text-sm sm:text-base font-display font-bold text-slate-900 dark:text-white mt-0.5">
              {plot.title} 3D Naksha • Ground Floor + 2F Stairs
            </h2>
          </div>
        </div>

        {/* Camera & Lighting Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg bg-slate-100 dark:bg-slate-950 p-1 border border-slate-200 dark:border-slate-800 text-[11px] font-semibold">
            {[
              { id: 'iso', label: '3D Angle' },
              { id: 'top', label: 'Top View' },
              { id: 'front', label: 'Car Porch' },
              { id: 'walkin', label: 'Walk-In' }
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => moveCamera(p.id)}
                className={`px-2.5 py-1 rounded transition-colors ${
                  cameraPreset === p.id
                    ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950 font-bold'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleNight}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border flex items-center gap-1.5 transition-colors ${
              isNight
                ? 'bg-indigo-600 text-white border-indigo-500'
                : 'bg-amber-400 text-slate-950 border-amber-300'
            }`}
          >
            {isNight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            <span>{isNight ? 'Night Mode' : 'Light Mode'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowOuterWalls(!showOuterWalls)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 transition-colors"
          >
            {showOuterWalls ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{showOuterWalls ? 'Full Walls' : 'Cutaway'}</span>
          </button>

          <button
            type="button"
            onClick={handleSaveSnapshot}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 transition-colors"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Save 3D PNG</span>
          </button>
        </div>
      </div>

      {/* 3D Canvas Container */}
      <div
        className={`relative w-full h-[540px] sm:h-[620px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm ${
          isNight ? 'bg-[#070b14]' : 'bg-slate-50'
        }`}
      >
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="px-3 py-1.5 rounded-lg bg-slate-950/75 backdrop-blur-md border border-white/10 text-[11px] text-slate-200">
            Drag to rotate • Scroll to zoom • Right-click to pan
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-slate-950/75 backdrop-blur-md border border-amber-400/30 text-[11px] text-amber-300">
            Wall Sconces • Dressing Area &amp; Dresses • Washroom Commode • 2F Stairs
          </div>
        </div>
      </div>
    </div>
  );
}
