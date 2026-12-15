import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildGalesongScene } from './sceneData.js';
import { createLivingWorld } from './crowd.js';
import { worldToLatLon, uvToWorld } from './coords.js';

const container = document.getElementById('canvas-container');
const labelsLayer = document.getElementById('labels-layer');
const cursorCoordsEl = document.getElementById('cursor-coords');

const infoCard = document.getElementById('info-card');
const infoCategory = document.getElementById('info-category');
const infoTitle = document.getElementById('info-title');
const infoDesc = document.getElementById('info-desc');
const infoLatLon = document.getElementById('info-latlon');
const infoRotateBtn = document.getElementById('info-rotate-btn');
const infoBody = document.getElementById('info-body');
const toggleInfoDetailBtn = document.getElementById('toggle-info-detail');
const buildingSelect = document.getElementById('building-select');
const cameraPad = document.getElementById('camera-pad');
const toggleCamPadBtn = document.getElementById('toggle-campad-btn');
const hideCamPadBtn = document.getElementById('hide-campad-btn');
const toggleToolsBtn = document.getElementById('toggle-tools-btn');
const toolsGroup = document.getElementById('tools-group');

const isCompactScreen = () => window.innerWidth <= 920 || window.innerHeight <= 580;

// Start with compact info body & hidden camera pad on narrow mobile screens so scene stays clean
if (isCompactScreen()) {
  cameraPad.classList.add('hidden');
  toggleCamPadBtn.classList.remove('active');
}

toggleCamPadBtn.addEventListener('click', () => {
  const hidden = cameraPad.classList.toggle('hidden');
  toggleCamPadBtn.classList.toggle('active', !hidden);
});

hideCamPadBtn.addEventListener('click', () => {
  cameraPad.classList.add('hidden');
  toggleCamPadBtn.classList.remove('active');
});

toggleToolsBtn.addEventListener('click', () => {
  const open = toolsGroup.classList.toggle('open');
  toggleToolsBtn.classList.toggle('active', open);
});

toggleInfoDetailBtn.addEventListener('click', () => {
  const collapsed = infoBody.classList.toggle('collapsed');
  toggleInfoDetailBtn.textContent = collapsed ? '▸' : '▾';
});

document.getElementById('close-info').addEventListener('click', () => clearSelection());

// Renderer (tuned for smooth FPS: capped pixelRatio, on-demand shadow map updates)
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
container.appendChild(renderer.domElement);

// Scene & Sky
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x93c5fd);
scene.fog = new THREE.FogExp2(0x93c5fd, 0.0021);

// Camera & Controls
const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.5, 1100);
camera.position.set(16, 215, 205);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI / 2 - 0.04;
controls.minDistance = 8;
controls.maxDistance = 440;
controls.target.set(0, 0, 14);

// Lighting
const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x5c6b4d, 0.85);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff5e0, 2.2);
sunLight.position.set(70, 95, 55);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 380;
const d = 155;
sunLight.shadow.camera.left = -d;
sunLight.shadow.camera.right = d;
sunLight.shadow.camera.top = d;
sunLight.shadow.camera.bottom = -d;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

// Visible sky sun orb so sunrise (front of Balla Lompoa) -> sunset (behind Balla Lompoa) is unmistakable
const sunOrb = new THREE.Mesh(
  new THREE.SphereGeometry(9, 16, 16),
  new THREE.MeshBasicMaterial({ color: 0xfff3c4, fog: false })
);
scene.add(sunOrb);

// Build 3D Galesong World & Lightweight Living Crowd/Traffic
const { landmarks, interactiveObjects, mats } = buildGalesongScene(scene);
const livingWorld = createLivingWorld(scene);

// Collect night lights & foodcourt/festival glow materials
const nightLights = [];
const stageLights = [];
const festoonBulbMats = new Set();
const foodcourtGlowMats = new Set();
const concertBeamMats = new Set();
const floodLampMats = new Set();
const lampPoolMats = new Set();
const floodPoolMats = new Set();

