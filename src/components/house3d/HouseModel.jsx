import { useState, useEffect, useRef, useMemo } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

/* Build the scene graph and return a controller object. */
export function buildHouseScene(container) {
  const w = container.clientWidth;
  const h = container.clientHeight;

  const scene = new THREE.Scene();
  scene.background = null;
  scene.fog = new THREE.Fog(0x0a1612, 22, 60);

  const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 200);
  camera.position.set(11, 7.5, 13);
  camera.lookAt(0, 1.6, 0);
  const camTarget = new THREE.Vector3(0, 1.6, 0);
  const camLookTarget = new THREE.Vector3(0, 1.6, 0);
  let camPos = camera.position.clone();
  let camLook = camTarget.clone();

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(w, h);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  container.appendChild(renderer.domElement);
  renderer.domElement.style.display = "block";

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = 7;
  controls.maxDistance = 60;
  controls.minPolarAngle = Math.PI * 0.05;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.target.set(0, 1.6, 0);
  controls.autoRotate = false;
  controls.autoRotateSpeed = 0.3;
  controls.enablePan = false;
  controls.enabled = false;

  const amb = new THREE.AmbientLight(0xbfd7d2, 0.55);
  scene.add(amb);

  const sun = new THREE.DirectionalLight(0xfff1c2, 1.4);
  sun.position.set(8, 14, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -14;
  sun.shadow.camera.right = 14;
  sun.shadow.camera.top = 14;
  sun.shadow.camera.bottom = -14;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 40;
  sun.shadow.radius = 4;
  sun.shadow.bias = -0.0008;
  scene.add(sun);

  const sunDisc = new THREE.Mesh(
    new THREE.SphereGeometry(0.6, 24, 24),
    new THREE.MeshBasicMaterial({ color: 0xfff4c8 })
  );
  sunDisc.position.copy(sun.position);
  scene.add(sunDisc);

  const sunGlow = new THREE.Mesh(
    new THREE.SphereGeometry(1.8, 24, 24),
    new THREE.MeshBasicMaterial({ color: 0xffd97a, transparent: true, opacity: 0.25, depthWrite: false })
  );
  sunDisc.add(sunGlow);

  const rim = new THREE.DirectionalLight(0x6FE7E7, 0.45);
  rim.position.set(-10, 6, -8);
  scene.add(rim);

  const fill = new THREE.HemisphereLight(0x5DF2A4, 0x0b1714, 0.25);
  scene.add(fill);

  const groundGeo = new THREE.CircleGeometry(30, 64);
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x132b22, roughness: 0.95, metalness: 0 });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0;
  ground.receiveShadow = true;
  scene.add(ground);

  const ringGeo = new THREE.RingGeometry(6.5, 7.0, 64);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x5DF2A4, transparent: true, opacity: 0.12, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.001;
  scene.add(ring);

  const gridHelper = new THREE.GridHelper(40, 40, 0x1c3a30, 0x122620);
  gridHelper.position.y = 0.003;
  gridHelper.material.transparent = true;
  gridHelper.material.opacity = 0.45;
  scene.add(gridHelper);

  const houseGroup = new THREE.Group();
  scene.add(houseGroup);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0xe9ddc4, roughness: 0.85, metalness: 0.02 });

  const bodyW = 6, bodyH = 3.2, bodyD = 5;
  const body = new THREE.Mesh(new THREE.BoxGeometry(bodyW, bodyH, bodyD), wallMat);
  body.position.y = bodyH / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  houseGroup.add(body);

  const roofShape = new THREE.Shape();
  roofShape.moveTo(-bodyW / 2 - 0.2, 0);
  roofShape.lineTo(bodyW / 2 + 0.2, 0);
  roofShape.lineTo(0, 2.0);
  roofShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: bodyD + 0.4, bevelEnabled: false, curveSegments: 1 });
  roofGeo.translate(0, 0, -(bodyD + 0.4) / 2);
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x3a4a48, roughness: 0.7, metalness: 0.05 });
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.y = bodyH;
  roof.castShadow = true;
  roof.receiveShadow = true;
  houseGroup.add(roof);

  const doorMat = new THREE.MeshStandardMaterial({ color: 0x1FB07A, roughness: 0.5, metalness: 0.2, emissive: 0x0a3a2a, emissiveIntensity: 0.2 });
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.7, 0.06), doorMat);
  door.position.set(0, 0.85, bodyD / 2 + 0.04);
  door.castShadow = true;
  houseGroup.add(door);

  const step = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.12, 0.6),
    new THREE.MeshStandardMaterial({ color: 0x2a322f, roughness: 0.95 })
  );
  step.position.set(0, 0.06, bodyD / 2 + 0.3);
  step.castShadow = true;
  step.receiveShadow = true;
  houseGroup.add(step);

  const winMat = new THREE.MeshStandardMaterial({
    color: 0x6FE7E7, roughness: 0.15, metalness: 0.4,
    emissive: 0xffe9a8, emissiveIntensity: 0.0,
  });
  const winFrames = [];
  function addWindow(x, y, z, ww, wh, rotY = 0) {
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(ww + 0.18, wh + 0.18, 0.08),
      new THREE.MeshStandardMaterial({ color: 0xfaf4e3, roughness: 0.6 })
    );
    frame.position.set(x, y, z);
    frame.rotation.y = rotY;
    frame.castShadow = true;
    houseGroup.add(frame);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(ww, wh, 0.04), winMat.clone());
    glass.position.set(x, y, z + (rotY === 0 ? 0.06 : 0));
    if (rotY !== 0) glass.position.x = x + (rotY > 0 ? -0.06 : 0.06);
    glass.rotation.y = rotY;
    houseGroup.add(glass);
    winFrames.push(glass);
    return glass;
  }
  addWindow(-1.7, 1.7, bodyD / 2 + 0.01, 1.1, 1.1);
  addWindow(1.7, 1.7, bodyD / 2 + 0.01, 1.1, 1.1);
  addWindow(bodyW / 2 + 0.01, 1.7, 0.8, 0.9, 1.1, -Math.PI / 2);
  addWindow(bodyW / 2 + 0.01, 1.7, -0.8, 0.9, 1.1, -Math.PI / 2);
  addWindow(-bodyW / 2 - 0.01, 1.7, 0.8, 0.9, 1.1, Math.PI / 2);
  addWindow(-bodyW / 2 - 0.01, 1.7, -0.8, 0.9, 1.1, Math.PI / 2);

  const chimney = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 1.5, 0.6),
    new THREE.MeshStandardMaterial({ color: 0xb8a585, roughness: 0.9 })
  );
  chimney.position.set(1.6, bodyH + 1.4, -1.0);
  chimney.castShadow = true;
  houseGroup.add(chimney);

  /* SOLAR PANELS */
  const solarGroup = new THREE.Group();
  solarGroup.visible = false;
  const slopeAngle = Math.atan(2.0 / (bodyW / 2 + 0.2));
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 4; c++) {
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 0.05, 0.85),
        new THREE.MeshStandardMaterial({ color: 0x16243a, roughness: 0.25, metalness: 0.7, emissive: 0x1a3a5e, emissiveIntensity: 0.15 })
      );
      const offsetX = (c - 1.5) * 1.35;
      const slopeT = r === 0 ? 0.32 : 0.68;
      const yOnSlope = bodyH + slopeT * 2.0;
      const zOnSlope = (bodyD / 2 + 0.2) * (1 - slopeT);
      panel.position.set(offsetX, yOnSlope, zOnSlope + 0.05);
      panel.rotation.x = -slopeAngle;
      panel.castShadow = true;
      panel.scale.set(0, 0, 0);
      solarGroup.add(panel);
    }
  }
  houseGroup.add(solarGroup);

  /* INSULATION */
  const insulationGroup = new THREE.Group();
  insulationGroup.visible = false;
  const insulShell = new THREE.Mesh(
    new THREE.BoxGeometry(bodyW + 0.18, bodyH + 0.18, bodyD + 0.18),
    new THREE.MeshStandardMaterial({ color: 0x5DF2A4, transparent: true, opacity: 0.18, emissive: 0x5DF2A4, emissiveIntensity: 0.5, roughness: 0.3, metalness: 0, side: THREE.DoubleSide })
  );
  insulShell.position.y = bodyH / 2;
  insulationGroup.add(insulShell);
  const insulWire = new THREE.Mesh(
    new THREE.BoxGeometry(bodyW + 0.22, bodyH + 0.22, bodyD + 0.22),
    new THREE.MeshBasicMaterial({ color: 0x5DF2A4, wireframe: true, transparent: true, opacity: 0.35 })
  );
  insulWire.position.y = bodyH / 2;
  insulationGroup.add(insulWire);
  houseGroup.add(insulationGroup);

  /* HEAT PUMP */
  const heatPumpGroup = new THREE.Group();
  heatPumpGroup.visible = false;
  const pumpBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 0.8, 0.6),
    new THREE.MeshStandardMaterial({ color: 0xd8d8d8, roughness: 0.4, metalness: 0.6 })
  );
  pumpBody.position.set(-bodyW / 2 - 0.4, 0.5, 1.8);
  pumpBody.castShadow = true;
  heatPumpGroup.add(pumpBody);
  const fan = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.08, 16),
    new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.5, metalness: 0.5 })
  );
  fan.rotation.z = Math.PI / 2;
  fan.position.set(-bodyW / 2 - 0.7, 0.5, 1.8);
  heatPumpGroup.add(fan);
  heatPumpGroup.userData.fan = fan;
  const blade = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.04, 0.1),
    new THREE.MeshStandardMaterial({ color: 0x101010, roughness: 0.5 })
  );
  blade.position.set(-bodyW / 2 - 0.72, 0.5, 1.8);
  heatPumpGroup.add(blade);
  heatPumpGroup.userData.blade = blade;
  const blade2 = blade.clone();
  blade2.rotation.x = Math.PI / 2;
  heatPumpGroup.add(blade2);
  heatPumpGroup.userData.blade2 = blade2;
  houseGroup.add(heatPumpGroup);

  /* EV CHARGER */
  const evGroup = new THREE.Group();
  evGroup.visible = false;
  const stand = new THREE.Mesh(
    new THREE.BoxGeometry(0.35, 1.4, 0.2),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 })
  );
  stand.position.set(3.6, 0.7, 1.0);
  stand.castShadow = true;
  evGroup.add(stand);
  const evScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.25, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x5DF2A4, emissiveIntensity: 1.0 })
  );
  evScreen.position.set(3.6, 1.1, 1.105);
  evGroup.add(evScreen);
  houseGroup.add(evGroup);

  /* TREES */
  function addTree(x, z, scale = 1) {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12 * scale, 0.16 * scale, 0.8 * scale, 8),
      new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.95 })
    );
    trunk.position.set(x, 0.4 * scale, z);
    trunk.castShadow = true;
    scene.add(trunk);
    const foliage = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.7 * scale, 0),
      new THREE.MeshStandardMaterial({ color: 0x2f7a4f, roughness: 0.85, flatShading: true })
    );
    foliage.position.set(x, 1.15 * scale, z);
    foliage.castShadow = true;
    scene.add(foliage);
  }
  addTree(-6, 4, 1.1);
  addTree(6.5, -3.5, 1.4);
  addTree(-7, -4.5, 0.95);
  addTree(7.5, 4, 1.1);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const r = 5 + Math.random() * 3;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (Math.abs(x) < 4 && Math.abs(z) < 3.5) continue;
    const bush = new THREE.Mesh(
      new THREE.SphereGeometry(0.3 + Math.random() * 0.18, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x2a5a3a, roughness: 0.9, flatShading: true })
    );
    bush.position.set(x, 0.25, z);
    bush.castShadow = true;
    scene.add(bush);
  }

  const driveway = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 4.0),
    new THREE.MeshStandardMaterial({ color: 0x1a2a25, roughness: 0.95 })
  );
  driveway.rotation.x = -Math.PI / 2;
  driveway.position.set(3.0, 0.01, 4.6);
  driveway.receiveShadow = true;
  scene.add(driveway);

  /* MOTES */
  const motesGroup = new THREE.Group();
  for (let i = 0; i < 60; i++) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.02, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0x9fffd5, transparent: true, opacity: 0.6 })
    );
    m.position.set((Math.random() - 0.5) * 16, 2 + Math.random() * 6, (Math.random() - 0.5) * 16);
    m.userData.baseY = m.position.y;
    m.userData.t = Math.random() * Math.PI * 2;
    motesGroup.add(m);
  }
  scene.add(motesGroup);

  const hotspots = {
    roof:     new THREE.Vector3(0, bodyH + 1.6, 0.8),
    window:   new THREE.Vector3(-1.7, 1.7, bodyD / 2 + 0.1),
    wall:     new THREE.Vector3(bodyW / 2 + 0.1, 1.5, -1.5),
    pumpArea: new THREE.Vector3(-bodyW / 2 - 0.5, 1.1, 1.8),
    driveway: new THREE.Vector3(3.0, 0.1, 4.6),
  };

  /* SOLAR RAYS */
  const solarRays = new THREE.Group();
  solarRays.visible = false;
  const rayMat = new THREE.MeshBasicMaterial({
    color: 0xfff4a8, transparent: true, opacity: 0.0, depthWrite: false,
    side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  });
  for (let i = 0; i < 8; i++) {
    const ray = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.18, 14, 6, 1, true),
      rayMat.clone()
    );
    const angle = (i / 8) * Math.PI * 2;
    ray.position.set(Math.cos(angle) * 1.5, 7, Math.sin(angle) * 1.5 + 0.5);
    ray.rotation.x = Math.PI;
    ray.userData.offset = i;
    solarRays.add(ray);
  }
  scene.add(solarRays);

  /* ENERGY PARTICLES */
  const energyParticles = [];
  const energyParticleGroup = new THREE.Group();
  energyParticleGroup.visible = false;
  for (let i = 0; i < 24; i++) {
    const p = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0x5DF2A4, transparent: true, opacity: 0.95 })
    );
    p.userData = { t: Math.random(), speed: 0.2 + Math.random() * 0.2, path: i % 2 };
    energyParticleGroup.add(p);
    energyParticles.push(p);
  }
  scene.add(energyParticleGroup);

  /* HEAT LOSS PARTICLES */
  const heatLossParticles = [];
  const heatLossGroup = new THREE.Group();
  heatLossGroup.visible = true;
  for (let i = 0; i < 80; i++) {
    const p = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xff7a3d, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    const side = Math.floor(Math.random() * 4);
    let x, z;
    if (side === 0)      { x = (Math.random() - 0.5) * bodyW; z = bodyD/2 + 0.05; }
    else if (side === 1) { x = (Math.random() - 0.5) * bodyW; z = -bodyD/2 - 0.05; }
    else if (side === 2) { x = bodyW/2 + 0.05; z = (Math.random() - 0.5) * bodyD; }
    else                 { x = -bodyW/2 - 0.05; z = (Math.random() - 0.5) * bodyD; }
    p.userData = { baseX: x, baseZ: z, t: Math.random() * 3, speed: 0.3 + Math.random() * 0.4, drift: (Math.random() - 0.5) * 0.5 };
    p.position.set(x, Math.random() * bodyH, z);
    heatLossGroup.add(p);
    heatLossParticles.push(p);
  }
  scene.add(heatLossGroup);

  /* CO2 CLOUD */
  const co2Particles = [];
  const co2Group = new THREE.Group();
  for (let i = 0; i < 60; i++) {
    const p = new THREE.Mesh(
      new THREE.SphereGeometry(0.2 + Math.random() * 0.15, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0x4a5550, transparent: true, opacity: 0.5, depthWrite: false })
    );
    p.userData = { t: Math.random() * Math.PI * 2, orbR: 0.8 + Math.random() * 1.0, orbY: Math.random() * 2.0, speed: 0.15 + Math.random() * 0.15 };
    p.position.set(1.6, bodyH + 2.2, -1.0);
    co2Group.add(p);
    co2Particles.push(p);
  }
  scene.add(co2Group);

  /* INTERIOR (cutaway) */
  const interior = new THREE.Group();
  const floorPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(bodyW - 0.2, bodyD - 0.2),
    new THREE.MeshStandardMaterial({ color: 0x6b4a32, roughness: 0.9 })
  );
  floorPlane.rotation.x = -Math.PI / 2;
  floorPlane.position.y = bodyH + 0.01;
  interior.add(floorPlane);
  const wallDiv = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 1.4, bodyD - 0.4),
    new THREE.MeshStandardMaterial({ color: 0xe9ddc4, roughness: 0.85 })
  );
  wallDiv.position.set(0, bodyH + 0.7, 0);
  interior.add(wallDiv);
  const wallDiv2 = new THREE.Mesh(
    new THREE.BoxGeometry(bodyW - 0.4, 1.4, 0.1),
    new THREE.MeshStandardMaterial({ color: 0xe9ddc4, roughness: 0.85 })
  );
  wallDiv2.position.set(-1.5, bodyH + 0.7, 0);
  interior.add(wallDiv2);
  function addRoomGlow(x, z, rw, rd, color) {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(rw, 0.02, rd),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55 })
    );
    m.position.set(x, bodyH + 0.03, z);
    interior.add(m);
  }
  addRoomGlow(-1.5, -1.0, 2.5, 2.0, 0xff6a3d);
  addRoomGlow(-1.5, 1.2, 2.5, 2.2, 0xff8a5d);
  addRoomGlow(1.5, 0.1, 2.5, 4.4, 0xf0c547);
  interior.visible = false;
  scene.add(interior);

  /* SUN ANGLE */
  function setSunAngle(angle01) {
    const a = Math.PI * 0.15 + angle01 * Math.PI * 0.42;
    const r = 14;
    sun.position.set(Math.cos(a) * r * 0.6, Math.cos(a * 0.5) * r * 0.6 + 6, -Math.sin(a) * r);
    sunDisc.position.copy(sun.position);
    const dayColor = new THREE.Color(0xfff1c2);
    const duskColor = new THREE.Color(0xff9468);
    const c = dayColor.clone().lerp(duskColor, angle01);
    sun.color.copy(c);
    sunDisc.material.color.copy(c);
    sun.intensity = 1.5 - angle01 * 1.1;
    amb.intensity = 0.55 - angle01 * 0.25;
    scene.fog.color.copy(new THREE.Color(0x0a1612).lerp(new THREE.Color(0x140a08), angle01));
  }

  /* CAMERA PRESETS */
  const CAM_PRESETS = {
    overview:  { pos: new THREE.Vector3(11, 7.5, 13),  look: new THREE.Vector3(0, 1.6, 0) },
    intro_sky: { pos: new THREE.Vector3(0, 30, 22),    look: new THREE.Vector3(0, 0, 0) },
    aerial:    { pos: new THREE.Vector3(0, 22, 0.5),   look: new THREE.Vector3(0, 0, 0) },
    roof:      { pos: new THREE.Vector3(2.5, 8, 8),    look: new THREE.Vector3(0, 3.5, 0.5) },
    facade:    { pos: new THREE.Vector3(0, 2.2, 9),    look: new THREE.Vector3(0, 2.0, 0) },
    wall:      { pos: new THREE.Vector3(9, 3, 3),      look: new THREE.Vector3(0, 2.0, 0) },
    pump:      { pos: new THREE.Vector3(-7, 2.5, 5),   look: new THREE.Vector3(-2.5, 1.0, 1.8) },
    cutaway:   { pos: new THREE.Vector3(8, 9, 8),      look: new THREE.Vector3(0, 2.5, 0) },
    dusk:      { pos: new THREE.Vector3(10, 4, 11),    look: new THREE.Vector3(0, 1.8, 0) },
    closeup:   { pos: new THREE.Vector3(0, 1.5, 7),   look: new THREE.Vector3(0, 1.5, 0) },
  };

  let camLerpSpeed = 1.5;
  let targetSunAngle = 0, sunAngleVal = 0;
  let targetCO2Scale = 1.0, co2Scale = 1.0;
  let targetHeatScale = 1.0, heatScale = 1.0;
  let targetRoofLift = 0, roofLift = 0;
  let targetEnergyFlow = 0, energyFlow = 0;
  let targetSolarRays = 0, solarRaysIntensity = 0;
  let targetInsulationOpacity = 0, insulationOpacity = 0;

  let raf;
  const clock = new THREE.Clock();
  const tickListeners = [];

  function animate() {
    raf = requestAnimationFrame(animate);
    const dt = clock.getDelta();
    const t = clock.getElapsedTime();
    controls.update();

    const lerpFactor = Math.min(1, dt * camLerpSpeed);
    camPos.lerp(camTarget, lerpFactor);
    camLook.lerp(camLookTarget, lerpFactor);
    if (!controls.enabled) {
      camera.position.copy(camPos);
      camera.lookAt(camLook);
      controls.target.copy(camLook);
    }

    sunAngleVal += (targetSunAngle - sunAngleVal) * Math.min(1, dt * 1.0);
    setSunAngle(sunAngleVal);

    co2Scale += (targetCO2Scale - co2Scale) * Math.min(1, dt * 1.5);
    co2Group.scale.setScalar(Math.max(0.001, co2Scale));
    co2Particles.forEach(p => {
      p.userData.t += dt * p.userData.speed;
      const rr = p.userData.orbR;
      p.position.x = 1.6 + Math.cos(p.userData.t) * rr;
      p.position.z = -1.0 + Math.sin(p.userData.t) * rr;
      p.position.y = bodyH + 1.8 + Math.sin(p.userData.t * 0.7) * 0.4 + p.userData.orbY * 0.3;
      p.material.opacity = 0.4 * co2Scale;
    });

    heatScale += (targetHeatScale - heatScale) * Math.min(1, dt * 2);
    heatLossParticles.forEach(p => {
      p.userData.t += dt;
      const cycle = p.userData.t % 3.0;
      const yProgress = cycle / 3.0;
      p.position.y = yProgress * (bodyH + 1.5);
      p.position.x = p.userData.baseX + Math.sin(p.userData.t * 0.8) * p.userData.drift;
      p.position.z = p.userData.baseZ + Math.cos(p.userData.t * 0.8) * p.userData.drift;
      const opacity = Math.sin(yProgress * Math.PI) * 0.7 * heatScale;
      p.material.opacity = Math.max(0, opacity);
      p.visible = heatScale > 0.02;
    });

    energyFlow += (targetEnergyFlow - energyFlow) * Math.min(1, dt * 2);
    energyParticleGroup.visible = energyFlow > 0.02;
    energyParticles.forEach((p) => {
      p.userData.t += dt * p.userData.speed;
      if (p.userData.t > 1) p.userData.t -= 1;
      const t01 = p.userData.t;
      if (!p.userData.startX) {
        p.userData.startX = (Math.random() - 0.5) * 4;
        p.userData.startY = bodyH + 1.0 + Math.random() * 0.5;
        p.userData.startZ = bodyD / 2 - 0.5 + Math.random() * 0.3;
      }
      const ex = 0, ey = 0.3, ez = bodyD / 2 + 0.6;
      const mx = (p.userData.startX + ex) / 2;
      const my = bodyH + 1.5;
      const mz = (p.userData.startZ + ez) / 2 + 1.0;
      const u = t01, v = 1 - t01;
      p.position.x = v*v*p.userData.startX + 2*v*u*mx + u*u*ex;
      p.position.y = v*v*p.userData.startY + 2*v*u*my + u*u*ey;
      p.position.z = v*v*p.userData.startZ + 2*v*u*mz + u*u*ez;
      p.material.opacity = 0.95 * energyFlow * Math.sin(t01 * Math.PI);
    });

    solarRaysIntensity += (targetSolarRays - solarRaysIntensity) * Math.min(1, dt * 1.5);
    solarRays.visible = solarRaysIntensity > 0.01;
    solarRays.children.forEach((ray, i) => {
      ray.material.opacity = 0.08 * solarRaysIntensity + Math.sin(t * 2 + i) * 0.02 * solarRaysIntensity;
      ray.position.y = 7 + Math.sin(t * 1.2 + i) * 0.2;
    });

    roofLift += (targetRoofLift - roofLift) * Math.min(1, dt * 2);
    roof.position.y = bodyH + roofLift * 4.5;
    chimney.position.y = bodyH + 1.4 + roofLift * 4.5;
    interior.visible = roofLift > 0.05;

    insulationOpacity += (targetInsulationOpacity - insulationOpacity) * Math.min(1, dt * 2.5);
    insulShell.material.opacity = 0.18 * insulationOpacity;
    insulShell.material.emissiveIntensity = 0.6 * insulationOpacity;
    insulWire.material.opacity = 0.35 * insulationOpacity;
    insulationGroup.visible = insulationOpacity > 0.02;

    motesGroup.children.forEach((m) => {
      m.userData.t += dt * 0.4;
      m.position.y = m.userData.baseY + Math.sin(m.userData.t) * 0.2;
    });

    if (heatPumpGroup.visible) {
      heatPumpGroup.userData.blade.rotation.z += dt * 12;
      heatPumpGroup.userData.blade2.rotation.z += dt * 12;
    }

    solarGroup.children.forEach((p) => {
      const target = solarGroup.visible ? 1 : 0;
      p.scale.x += (target - p.scale.x) * Math.min(1, dt * 6);
      p.scale.y += (target - p.scale.y) * Math.min(1, dt * 6);
      p.scale.z += (target - p.scale.z) * Math.min(1, dt * 6);
    });

    tickListeners.forEach(fn => fn(t, dt));
    renderer.render(scene, camera);
  }
  animate();

  function onResize() {
    const cw = container.clientWidth;
    const ch = container.clientHeight;
    camera.aspect = cw / ch;
    camera.updateProjectionMatrix();
    renderer.setSize(cw, ch);
  }
  const ro = new ResizeObserver(onResize);
  ro.observe(container);

  return {
    THREE, scene, camera, renderer, controls,
    solarGroup, insulationGroup, heatPumpGroup, evGroup,
    winFrames, doorMat, hotspots,
    onTick: (fn) => tickListeners.push(fn),
    setWindowsUpgraded(on) {
      winFrames.forEach(g => {
        g.material.emissiveIntensity = on ? 0.7 : 0.15;
        g.material.color.setHex(on ? 0xC9F6FF : 0x6FE7E7);
      });
    },
    setNightMode(on) {
      sun.intensity = on ? 0.2 : 1.4;
      amb.intensity = on ? 0.25 : 0.55;
      scene.fog.color.setHex(on ? 0x040b09 : 0x0a1612);
      winFrames.forEach(g => g.material.emissiveIntensity = on ? 0.9 : 0.15);
    },
    presets: CAM_PRESETS,
    tweenCamera(presetName, speed = 1.5) {
      const p = CAM_PRESETS[presetName];
      if (!p) return;
      camTarget.copy(p.pos);
      camLookTarget.copy(p.look);
      camLerpSpeed = speed;
    },
    snapCamera(presetName) {
      const p = CAM_PRESETS[presetName];
      if (!p) return;
      camTarget.copy(p.pos);
      camLookTarget.copy(p.look);
      camPos.copy(p.pos);
      camLook.copy(p.look);
      camera.position.copy(p.pos);
      camera.lookAt(p.look);
      controls.target.copy(p.look);
    },
    setOrbitEnabled(on) { controls.enabled = on; controls.autoRotate = on; },
    setSunAngle(a01) { targetSunAngle = a01; },
    setCO2Scale(s) { targetCO2Scale = s; },
    setHeatLossScale(s) { targetHeatScale = s; },
    setRoofLift(s) { targetRoofLift = s; },
    setEnergyFlow(s) { targetEnergyFlow = s; },
    setSolarRays(s) { targetSolarRays = s; },
    setInsulationOpacity(s) { targetInsulationOpacity = s; },
    project(v) {
      const pp = v.clone().project(camera);
      const x = (pp.x * 0.5 + 0.5) * container.clientWidth;
      const y = (-pp.y * 0.5 + 0.5) * container.clientHeight;
      const visible = pp.z < 1;
      return { x, y, visible };
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}

/* React wrapper */
export default function HouseModel({ scenarios, onProject, onReady, cinematic }) {
  const containerRef = useRef(null);
  const ctrlRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const ctrl = buildHouseScene(containerRef.current);
    ctrlRef.current = ctrl;

    if (cinematic) {
      ctrl.setOrbitEnabled(false);
      ctrl.snapCamera("intro_sky");
    } else {
      ctrl.setOrbitEnabled(true);
    }

    if (onReady) onReady(ctrl);

    if (onProject) {
      ctrl.onTick(() => {
        const projected = {};
        Object.entries(ctrl.hotspots).forEach(([k, v]) => {
          projected[k] = ctrl.project(v);
        });
        onProject(projected);
      });
    }

    return () => ctrl.dispose();
  }, []);

  useEffect(() => {
    const c = ctrlRef.current;
    if (!c || !scenarios) return;
    c.solarGroup.visible = !!scenarios.solar;
    c.heatPumpGroup.visible = !!scenarios.heatPump;
    c.evGroup.visible = !!scenarios.ev;
    c.setWindowsUpgraded(!!scenarios.windows);
    if (typeof scenarios.insulation === "number") {
      c.setInsulationOpacity(scenarios.insulation);
    } else {
      c.setInsulationOpacity(scenarios.insulation ? 1 : 0);
    }
    if (scenarios.night !== undefined) c.setNightMode(!!scenarios.night);
    c.solarGroup.children.forEach(p => {
      const target = c.solarGroup.visible ? 1 : 0;
      p.scale.set(target, target, target);
    });
    c.renderer.render(c.scene, c.camera);
  }, [scenarios]);

  return <div ref={containerRef} style={{ position: "absolute", inset: 0 }} />;
}
