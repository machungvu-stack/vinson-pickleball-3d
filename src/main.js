import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ZONES, CAMERA_PRESETS } from './config.js';
import { buildCourts } from './courts.js';
import { buildArchitecture } from './architecture.js';
import { buildEnvironment } from './environment.js';
import { buildLivingWorld } from './livingWorld.js';
import { createAtmosphere } from './atmosphere.js';
import { createUI } from './ui.js';

const container = document.getElementById('canvas-container');

// Renderer setup
const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || window.innerWidth < 768;
const maxPixelRatio = isMobile ? 1.5 : Math.min(window.devicePixelRatio || 1, 2);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(maxPixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
container.appendChild(renderer.domElement);

// Scene & Camera
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.4, 420);
const initialPreset = CAMERA_PRESETS[0];
camera.position.set(...initialPreset.pos);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(...initialPreset.target);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 8;
controls.maxDistance = 145;
controls.maxPolarAngle = Math.PI * 0.485;
controls.minPolarAngle = 0.12;
controls.panSpeed = 0.85;
controls.update();

// Interactive registry for raycasting
const interactiveRoots = [];
const meshToZone = new Map();

function registerInteractive(object3d, zoneId) {
  if (!object3d || !ZONES[zoneId]) return;
  interactiveRoots.push(object3d);
  object3d.traverse((child) => {
    if (child.isMesh) {
      meshToZone.set(child, zoneId);
    }
  });
}

// Camera fly-to tween state
const camAnim = {
  active: false,
  elapsed: 0,
  duration: 1.15,
  startPos: new THREE.Vector3(),
  endPos: new THREE.Vector3(),
  startTarget: new THREE.Vector3(),
  endTarget: new THREE.Vector3(),
};

function flyTo(posArr, targetArr, duration = 1.15) {
  camAnim.active = true;
  camAnim.elapsed = 0;
  camAnim.duration = duration;
  camAnim.startPos.copy(camera.position);
  camAnim.startTarget.copy(controls.target);
  camAnim.endPos.set(posArr[0], posArr[1], posArr[2]);
  camAnim.endTarget.set(targetArr[0], targetArr[1], targetArr[2]);
}

let autoTourEnabled = false;
let currentWeatherMode = 'day';
let currentCanopyRatio = 0.5;
let courtsApi = null;
let archApi = null;
let envApi = null;
let livingApi = null;
let atmosphereApi = null;

// UI setup first so loading screen updates smoothly
const ui = createUI({
  onSelectPreset(presetId) {
    const preset = CAMERA_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    autoTourEnabled = false;
    ui.setAutoTour(false);
    flyTo(preset.pos, preset.target);
    ui.updatePresetLabel(preset.label, preset.id);
    if (presetId === 'nightStreet' && currentWeatherMode !== 'night') {
      currentWeatherMode = 'night';
      atmosphereApi?.setMode('night');
      ui.updateWeather('night');
    }
  },
  onWeatherChange(mode) {
    currentWeatherMode = mode;
    atmosphereApi?.setMode(mode);
    ui.updateWeather(mode);
  },
  onCanopyChange(ratio) {
    currentCanopyRatio = ratio;
    courtsApi?.setCanopyRatio(ratio);
    ui.updateCanopy(ratio);
  },
  onAudioToggle(on) {
    atmosphereApi?.setAudioEnabled(on);
  },
  onMusicToggle(on) {
    atmosphereApi?.setMusicEnabled(on);
  },
  onVolumeChange(v) {
    atmosphereApi?.setVolume(v);
  },
  onAutoTourToggle(on) {
    autoTourEnabled = on;
    if (on) camAnim.active = false;
  },
  onFocusZone(zoneId) {
    const z = ZONES[zoneId];
    if (z?.focusCam) {
      autoTourEnabled = false;
      ui.setAutoTour(false);
      flyTo(z.focusCam.pos, z.focusCam.target);
    }
  },
});

// Build scene progressively
ui.setLoadingProgress(18, 'Đang dựng 10 sân Pickleball & giàn mái bạt xếp...');
courtsApi = buildCourts(scene, registerInteractive);

ui.setLoadingProgress(44, 'Đang dựng Clubhouse 2 tầng, Café Vòm & Office Restaurant...');
archApi = buildArchitecture(scene, registerInteractive);

ui.setLoadingProgress(66, 'Đang hoàn thiện vỉa hè, hàng cọ hoàng gia & phố xung quanh...');
envApi = buildEnvironment(scene);

ui.setLoadingProgress(82, 'Đang đưa vận động viên, khách tham quan & xe cộ vào sân...');
livingApi = buildLivingWorld(scene);

ui.setLoadingProgress(94, 'Đang cân chỉnh ánh sáng động, thời tiết & âm thanh...');
atmosphereApi = createAtmosphere(scene, renderer, {
  onNightIntensity(v) {
    courtsApi?.setNightIntensity(v);
    archApi?.setNightIntensity(v);
    envApi?.setNightIntensity(v);
    livingApi?.setNightIntensity(v);
  },
  onRainFactor() {},
});

atmosphereApi.setMode('day');
courtsApi.setCanopyRatio(currentCanopyRatio);
ui.updateWeather('day');
ui.updateCanopy(currentCanopyRatio);
ui.updatePresetLabel(initialPreset.label, initialPreset.id);