scene.traverse((obj) => {
  if (obj.isLight && obj.userData.isNightLight) {
    nightLights.push(obj);
    if (obj.userData.isStageLight) stageLights.push(obj);
  }
  if (obj.isMesh && obj.material) {
    if (obj.material.userData?.isFestoonBulb) festoonBulbMats.add(obj.material);
    if (obj.userData.isFoodcourtGlow) foodcourtGlowMats.add(obj.material);
    if (obj.material.userData?.isConcertBeam) concertBeamMats.add(obj.material);
    if (obj.material.userData?.isFloodLamp) floodLampMats.add(obj.material);
    if (obj.material.userData?.isLampPool) lampPoolMats.add(obj.material);
    if (obj.material.userData?.isFloodPool) floodPoolMats.add(obj.material);
  }
});

// Create floating POI tags for EVERY important building / landmark
const labelMap = new Map();
const sortedLandmarks = [...landmarks].sort((a, b) => (a.priority || 2) - (b.priority || 2));

for (const lm of sortedLandmarks) {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'poi-label';
  if (lm.id === 'balla-lompoa') el.classList.add('hero');
  if (lm.id === 'cleared-area' || lm.id === 'space-kosong') el.classList.add('cleared');
  if (lm.id === 'foodcourt') el.classList.add('foodcourt');
  if (lm.id === 'tu-galesong-fest') el.classList.add('fest');

  const dot = document.createElement('span');
  dot.className = 'dot';
  const txt = document.createElement('span');
  txt.textContent = lm.name;
  el.append(dot, txt);

  el.addEventListener('click', (e) => {
    e.stopPropagation();
    focusLandmark(lm, true);
  });

  labelsLayer.appendChild(el);
  labelMap.set(lm.id, { el, lm });

  // Populate building selector dropdown
  const opt = document.createElement('option');
  opt.value = lm.id;
  opt.textContent = `${lm.name} (${lm.category})`;
  buildingSelect.appendChild(opt);
}

let activeLandmark = null;

buildingSelect.addEventListener('change', (e) => {
  const lm = landmarks.find((l) => l.id === e.target.value);
  if (lm) focusLandmark(lm, true);
});

// Camera Tweening
let camTween = null;
function flyTo(pos, target, duration = 900) {
  camTween = {
    startPos: camera.position.clone(),
    startTarget: controls.target.clone(),
    endPos: new THREE.Vector3(pos.x, pos.y, pos.z),
    endTarget: new THREE.Vector3(target.x, target.y, target.z),
    startTime: performance.now(),
    duration,
  };
}

function clearSelection() {
  activeLandmark = null;
  buildingSelect.value = '';
  infoCard.classList.add('hidden');
  lastCamSignature = '';
}

function showInfoCard(lm) {
  activeLandmark = lm;
  infoCategory.textContent = lm.category;
  infoTitle.textContent = lm.name;
  infoDesc.textContent = lm.description;
  infoLatLon.textContent = `${lm.lat.toFixed(6)}, ${lm.lon.toFixed(6)}`;
  if (buildingSelect.value !== lm.id) buildingSelect.value = lm.id;
  // Auto-collapse paragraph text on mobile so the card stays compact & non-intrusive
  const collapseByDefault = isCompactScreen();
  infoBody.classList.toggle('collapsed', collapseByDefault);
  toggleInfoDetailBtn.textContent = collapseByDefault ? '▸' : '▾';
  infoCard.classList.remove('hidden');
  lastCamSignature = '';
}

function focusLandmark(lm, enableRotate = false) {
  const t = lm.position;
  const off = lm.focusOffset || { x: 24, y: 18, z: 24 };
  flyTo({ x: t.x + off.x, y: off.y, z: t.z + off.z }, { x: t.x, y: 2.2, z: t.z });
  showInfoCard(lm);
  if (enableRotate) setAutoOrbit(true);
}

// Camera Presets derived directly from placed landmark positions
function lmPos(id, fallbackU, fallbackV) {
  const lm = landmarks.find((l) => l.id === id);
  return lm ? lm.position : uvToWorld(fallbackU, fallbackV);
}

