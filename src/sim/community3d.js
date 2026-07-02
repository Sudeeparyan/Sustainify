/* ============================================================================
   Suzi Collective — Community 3-D engine
   ----------------------------------------------------------------------------
   Builds an ARC of homes around a central Virtual-Power-Plant hub and animates
   the collective decarbonisation story: heat-loss diagnosis, retrofit wave,
   solar generation, and live peer-to-peer energy sharing (the VPP).

   Design goal: a legible "star topology" that reads instantly as a networked
   community / power station — every home visible, energy flowing to & from a
   glowing hub in the centre.

   The React layer (SimulationApp) drives everything through `applyState()`.
   The engine only knows how to smoothly *approach* a target state each frame.
============================================================================ */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

/* BER band → colour (ground halo + label). A best (green) → G worst (red). */
export const BER_COLORS = {
  A: 0x2FCE8F, B: 0x2DE1C6, C: 0xB6E36A,
  D: 0xF5B942, E: 0xF0A24A, F: 0xFF8B74, G: 0xE5604A,
};
export function berColor(band) {
  return BER_COLORS[(band || "D")[0].toUpperCase()] || BER_COLORS.D;
}

const HUB = new THREE.Vector3(0, 0, 3.5); // community battery / substation position

/* ----------------------------------------------------------------------------
   Single-home factory. Returns { group, anchor, refs } so the engine can
   animate each home independently (heat loss, retrofit, solar, glow, halo).
---------------------------------------------------------------------------- */
function makeHome(cfg, THREE) {
  const g = new THREE.Group();

  const bodyW = 4.2, bodyH = 2.6, bodyD = 3.6;

  // Warm render body; slightly varied wall tint per home for life.
  const wallTint = new THREE.Color(0xe9ddc4).offsetHSL(0, cfg.tintS ?? 0, cfg.tintL ?? 0);
  const wallMat = new THREE.MeshStandardMaterial({ color: wallTint, roughness: 0.85, metalness: 0.02 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(bodyW, bodyH, bodyD), wallMat);
  body.position.y = bodyH / 2;
  body.castShadow = true; body.receiveShadow = true;
  g.add(body);

  // Pitched roof (extruded triangle) — front faces +Z.
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-bodyW / 2 - 0.16, 0);
  roofShape.lineTo(bodyW / 2 + 0.16, 0);
  roofShape.lineTo(0, 1.5);
  roofShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: bodyD + 0.32, bevelEnabled: false, curveSegments: 1 });
  roofGeo.translate(0, 0, -(bodyD + 0.32) / 2);
  const roofMat = new THREE.MeshStandardMaterial({ color: cfg.roof ?? 0x333d54, roughness: 0.72, metalness: 0.05 });
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.y = bodyH;
  roof.castShadow = true; roof.receiveShadow = true;
  g.add(roof);

  // Door (front, +Z)
  const doorMat = new THREE.MeshStandardMaterial({ color: cfg.door ?? 0x14B8A6, roughness: 0.5, metalness: 0.2, emissive: 0x0a3a2a, emissiveIntensity: 0.2 });
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.24, 0.06), doorMat);
  door.position.set(-0.9, 0.62, bodyD / 2 + 0.04);
  g.add(door);

  // Windows (front) — glass we can light up on retrofit / at night.
  const winMat = new THREE.MeshStandardMaterial({ color: 0x4D9EFF, roughness: 0.15, metalness: 0.4, emissive: 0xffe9a8, emissiveIntensity: 0.0 });
  const glasses = [];
  function addWindow(x, y, ww, wh) {
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(ww + 0.14, wh + 0.14, 0.08),
      new THREE.MeshStandardMaterial({ color: 0xfaf4e3, roughness: 0.6 })
    );
    frame.position.set(x, y, bodyD / 2 + 0.01);
    g.add(frame);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(ww, wh, 0.04), winMat.clone());
    glass.position.set(x, y, bodyD / 2 + 0.06);
    g.add(glass);
    glasses.push(glass);
  }
  addWindow(0.75, 1.7, 0.8, 0.8);
  addWindow(-0.9, 1.7, 0.7, 0.7);
  addWindow(0.75, 0.7, 0.8, 0.8);

  // Chimney
  const chimney = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 1.1, 0.42),
    new THREE.MeshStandardMaterial({ color: 0xb8a585, roughness: 0.9 })
  );
  chimney.position.set(1.1, bodyH + 1.0, -0.7);
  chimney.castShadow = true;
  g.add(chimney);

  /* Solar panels — hidden until retrofit; scale in. Sits on the +Z roof slope. */
  const solarGroup = new THREE.Group();
  solarGroup.visible = false;
  const slope = Math.atan(1.5 / (bodyW / 2 + 0.16));
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 3; c++) {
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(0.92, 0.05, 0.62),
        new THREE.MeshStandardMaterial({ color: 0x16243a, roughness: 0.22, metalness: 0.72, emissive: 0x1a3a5e, emissiveIntensity: 0.15 })
      );
      const ox = (c - 1) * 1.02;
      const t = r === 0 ? 0.34 : 0.66;
      panel.position.set(ox, bodyH + t * 1.5, (bodyD / 2 + 0.16) * (1 - t) + 0.04);
      panel.rotation.x = -slope;
      panel.scale.set(0, 0, 0);
      panel.castShadow = true;
      solarGroup.add(panel);
    }
  }
  g.add(solarGroup);

  /* Heat pump — hidden until retrofit. */
  const heatPumpGroup = new THREE.Group();
  heatPumpGroup.visible = false;
  const pump = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.55, 0.42),
    new THREE.MeshStandardMaterial({ color: 0xd8d8d8, roughness: 0.4, metalness: 0.6 })
  );
  pump.position.set(bodyW / 2 + 0.3, 0.4, 0.9);
  heatPumpGroup.add(pump);
  g.add(heatPumpGroup);

  /* Insulation shell — glows on retrofit. */
  const insul = new THREE.Mesh(
    new THREE.BoxGeometry(bodyW + 0.16, bodyH + 0.16, bodyD + 0.16),
    new THREE.MeshStandardMaterial({ color: 0x2DE1C6, transparent: true, opacity: 0, emissive: 0x2DE1C6, emissiveIntensity: 0.5, roughness: 0.3, side: THREE.DoubleSide })
  );
  insul.position.y = bodyH / 2;
  insul.visible = false;
  g.add(insul);

  /* Ground halo ring — coloured by BER band; the single clearest signal of a
     home's efficiency. Pulses subtly when a home is being "worked on". */
  const halo = new THREE.Mesh(
    new THREE.RingGeometry(2.6, 3.1, 40),
    new THREE.MeshBasicMaterial({ color: berColor(cfg.ber), transparent: true, opacity: 0.5, side: THREE.DoubleSide })
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.02;
  g.add(halo);

  /* Per-home heat-loss particles (orange = wasted paid-for heat). */
  const heat = [];
  const heatGroup = new THREE.Group();
  const nHeat = Math.round(10 + (cfg.heatLoss0 ?? 0.5) * 16);
  for (let i = 0; i < nHeat; i++) {
    const p = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xff7a3d, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    const side = Math.floor(Math.random() * 4);
    let x, z;
    if (side === 0) { x = (Math.random() - 0.5) * bodyW; z = bodyD / 2; }
    else if (side === 1) { x = (Math.random() - 0.5) * bodyW; z = -bodyD / 2; }
    else if (side === 2) { x = bodyW / 2; z = (Math.random() - 0.5) * bodyD; }
    else { x = -bodyW / 2; z = (Math.random() - 0.5) * bodyD; }
    p.userData = { bx: x, bz: z, t: Math.random() * 3, drift: (Math.random() - 0.5) * 0.4 };
    heatGroup.add(p);
    heat.push(p);
  }
  g.add(heatGroup);

  // A little marker so the roof is a clean anchor for VPP links + HTML labels.
  const anchor = new THREE.Object3D();
  anchor.position.set(0, bodyH + 1.7, 0);
  g.add(anchor);

  return {
    group: g, anchor, halo, glasses, insul,
    solarGroup, heatPumpGroup, heatGroup, heat, roof, chimney, bodyH,
    // per-home animated state (lerped every frame)
    state: {
      heat: cfg.heatLoss0 ?? 0.5, heatT: cfg.heatLoss0 ?? 0.5,
      solar: 0, solarT: 0,
      pump: 0, pumpT: 0,
      insul: 0, insulT: 0,
      glow: 0, glowT: 0,              // window warmth (retrofit / night)
      berCol: new THREE.Color(berColor(cfg.ber)),
      berColT: new THREE.Color(berColor(cfg.ber)),
      produce: 0, produceT: 0,        // VPP: exporting to hub
      consume: 0, consumeT: 0,        // VPP: importing from hub
      highlight: 0, highlightT: 0,
    },
  };
}