// Refresh interactive mesh map after all builds complete
interactiveRoots.forEach((rootObj) => {
  const firstZone = (() => {
    let found = null;
    rootObj.traverse((c) => {
      if (!found && meshToZone.has(c)) found = meshToZone.get(c);
    });
    return found;
  })();
  if (firstZone) {
    rootObj.traverse((c) => {
      if (c.isMesh && !meshToZone.has(c)) meshToZone.set(c, firstZone);
    });
  }
});

ui.setLoadingProgress(100, 'Hoàn tất! Chào mừng đến với Vinson Sports Club.');
setTimeout(() => ui.hideLoading(), 360);

// Raycasting (distinguish click vs orbit drag)
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downX = 0;
let downY = 0;

renderer.domElement.addEventListener('pointerdown', (e) => {
  downX = e.clientX;
  downY = e.clientY;
  if (camAnim.active) camAnim.active = false;
});

renderer.domElement.addEventListener('pointermove', (e) => {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactiveRoots, true);
  renderer.domElement.style.cursor = hits.length > 0 && meshToZone.has(hits[0].object) ? 'pointer' : 'grab';
});

renderer.domElement.addEventListener('pointerup', (e) => {
  const dx = e.clientX - downX;
  const dy = e.clientY - downY;
  if (Math.hypot(dx, dy) > 6) return;

  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactiveRoots, true);
  for (const hit of hits) {
    const zoneId = meshToZone.get(hit.object);
    if (zoneId && ZONES[zoneId]) {
      ui.openDetail(ZONES[zoneId]);
      return;
    }
  }
});

// Keyboard shortcuts
let zenState = false;
window.addEventListener('keydown', (e) => {
  if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
  const num = Number(e.key);
  if (num >= 1 && num <= CAMERA_PRESETS.length) {
    const preset = CAMERA_PRESETS[num - 1];
    autoTourEnabled = false;
    ui.setAutoTour(false);
    flyTo(preset.pos, preset.target);
    ui.updatePresetLabel(preset.label, preset.id);
    if (preset.id === 'nightStreet' && currentWeatherMode !== 'night') {
      currentWeatherMode = 'night';
      atmosphereApi?.setMode('night');
      ui.updateWeather('night');
    }
  } else if (e.key === 'r' || e.key === 'R') {
    const next = currentCanopyRatio < 0.25 ? 0.5 : currentCanopyRatio < 0.85 ? 1.0 : 0.0;
    currentCanopyRatio = next;
    courtsApi.setCanopyRatio(next);
    ui.updateCanopy(next);
  } else if (e.key === 'n' || e.key === 'N') {
    const order = ['day', 'sunset', 'night', 'rain'];
    const nextMode = order[(order.indexOf(currentWeatherMode) + 1) % order.length];
    currentWeatherMode = nextMode;
    atmosphereApi.setMode(nextMode);
    ui.updateWeather(nextMode);
  } else if (e.key === 'h' || e.key === 'H') {
    zenState = !zenState;
    ui.setZen(zenState);
  } else if (e.code === 'Space') {
    e.preventDefault();
    autoTourEnabled = !autoTourEnabled;
    ui.setAutoTour(autoTourEnabled);
  }
});

// Resize handler
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Adaptive Quality + FPS meter
let fpsFrames = 0;
let fpsAccum = 0;
let qualityTier = isMobile ? 1 : 2; // 2=high, 1=balanced, 0=perf
let lowFpsStreak = 0;

function applyQuality(tier) {
  qualityTier = tier;
  if (tier === 2) {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
  } else if (tier === 1) {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
    renderer.shadowMap.enabled = true;
  } else {
    renderer.setPixelRatio(1);
    renderer.shadowMap.enabled = false;
  }
}

// Main animation loop
const clock = new THREE.Clock();
let elapsedTotal = 0;
const _dirVec = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  elapsedTotal += dt;

  // Camera fly-to easing (cubic in-out)
  if (camAnim.active) {
    camAnim.elapsed += dt;
    const t = Math.min(camAnim.elapsed / camAnim.duration, 1);
    const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, ease);
    controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, ease);
    if (t >= 1) camAnim.active = false;
  } else if (autoTourEnabled) {
    const angle = elapsedTotal * 0.14;
    const radius = 58;
    camera.position.x = Math.cos(angle) * radius;
    camera.position.z = Math.sin(angle) * radius;
    camera.position.y = 26 + Math.sin(elapsedTotal * 0.25) * 6;
    controls.target.set(0, 1.5, 0);
  }

  controls.update();

  // Update dynamic subsystems
  envApi?.update(elapsedTotal);
  livingApi?.update(dt, elapsedTotal, currentWeatherMode);
  atmosphereApi?.update(dt, elapsedTotal);

  // Sync compass azimuth
  camera.getWorldDirection(_dirVec);
  const az = Math.atan2(_dirVec.x, -_dirVec.z);
  ui.updateCompass(az);

  renderer.render(scene, camera);

  // FPS & Adaptive Quality check
  fpsFrames += 1;
  fpsAccum += dt;
  if (fpsAccum >= 0.75) {
    const fps = Math.round(fpsFrames / fpsAccum);
    ui.updateFPS(fps);
    if (fps < 28 && qualityTier > 0) {
      lowFpsStreak += 1;
      if (lowFpsStreak >= 3) {
        applyQuality(qualityTier - 1);
        lowFpsStreak = 0;
      }
    } else {
      lowFpsStreak = 0;
    }
    fpsFrames = 0;
    fpsAccum = 0;
  }
}

animate();