const ballaPos = lmPos('balla-lompoa', 0.39, 0.53);
const festPos = lmPos('tu-galesong-fest', 0.42, 0.48);
const fieldPos = lmPos('lapangan-galesong', 0.57, 0.565);
const monPos = lmPos('monumen-hamzah-tuppu', 0.455, 0.65);
const schoolPos = lmPos('smpn-2-galsel', 0.495, 0.805);
const fcPos = lmPos('foodcourt', 0.485, 0.46);

const PRESETS = {
  overview: { pos: { x: 16, y: 215, z: 205 }, target: { x: 0, y: 0, z: 14 } },
  fest: {
    pos: { x: festPos.x + 34, y: 20, z: festPos.z + 24 },
    target: { x: festPos.x + 1, y: 2.2, z: festPos.z },
    poiId: 'tu-galesong-fest',
  },
  foodcourt: {
    pos: { x: fcPos.x - 19, y: 15, z: fcPos.z + 25 },
    target: { x: fcPos.x + 1, y: 1.5, z: fcPos.z - 2 },
    poiId: 'foodcourt',
  },
  balla: {
    pos: { x: ballaPos.x + 36, y: 22, z: ballaPos.z + 28 },
    target: { x: ballaPos.x + 5, y: 2, z: ballaPos.z + 1 },
    poiId: 'balla-lompoa',
  },
  field: {
    pos: { x: fieldPos.x - 45, y: 42, z: fieldPos.z + 56 },
    target: { x: fieldPos.x, y: 0, z: fieldPos.z },
    poiId: 'lapangan-galesong',
  },
  monument: {
    pos: { x: monPos.x - 16, y: 11, z: monPos.z + 17 },
    target: { x: monPos.x, y: 3, z: monPos.z },
    poiId: 'monumen-hamzah-tuppu',
  },
  school: {
    pos: { x: schoolPos.x - 28, y: 28, z: schoolPos.z + 36 },
    target: { x: schoolPos.x, y: 2, z: schoolPos.z },
    poiId: 'smpn-2-galsel',
  },
};

document.querySelectorAll('.preset-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.preset-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const p = PRESETS[btn.dataset.preset];
    if (!p) return;
    flyTo(p.pos, p.target);
    if (p.poiId) {
      const lm = landmarks.find((l) => l.id === p.poiId);
      if (lm) showInfoCard(lm);
    } else {
      clearSelection();
    }
  });
});

// Time of Day Lighting
const timeSlider = document.getElementById('time-slider');
const timeLabel = document.getElementById('time-label');
const toggleNightBtn = document.getElementById('toggle-night');
let isCurrentlyNight = false;