/* ----------------------------------------------------------------------------
   Energy-link factory — a curved conduit from a home roof to the hub plus a
   pool of travelling glow particles. Direction & colour are set per frame.
---------------------------------------------------------------------------- */
function makeLink(from, to, THREE) {
  const mid = from.clone().add(to).multiplyScalar(0.5);
  mid.y += 3.2 + from.distanceTo(to) * 0.14;   // arc up
  const curve = new THREE.QuadraticBezierCurve3(from.clone(), mid, to.clone());

  const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.035, 6, false);
  const tubeMat = new THREE.MeshBasicMaterial({ color: 0x2DE1C6, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const tube = new THREE.Mesh(tubeGeo, tubeMat);

  const parts = [];
  for (let i = 0; i < 5; i++) {
    const p = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0x2DE1C6, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    p.userData.t = i / 5;
    parts.push(p);
  }
  return { curve, tube, tubeMat, parts };
}

/* ============================================================================
   Scene builder
============================================================================ */
export function buildCommunityScene(container, homesCfg) {
  const w = container.clientWidth, h = container.clientHeight;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x080D1A); // opaque base so bloom composites cleanly
  scene.fog = new THREE.Fog(0x0a1020, 34, 96);

  const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 300);
  camera.position.set(0, 30, 40);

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
  controls.dampingFactor = 0.08;
  controls.minDistance = 12;
  controls.maxDistance = 90;
  controls.minPolarAngle = Math.PI * 0.04;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.enablePan = false;
  controls.enabled = false;

  /* Lights */
  const amb = new THREE.AmbientLight(0xbfd7d2, 0.55);
  scene.add(amb);
  const sun = new THREE.DirectionalLight(0xfff1c2, 1.4);
  sun.position.set(10, 20, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -30; sun.shadow.camera.right = 30;
  sun.shadow.camera.top = 30; sun.shadow.camera.bottom = -30;
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 80;
  sun.shadow.radius = 4; sun.shadow.bias = -0.0006;
  scene.add(sun);
  const sunDisc = new THREE.Mesh(new THREE.SphereGeometry(1.2, 24, 24), new THREE.MeshBasicMaterial({ color: 0xfff4c8 }));
  scene.add(sunDisc);
  const rim = new THREE.DirectionalLight(0x4D9EFF, 0.4);
  rim.position.set(-14, 8, -12);
  scene.add(rim);
  scene.add(new THREE.HemisphereLight(0x2DE1C6, 0x0b1122, 0.25));

  /* Ground + subtle radial grid */
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(80, 72),
    new THREE.MeshStandardMaterial({ color: 0x0E1630, roughness: 0.96, metalness: 0 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const grid = new THREE.GridHelper(120, 60, 0x243056, 0x161d38);
  grid.position.y = 0.004;
  grid.material.transparent = true;
  grid.material.opacity = 0.4;
  scene.add(grid);

  /* --------------------------------------------------------------------------
     HUB — community battery + substation ring. The heart of the VPP.
  -------------------------------------------------------------------------- */
  const hubGroup = new THREE.Group();
  hubGroup.position.copy(HUB);
  scene.add(hubGroup);

  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(2.6, 2.8, 0.2, 48),
    new THREE.MeshStandardMaterial({ color: 0x16241f, roughness: 0.9 })
  );
  pad.position.y = 0.1; pad.receiveShadow = true;
  hubGroup.add(pad);

  const battery = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.1, 2.0, 32),
    new THREE.MeshStandardMaterial({ color: 0x0e2a22, roughness: 0.35, metalness: 0.5, emissive: 0x14B8A6, emissiveIntensity: 0.35 })
  );
  battery.position.y = 1.2; battery.castShadow = true;
  hubGroup.add(battery);

  // Charge band that fills the battery cylinder
  const chargeBand = new THREE.Mesh(
    new THREE.CylinderGeometry(1.13, 1.13, 0.5, 32, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x2DE1C6, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })
  );
  chargeBand.position.y = 0.6;
  hubGroup.add(chargeBand);

  const hubGlow = new THREE.Mesh(
    new THREE.SphereGeometry(2.2, 24, 24),
    new THREE.MeshBasicMaterial({ color: 0x2DE1C6, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  hubGlow.position.y = 1.2;
  hubGroup.add(hubGlow);

  // Rotating substation rings
  const hubRings = [];
  for (let i = 0; i < 2; i++) {
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(1.7 + i * 0.5, 0.03, 8, 60),
      new THREE.MeshBasicMaterial({ color: i ? 0x4D9EFF : 0x2DE1C6, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending })
    );
    r.rotation.x = Math.PI / 2;
    r.position.y = 1.0 + i * 0.5;
    hubGroup.add(r);
    hubRings.push(r);
  }

  // Vertical energy beam shooting up from the battery when the VPP is live.
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.12, 16, 20, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x9FE6FF, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
  );
  beam.position.y = 8;
  hubGroup.add(beam);

  // Soft ground bloom under the hub.
  const groundGlow = new THREE.Mesh(
    new THREE.CircleGeometry(6, 48),
    new THREE.MeshBasicMaterial({ color: 0x14B8A6, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  groundGlow.rotation.x = -Math.PI / 2;
  groundGlow.position.y = 0.03;
  hubGroup.add(groundGlow);

  // Sparks orbiting the battery.
  const sparks = [];
  for (let i = 0; i < 8; i++) {
    const sp = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0x4D9EFF, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    sp.userData = { a: (i / 8) * Math.PI * 2, r: 1.6 + (i % 2) * 0.5, y: 0.7 + Math.random() * 1.4, sp: 0.6 + Math.random() * 0.5 };
    hubGroup.add(sp);
    sparks.push(sp);
  }

  /* --------------------------------------------------------------------------
     GRID PYLON — where surplus is sold back to the national grid.
  -------------------------------------------------------------------------- */
  const GRID_POS = new THREE.Vector3(20, 0, 10);
  const pylon = new THREE.Group();
  pylon.position.copy(GRID_POS);
  scene.add(pylon);
  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.18, 6, 8),
    new THREE.MeshStandardMaterial({ color: 0x8a97a0, roughness: 0.6, metalness: 0.5 })
  );
  mast.position.y = 3; mast.castShadow = true;
  pylon.add(mast);
  for (const yy of [4.2, 5.0]) {
    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 0.12, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x8a97a0, roughness: 0.6, metalness: 0.5 })
    );
    arm.position.y = yy; pylon.add(arm);
  }

  /* --------------------------------------------------------------------------
     HOMES — placed on an arc opening toward the camera, all facing the hub.
  -------------------------------------------------------------------------- */
  const R = 17;
  const spread = THREE.MathUtils.degToRad(76);
  const homes = homesCfg.map((cfg, i) => {
    const home = makeHome(cfg, THREE);
    const n = homesCfg.length;
    const ang = n === 1 ? 0 : THREE.MathUtils.lerp(-spread, spread, i / (n - 1));
    const x = Math.sin(ang) * R;
    const z = -Math.cos(ang) * R;
    home.group.position.set(x, 0, z);
    // Face the hub. (Object3D.lookAt points -Z at the target, but the house
    // front is built on +Z, so orient +Z toward the hub explicitly.)
    home.group.rotation.y = Math.atan2(HUB.x - x, HUB.z - z);
    home.cfg = cfg;
    home.id = cfg.id;
    scene.add(home.group);
    return home;
  });

  /* VPP links: each home roof → hub. Plus one hub → grid pylon link. */
  const links = homes.map((hm) => {
    const roofWorld = new THREE.Vector3();
    hm.anchor.getWorldPosition(roofWorld);
    const to = HUB.clone().add(new THREE.Vector3(0, 1.6, 0));
    const link = makeLink(roofWorld, to, THREE);
    scene.add(link.tube);
    link.parts.forEach(p => scene.add(p));
    link.home = hm;
    return link;
  });
  // Hub → grid link (selling surplus)
  const gridLink = makeLink(
    HUB.clone().add(new THREE.Vector3(0, 1.6, 0)),
    GRID_POS.clone().add(new THREE.Vector3(0, 4.6, 0)),
    THREE
  );
  gridLink.tubeMat.color.setHex(0xF5B942);
  gridLink.parts.forEach(p => { p.material.color.setHex(0xF5B942); scene.add(p); });
  scene.add(gridLink.tube);

  /* Ambient motes */
  const motes = new THREE.Group();
  for (let i = 0; i < 70; i++) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.03, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0x9FE6FF, transparent: true, opacity: 0.5 })
    );
    m.position.set((Math.random() - 0.5) * 44, 1 + Math.random() * 12, (Math.random() - 0.5) * 44);
    m.userData = { baseY: m.position.y, t: Math.random() * Math.PI * 2 };
    motes.add(m);
  }
  scene.add(motes);

  /* --------------------------------------------------------------------------
     Camera preset tweening (copied approach from the single-home engine)
  -------------------------------------------------------------------------- */
  const CAM = {
    sky:    { pos: new THREE.Vector3(0, 52, 30),  look: new THREE.Vector3(0, 0, -4) },
    hero:   { pos: new THREE.Vector3(0, 15, 40),  look: new THREE.Vector3(0, 3, -3) },
    aerial: { pos: new THREE.Vector3(0.5, 46, 8), look: new THREE.Vector3(0, 0, -6) },
    hub:    { pos: new THREE.Vector3(-6, 6, 22),  look: new THREE.Vector3(0, 2, 2) },
    sweep:  { pos: new THREE.Vector3(-24, 10, 26),look: new THREE.Vector3(2, 3, -4) },
    dusk:   { pos: new THREE.Vector3(14, 9, 34),  look: new THREE.Vector3(0, 3, -2) },
  };
  const camTarget = CAM.sky.pos.clone();
  const camLookTarget = CAM.sky.look.clone();
  let camPos = CAM.sky.pos.clone();
  let camLook = CAM.sky.look.clone();
  let camLerp = 1.4;
  camera.position.copy(camPos);
  camera.lookAt(camLook);

  /* Global lerped state */
  let sunT = 0.0, sunV = 0.0;
  let vppT = 0.0, vppV = 0.0;         // master VPP intensity
  let sellT = 0.0, sellV = 0.0;       // grid-selling intensity
  let chargeT = 0.15, chargeV = 0.15; // hub battery charge 0..1
  let heatMasterT = 1.0, heatMasterV = 1.0;

  function setSun(a01) {
    const a = Math.PI * 0.16 + a01 * Math.PI * 0.4;
    const r = 26;
    sun.position.set(Math.cos(a) * r * 0.7, Math.cos(a * 0.5) * r * 0.55 + 8, -Math.sin(a) * r + 8);
    sunDisc.position.copy(sun.position);
    const c = new THREE.Color(0xfff1c2).lerp(new THREE.Color(0xff9468), a01);
    sun.color.copy(c); sunDisc.material.color.copy(c);
    sun.intensity = 1.5 - a01 * 1.15;
    amb.intensity = 0.55 - a01 * 0.24;
    scene.fog.color.copy(new THREE.Color(0x0a1020).lerp(new THREE.Color(0x140a08), a01));
  }

  /* Post-processing: bloom gives the neon-energy glow that makes the scene
     feel premium — the hub, energy particles and lit windows all bleed light. */
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.72, 0.6, 0.62);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  const tickListeners = [];
  let pendingTimers = [];   // staggered per-home retrofit timers
  let raf;
  const clock = new THREE.Clock();

  function animate() {
    raf = requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.getElapsedTime();
    controls.update();

    // Camera
    const lf = Math.min(1, dt * camLerp);
    camPos.lerp(camTarget, lf);
    camLook.lerp(camLookTarget, lf);
    if (!controls.enabled) {
      // Gentle continuous drift so a "locked" shot still breathes (cinematic parallax).
      camera.position.set(
        camPos.x + Math.sin(t * 0.15) * 0.7,
        camPos.y + Math.cos(t * 0.11) * 0.4,
        camPos.z + Math.sin(t * 0.09) * 0.5
      );
      camera.lookAt(camLook);
      controls.target.copy(camLook);
    }

    // Sun
    sunV += (sunT - sunV) * Math.min(1, dt * 1.0);
    setSun(sunV);

    // Global VPP intensities
    vppV += (vppT - vppV) * Math.min(1, dt * 1.6);
    sellV += (sellT - sellV) * Math.min(1, dt * 1.6);
    chargeV += (chargeT - chargeV) * Math.min(1, dt * 1.2);
    heatMasterV += (heatMasterT - heatMasterV) * Math.min(1, dt * 2);

    // Hub visuals
    battery.material.emissiveIntensity = 0.3 + vppV * 0.5 + Math.sin(t * 2) * 0.05 * vppV;
    chargeBand.scale.y = Math.max(0.02, chargeV) * 3.4;
    chargeBand.position.y = 0.2 + chargeBand.scale.y * 0.5 * 0.5;
    chargeBand.material.opacity = 0.5 + 0.4 * vppV;
    hubGlow.material.opacity = 0.12 * vppV + Math.sin(t * 1.6) * 0.03 * vppV;
    hubGlow.scale.setScalar(1 + vppV * 0.15 + Math.sin(t * 1.6) * 0.04);
    hubRings.forEach((r, i) => {
      r.rotation.z += dt * (i ? -0.5 : 0.7) * (0.4 + vppV);
      r.material.opacity = 0.25 + 0.4 * vppV;
    });
    beam.material.opacity = (0.10 + Math.sin(t * 2.2) * 0.03) * vppV;
    beam.scale.x = beam.scale.z = 1 + Math.sin(t * 3) * 0.06;
    groundGlow.material.opacity = (0.14 + Math.sin(t * 1.4) * 0.03) * Math.max(vppV, chargeV * 0.4);
    groundGlow.scale.setScalar(1 + vppV * 0.12 + Math.sin(t * 1.4) * 0.03);
    sparks.forEach((sp) => {
      sp.userData.a += dt * sp.userData.sp * (0.5 + vppV);
      sp.position.set(Math.cos(sp.userData.a) * sp.userData.r, sp.userData.y + Math.sin(t * 1.5 + sp.userData.a) * 0.15, Math.sin(sp.userData.a) * sp.userData.r);
      sp.material.opacity = vppV * 0.9;
    });

    // Per-home updates
    homes.forEach((hm) => {
      const s = hm.state;
      s.heat   += (s.heatT   - s.heat)   * Math.min(1, dt * 2);
      s.solar  += (s.solarT  - s.solar)  * Math.min(1, dt * 3);
      s.pump   += (s.pumpT   - s.pump)   * Math.min(1, dt * 3);
      s.insul  += (s.insulT  - s.insul)  * Math.min(1, dt * 2.5);
      s.glow   += (s.glowT   - s.glow)   * Math.min(1, dt * 2.5);
      s.produce+= (s.produceT- s.produce)* Math.min(1, dt * 2);
      s.consume+= (s.consumeT- s.consume)* Math.min(1, dt * 2);
      s.highlight += (s.highlightT - s.highlight) * Math.min(1, dt * 4);
      s.berCol.lerp(s.berColT, Math.min(1, dt * 1.5));

      // Heat-loss particles
      const heatVis = s.heat * heatMasterV;
      hm.heatGroup.visible = heatVis > 0.02;
      if (hm.heatGroup.visible) {
        hm.heat.forEach((p) => {
          p.userData.t += dt;
          const cyc = p.userData.t % 3.0;
          const yP = cyc / 3.0;
          p.position.y = yP * (hm.bodyH + 1.3);
          p.position.x = p.userData.bx + Math.sin(p.userData.t * 0.8) * p.userData.drift;
          p.position.z = p.userData.bz + Math.cos(p.userData.t * 0.8) * p.userData.drift;
          p.material.opacity = Math.max(0, Math.sin(yP * Math.PI) * 0.7 * heatVis);
        });
      }

      // Solar scale-in + a live sheen while the panels are actually generating
      hm.solarGroup.visible = s.solar > 0.02;
      const sheen = 0.15 + s.produce * vppV * (0.6 + Math.sin(t * 3) * 0.2);
      hm.solarGroup.children.forEach(p => { p.scale.setScalar(s.solar); p.material.emissiveIntensity = sheen; });

      // Heat pump
      hm.heatPumpGroup.visible = s.pump > 0.05;

      // Insulation shell — glowing "sealed envelope" during the retrofit act
      hm.insul.visible = s.insul > 0.02;
      hm.insul.material.opacity = 0.22 * s.insul;
      hm.insul.material.emissiveIntensity = (0.7 + Math.sin(t * 2.5) * 0.2) * s.insul;

      // Window warmth
      hm.glasses.forEach(gl => {
        gl.material.emissiveIntensity = 0.12 + s.glow * 0.9;
        gl.material.color.lerpColors(new THREE.Color(0x4D9EFF), new THREE.Color(0xffe6a8), s.glow);
      });

      // BER halo colour + highlight pulse
      hm.halo.material.color.copy(s.berCol);
      hm.halo.material.opacity = 0.35 + s.highlight * (0.35 + Math.sin(t * 4) * 0.15);
      const hs = 1 + s.highlight * 0.06 * (1 + Math.sin(t * 4));
      hm.halo.scale.setScalar(hs);
    });

    // VPP link particles
    const drawLink = (link, dir, colHex, intensity) => {
      link.tubeMat.opacity = 0.18 * intensity;
      link.tubeMat.color.setHex(colHex);
      link.parts.forEach((p) => {
        p.userData.t += dt * (0.4 + intensity * 0.55) * dir;
        if (p.userData.t > 1) p.userData.t -= 1;
        if (p.userData.t < 0) p.userData.t += 1;
        const pos = link.curve.getPoint(p.userData.t);
        p.position.copy(pos);
        p.material.color.setHex(colHex);
        p.material.opacity = Math.min(1, intensity * (0.65 + 0.45 * Math.sin(p.userData.t * Math.PI)));
        p.scale.setScalar(0.7 + intensity * 1.0);
        p.visible = intensity > 0.03;
      });
    };
    links.forEach((link) => {
      const s = link.home.state;
      const prod = s.produce * vppV;
      const cons = s.consume * vppV;
      if (prod >= cons) drawLink(link, +1, 0x2DE1C6, prod);   // exporting → hub (green, home→hub)
      else drawLink(link, -1, 0x4D9EFF, cons);                // importing ← hub (cyan, hub→home)
    });
    drawLink(gridLink, +1, 0xF5B942, sellV);

    // Motes
    motes.children.forEach(m => { m.userData.t += dt * 0.4; m.position.y = m.userData.baseY + Math.sin(m.userData.t) * 0.25; });

    tickListeners.forEach(fn => fn(t, dt));
    composer.render();
  }
  animate();

  function onResize() {
    const cw = container.clientWidth, ch = container.clientHeight;
    if (!cw || !ch) return;
    camera.aspect = cw / ch;
    camera.updateProjectionMatrix();
    renderer.setSize(cw, ch);
    composer.setSize(cw, ch);
  }
  const ro = new ResizeObserver(onResize);
  ro.observe(container);

  /* --------------------------------------------------------------------------
     Controller — the React layer drives the story through applyState().
  -------------------------------------------------------------------------- */
  return {
    THREE, scene, camera, renderer, controls, homes,

    onTick: (fn) => tickListeners.push(fn),

    tweenCamera(name, speed = 1.4) {
      const p = CAM[name] || CAM.hero;
      camTarget.copy(p.pos); camLookTarget.copy(p.look); camLerp = speed;
    },
    snapCamera(name) {
      const p = CAM[name] || CAM.hero;
      camTarget.copy(p.pos); camLookTarget.copy(p.look);
      camPos.copy(p.pos); camLook.copy(p.look);
      camera.position.copy(p.pos); camera.lookAt(p.look); controls.target.copy(p.look);
    },
    setOrbitEnabled(on) { controls.enabled = on; controls.autoRotate = on; controls.autoRotateSpeed = 0.35; },

    /* Master state application. Shape:
       {
         cam, sun, vpp, sell, charge, heatMaster,
         homes: { [id]: { heat, solar, pump, insul, glow, ber, produce, consume, highlight } }
       }
       Any omitted field is left unchanged. */
    applyState(st, camSpeed = 1.2, stagger = 0) {
      pendingTimers.forEach(clearTimeout);
      pendingTimers = [];
      if (st.cam) this.tweenCamera(st.cam, camSpeed);
      if (st.sun !== undefined) sunT = st.sun;
      if (st.vpp !== undefined) vppT = st.vpp;
      if (st.sell !== undefined) sellT = st.sell;
      if (st.charge !== undefined) chargeT = st.charge;
      if (st.heatMaster !== undefined) heatMasterT = st.heatMaster;
      if (st.homes) {
        homes.forEach((hm, i) => {
          const cfg = st.homes[hm.id];
          if (!cfg) return;
          const apply = () => {
            const s = hm.state;
            if (cfg.heat !== undefined) s.heatT = cfg.heat;
            if (cfg.solar !== undefined) s.solarT = cfg.solar;
            if (cfg.pump !== undefined) s.pumpT = cfg.pump;
            if (cfg.insul !== undefined) s.insulT = cfg.insul;
            if (cfg.glow !== undefined) s.glowT = cfg.glow;
            if (cfg.produce !== undefined) s.produceT = cfg.produce;
            if (cfg.consume !== undefined) s.consumeT = cfg.consume;
            if (cfg.highlight !== undefined) s.highlightT = cfg.highlight;
            if (cfg.ber !== undefined) s.berColT.setHex(berColor(cfg.ber));
          };
          // Stagger sweeps the upgrade across the arc, left → right (the "wave").
          if (stagger > 0) pendingTimers.push(setTimeout(apply, i * stagger));
          else apply();
        });
      }
    },

    /* Project each home's roof anchor to 2-D screen space for HTML labels. */
    getHomeScreenPositions() {
      const out = [];
      const v = new THREE.Vector3();
      homes.forEach((hm) => {
        hm.anchor.getWorldPosition(v);
        const pp = v.clone().project(camera);
        out.push({
          id: hm.id,
          x: (pp.x * 0.5 + 0.5) * container.clientWidth,
          y: (-pp.y * 0.5 + 0.5) * container.clientHeight,
          visible: pp.z < 1,
        });
      });
      return out;
    },

    dispose() {
      cancelAnimationFrame(raf);
      pendingTimers.forEach(clearTimeout);
      ro.disconnect();
      composer.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