function updateTimeOfDay(hour) {
  const hh = Math.floor(hour);
  const mm = Math.round((hour - hh) * 60);
  timeLabel.textContent = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;

  // Sun travels from FRONT of Balla Lompoa (+X,+Z East) at sunrise (06:00)
  // to BEHIND Balla Lompoa (-X,-Z West) at sunset/sore (18:00)
  const dayProgress = Math.max(0, Math.min(1, (hour - 6) / 12));
  const sunElev = Math.sin(dayProgress * Math.PI);
  const sunHoriz = Math.cos(dayProgress * Math.PI);
  const isNight = hour >= 18.25 || hour <= 5.75;
  isCurrentlyNight = isNight;
  toggleNightBtn.classList.toggle('active', isNight);

  const sx = sunHoriz * 125;
  const sy = Math.max(10, sunElev * 120);
  const sz = sunHoriz * 51 + 14;
  sunLight.position.set(sx, sy, sz);

  sunOrb.visible = !isNight;
  sunOrb.position.set(sx * 2.4, Math.max(18, sunElev * 220), sz * 2.4);
  sunOrb.material.color.setHex(hour >= 16.5 || hour <= 7.25 ? 0xffb347 : 0xfff6d6);

  if (isNight) {
    scene.background.setHex(0x0b132b);
    scene.fog.color.setHex(0x0b132b);
    sunLight.intensity = 0.28;
    sunLight.color.setHex(0x8fa8d6);
    hemiLight.intensity = 0.34;
    mats.warmWindow.emissiveIntensity = 1.35;
    mats.lampBulb.emissiveIntensity = 1.8;
    for (const nl of nightLights) nl.intensity = nl.userData.nightIntensity || 2.5;
    for (const m of festoonBulbMats) m.emissiveIntensity = 1.65;
    for (const m of foodcourtGlowMats) m.emissiveIntensity = 1.1;
    for (const m of concertBeamMats) m.opacity = 0.24;
    for (const m of floodLampMats) m.emissiveIntensity = 2.2;
    for (const m of lampPoolMats) m.opacity = 0.26;
    for (const m of floodPoolMats) m.opacity = 0.16;
  } else if (hour >= 16.5 || hour <= 7.25) {
    // Golden hour
    scene.background.setHex(0xf4a261);
    scene.fog.color.setHex(0xe9b48a);
    sunLight.intensity = 1.9;
    sunLight.color.setHex(0xffb56b);
    hemiLight.intensity = 0.65;
    mats.warmWindow.emissiveIntensity = 0.45;
    mats.lampBulb.emissiveIntensity = 0.6;
    for (const nl of nightLights) nl.intensity = 0.8;
    for (const m of festoonBulbMats) m.emissiveIntensity = 0.85;
    for (const m of foodcourtGlowMats) m.emissiveIntensity = 0.65;
    for (const m of concertBeamMats) m.opacity = 0.1;
    for (const m of floodLampMats) m.emissiveIntensity = 0.9;
    for (const m of lampPoolMats) m.opacity = 0.1;
    for (const m of floodPoolMats) m.opacity = 0.06;
  } else {
    // Bright tropical midday
    scene.background.setHex(0x8ecae6);
    scene.fog.color.setHex(0x8ecae6);
    sunLight.intensity = 2.25;
    sunLight.color.setHex(0xfff6e5);
    hemiLight.intensity = 0.88;
    mats.warmWindow.emissiveIntensity = 0.06;
    mats.lampBulb.emissiveIntensity = 0.15;
    for (const nl of nightLights) nl.intensity = 0;
    for (const m of festoonBulbMats) m.emissiveIntensity = 0.25;
    for (const m of foodcourtGlowMats) m.emissiveIntensity = 0.3;
    for (const m of concertBeamMats) m.opacity = 0.02;
    for (const m of floodLampMats) m.emissiveIntensity = 0.25;
    for (const m of lampPoolMats) m.opacity = 0.0;
    for (const m of floodPoolMats) m.opacity = 0.0;
  }
  renderer.shadowMap.needsUpdate = true;
}

toggleNightBtn.addEventListener('click', () => {
  const nextVal = isCurrentlyNight ? 10.5 : 19.75;
  timeSlider.value = String(nextVal);
  updateTimeOfDay(nextVal);
});

timeSlider.addEventListener('input', (e) => updateTimeOfDay(parseFloat(e.target.value)));
updateTimeOfDay(parseFloat(timeSlider.value));

// Crowd, Labels, Auto-Orbit, Measure Distance Tools
let showCrowd = true;
const toggleCrowdBtn = document.getElementById('toggle-crowd');
toggleCrowdBtn.addEventListener('click', () => {
  showCrowd = !showCrowd;
  toggleCrowdBtn.classList.toggle('active', showCrowd);
  livingWorld.setVisible(showCrowd);
});

let showLabels = true;
const toggleLabelsBtn = document.getElementById('toggle-labels');
toggleLabelsBtn.addEventListener('click', () => {
  showLabels = !showLabels;
  toggleLabelsBtn.classList.toggle('active', showLabels);
  labelsLayer.style.display = showLabels ? 'block' : 'none';
  if (showLabels) lastCamSignature = '';
});

let autoOrbit = false;
let autoRotateDir = -1; // -1 = dari kiri, +1 = dari kanan
const toggleOrbitBtn = document.getElementById('toggle-orbit');

function setAutoOrbit(enabled) {
  autoOrbit = enabled;
  controls.autoRotate = autoOrbit;
  controls.autoRotateSpeed = 1.2 * autoRotateDir;
  toggleOrbitBtn.classList.toggle('active', autoOrbit);
  infoRotateBtn.classList.toggle('active', autoOrbit);
  infoRotateBtn.textContent = autoOrbit ? '⏸ Hentikan Putar 360°' : '⟳ Putar 360° Bangunan Ini';
}

function setAutoRotateDir(dir) {
  autoRotateDir = dir;
  document.querySelectorAll('.dir-btn[data-rot-dir]').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.rotDir) === dir);
  });
  controls.autoRotateSpeed = 1.2 * autoRotateDir;
}

document.querySelectorAll('.dir-btn[data-rot-dir]').forEach((btn) => {
  btn.addEventListener('click', () => {
    setAutoRotateDir(Number(btn.dataset.rotDir));
    if (!autoOrbit) setAutoOrbit(true);
  });
});

toggleOrbitBtn.addEventListener('click', () => {
  setAutoOrbit(!autoOrbit);
});

infoRotateBtn.addEventListener('click', () => {
  if (activeLandmark && !autoOrbit) {
    focusLandmark(activeLandmark, true);
  } else {
    setAutoOrbit(!autoOrbit);
  }
});

let measureMode = false;
let measurePoints = [];
const measureGroup = new THREE.Group();
scene.add(measureGroup);

const toggleMeasureBtn = document.getElementById('toggle-measure');
const measureBanner = document.getElementById('measure-banner');
const measureText = document.getElementById('measure-text');

function clearMeasure() {
  measurePoints = [];
  while (measureGroup.children.length > 0) {
    measureGroup.remove(measureGroup.children[0]);
  }
  measureText.textContent = 'Mode Ukur Jarak: Klik titik pertama pada peta 3D';
}

document.getElementById('clear-measure').addEventListener('click', clearMeasure);

toggleMeasureBtn.addEventListener('click', () => {
  measureMode = !measureMode;
  toggleMeasureBtn.classList.toggle('active', measureMode);
  measureBanner.classList.toggle('hidden', !measureMode);
  if (measureMode) clearMeasure();
});

// Raycasting for Cursor Coords, POI Click & Measure
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const hitPoint = new THREE.Vector3();

let pointerDownPos = { x: 0, y: 0 };

renderer.domElement.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointermove', (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
    const geo = worldToLatLon(hitPoint.x, hitPoint.z);
    cursorCoordsEl.textContent = `${geo.lat.toFixed(5)}, ${geo.lon.toFixed(5)}`;
  }
});

renderer.domElement.addEventListener('pointerup', (e) => {
  const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (moved > 5) return; // Ignore drag orbits

  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  if (measureMode) {
    if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
      if (measurePoints.length >= 2) clearMeasure();
      const pt = hitPoint.clone();
      pt.y = 0.4;
      measurePoints.push(pt);

      const pin = new THREE.Mesh(
        new THREE.SphereGeometry(0.6, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xfacc15 })
      );
      pin.position.copy(pt);
      measureGroup.add(pin);

      if (measurePoints.length === 1) {
        measureText.textContent = 'Klik titik kedua untuk menghitung jarak...';
      } else if (measurePoints.length === 2) {
        const lineGeo = new THREE.BufferGeometry().setFromPoints(measurePoints);
        const line = new THREE.Line(
          lineGeo,
          new THREE.LineBasicMaterial({ color: 0xfacc15, linewidth: 2 })
        );
        measureGroup.add(line);
        const dist = measurePoints[0].distanceTo(measurePoints[1]);
        measureText.textContent = `Jarak terukur: ${dist.toFixed(1)} meter`;
      }
    }
    return;
  }

  // POI click inspection — focuses building & isolates its tag; clicking empty ground restores all tags
  const hits = raycaster.intersectObjects(interactiveObjects, true);
  if (hits.length > 0) {
    const poiId = hits[0].object.userData.poiId;
    const lm = landmarks.find((l) => l.id === poiId);
    if (lm) {
      focusLandmark(lm, autoOrbit);
    }
  } else if (activeLandmark) {
    clearSelection();
  }
});

// Resize handler
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  lastCamSignature = '';
});

// On-Screen Camera Control Pad & Keyboard Navigation (Hold-to-Move)
const activeCamActions = new Set();
const camForward = new THREE.Vector3();
const camRight = new THREE.Vector3();
const camOffset = new THREE.Vector3();
const camSpherical = new THREE.Spherical();
const WORLD_UP = new THREE.Vector3(0, 1, 0);

function applyCameraStep(dt) {
  if (activeCamActions.size === 0) return;

  // Cancel active preset tween if user drives manually
  camTween = null;

  const dist = camera.position.distanceTo(controls.target);
  const panSpeed = Math.max(16, dist * 0.72) * dt;
  const rotSpeed = 1.25 * dt;
  const tiltSpeed = 0.85 * dt;

  camera.getWorldDirection(camForward);
  camForward.y = 0;
  if (camForward.lengthSq() < 1e-6) camForward.set(0, 0, -1);
  camForward.normalize();
  camRight.crossVectors(camForward, WORLD_UP).normalize();

  const panDelta = new THREE.Vector3();
  if (activeCamActions.has('pan-up')) panDelta.addScaledVector(camForward, panSpeed);
  if (activeCamActions.has('pan-down')) panDelta.addScaledVector(camForward, -panSpeed);
  if (activeCamActions.has('pan-left')) panDelta.addScaledVector(camRight, -panSpeed);
  if (activeCamActions.has('pan-right')) panDelta.addScaledVector(camRight, panSpeed);

  if (panDelta.lengthSq() > 0) {
    camera.position.add(panDelta);
    controls.target.add(panDelta);
  }

  camOffset.copy(camera.position).sub(controls.target);
  camSpherical.setFromVector3(camOffset);

  if (activeCamActions.has('rot-left')) camSpherical.theta -= rotSpeed;
  if (activeCamActions.has('rot-right')) camSpherical.theta += rotSpeed;
  if (activeCamActions.has('tilt-up')) camSpherical.phi = Math.max(0.12, camSpherical.phi - tiltSpeed);
  if (activeCamActions.has('tilt-down')) camSpherical.phi = Math.min(Math.PI / 2 - 0.05, camSpherical.phi + tiltSpeed);
  if (activeCamActions.has('zoom-in')) camSpherical.radius = Math.max(8, camSpherical.radius * (1 - 1.15 * dt));
  if (activeCamActions.has('zoom-out')) camSpherical.radius = Math.min(440, camSpherical.radius * (1 + 1.15 * dt));

  camOffset.setFromSpherical(camSpherical);
  camera.position.copy(controls.target).add(camOffset);
}

document.querySelectorAll('.cam-btn[data-cam]').forEach((btn) => {
  const action = btn.dataset.cam;
  const start = (e) => {
    e.preventDefault();
    activeCamActions.add(action);
    btn.classList.add('pressed');
    // Immediate responsive nudge on single click
    applyCameraStep(0.05);
  };
  const stop = () => {
    activeCamActions.delete(action);
    btn.classList.remove('pressed');
  };
  btn.addEventListener('pointerdown', start);
  btn.addEventListener('pointerup', stop);
  btn.addEventListener('pointerleave', stop);
  btn.addEventListener('pointercancel', stop);
});

window.addEventListener('pointerup', () => {
  activeCamActions.clear();
  document.querySelectorAll('.cam-btn.pressed').forEach((b) => b.classList.remove('pressed'));
});

document.getElementById('cam-reset-btn').addEventListener('click', () => {
  setAutoOrbit(false);
  document.querySelectorAll('.preset-btn').forEach((b) => b.classList.remove('active'));
  const ovBtn = document.querySelector('.preset-btn[data-preset="overview"]');
  if (ovBtn) ovBtn.classList.add('active');
  flyTo(PRESETS.overview.pos, PRESETS.overview.target);
  clearSelection();
});

const KEY_TO_CAM = {
  ArrowUp: 'pan-up',
  KeyW: 'pan-up',
  ArrowDown: 'pan-down',
  KeyS: 'pan-down',
  ArrowLeft: 'pan-left',
  KeyA: 'pan-left',
  ArrowRight: 'pan-right',
  KeyD: 'pan-right',
  KeyQ: 'rot-left',
  KeyE: 'rot-right',
  KeyR: 'tilt-up',
  KeyF: 'tilt-down',
  Equal: 'zoom-in',
  NumpadAdd: 'zoom-in',
  Minus: 'zoom-out',
  NumpadSubtract: 'zoom-out',
};

window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  const act = KEY_TO_CAM[e.code];
  if (act) {
    e.preventDefault();
    activeCamActions.add(act);
  }
});

window.addEventListener('keyup', (e) => {
  const act = KEY_TO_CAM[e.code];
  if (act) activeCamActions.delete(act);
});

// Render & Label Projection Loop (skips DOM layout work when camera is stationary)
const projVec = new THREE.Vector3();
let lastFrameTime = performance.now();
let lastCamSignature = '';
let lastSelectedId = '';

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
  lastFrameTime = now;

  applyCameraStep(dt);
  livingWorld.update(dt, now * 0.001);

  if (isCurrentlyNight && stageLights.length > 0) {
    const tSec = now * 0.0022;
    stageLights.forEach((sl, idx) => {
      const base = sl.userData.nightIntensity || 2.8;
      sl.intensity = base * (0.75 + 0.35 * Math.sin(tSec + idx * 2.1));
    });
  }

  if (camTween) {
    const t = Math.min(1, (now - camTween.startTime) / camTween.duration);
    const ease = 1 - Math.pow(1 - t, 3);
    camera.position.lerpVectors(camTween.startPos, camTween.endPos, ease);
    controls.target.lerpVectors(camTween.startTarget, camTween.endTarget, ease);
    if (t >= 1) camTween = null;
  }

  controls.update();
  renderer.render(scene, camera);

  if (showLabels) {
    const camSig = `${camera.position.x.toFixed(1)},${camera.position.y.toFixed(1)},${camera.position.z.toFixed(1)}|${controls.target.x.toFixed(1)},${controls.target.z.toFixed(1)}`;
    const curSelId = activeLandmark ? activeLandmark.id : '';
    if (camSig === lastCamSignature && curSelId === lastSelectedId) return;
    lastCamSignature = camSig;
    lastSelectedId = curSelId;

    const placedBoxes = [];
    for (const { el, lm } of labelMap.values()) {
      // When a location is highlighted/selected, hide all other location tags
      if (activeLandmark && lm.id !== activeLandmark.id) {
        if (el._vis !== 'none') {
          el.style.display = 'none';
          el._vis = 'none';
        }
        continue;
      }

      projVec.set(lm.position.x, lm.position.y + 6.5, lm.position.z);
      projVec.project(camera);
      if (projVec.z > 1 || projVec.z < -1) {
        if (el._vis !== 'none') {
          el.style.display = 'none';
          el._vis = 'none';
        }
        continue;
      }
      const sx = Math.round((projVec.x * 0.5 + 0.5) * window.innerWidth);
      const sy = Math.round((-projVec.y * 0.5 + 0.5) * window.innerHeight);
      if (sx < 45 || sx > window.innerWidth - 45 || sy < 72 || sy > window.innerHeight - 65) {
        if (el._vis !== 'none') {
          el.style.display = 'none';
          el._vis = 'none';
        }
        continue;
      }

      const estW = Math.min(210, lm.name.length * 7.2 + 28);
      const estH = 26;
      const box = { l: sx - estW / 2, r: sx + estW / 2, t: sy - estH, b: sy };
      const isSelected = activeLandmark && activeLandmark.id === lm.id;
      const overlaps =
        !isSelected &&
        placedBoxes.some((p) => !(box.r < p.l - 6 || box.l > p.r + 6 || box.b < p.t - 4 || box.t > p.b + 4));

      if (overlaps) {
        if (el._vis !== 'none') {
          el.style.display = 'none';
          el._vis = 'none';
        }
      } else {
        placedBoxes.push(box);
        if (el._vis !== 'inline-flex') {
          el.style.display = 'inline-flex';
          el._vis = 'inline-flex';
        }
        if (el._sx !== sx) {
          el.style.left = `${sx}px`;
          el._sx = sx;
        }
        if (el._sy !== sy) {
          el.style.top = `${sy}px`;
          el._sy = sy;
        }
      }
    }
  }
}

requestAnimationFrame(animate);
