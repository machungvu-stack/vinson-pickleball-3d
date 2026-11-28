import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ZONES, CAMERA_PRESETS, VR_STATIONS } from './config.js';
import { buildCourts } from './courts.js';
import { buildArchitecture } from './architecture.js';
import { buildEnvironment } from './environment.js';
import { buildLivingWorld } from './livingWorld.js';
import { createAtmosphere } from './atmosphere.js';
import { createVRTour } from './vrTour.js';
import { createUI } from './ui.js';

const ZONE_TO_STATION = {
  vip_arena: 'pano-vip-arena',
  middle_courts: 'pano-middle-courts',
  lower_courts: 'pano-courts-night',
  clubhouse: 'pano-vip-arena',
  cafe_frontage: 'pano-entrance',
  restaurant_zone: 'pano-restaurant',
  restroom_block: 'pano-restroom',
};

const container = document.getElementById('canvas-container');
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

// 3D Dollhouse Scene & Camera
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
controls.enabled = false; // Default landing mode is VR 360°
controls.update();

// Interactive registry for 3D raycasting
const interactiveRoots = [];
const meshToZone = new Map();

function registerInteractive(object3d, zoneId) {
  if (!object3d || !ZONES[zoneId]) return;
  interactiveRoots.push(object3d);
  object3d.traverse((child) => {
    if (child.isMesh) meshToZone.set(child, zoneId);
  });
}

// Camera fly-to state
const camAnim = {
  active: false,
  elapsed: 0,
  duration: 1.15,
  startPos: new THREE.Vector3(),
  endPos: new THREE.Vector3(),
  startTarget: new THREE.Vector3(),
  endTarget: new THREE.Vector3(),
  onDone: null,
};

function flyTo(posArr, targetArr, duration = 1.15, onDone = null) {
  camAnim.active = true;
  camAnim.elapsed = 0;
  camAnim.duration = duration;
  camAnim.startPos.copy(camera.position);
  camAnim.startTarget.copy(controls.target);
  camAnim.endPos.set(posArr[0], posArr[1], posArr[2]);
  camAnim.endTarget.set(targetArr[0], targetArr[1], targetArr[2]);
  camAnim.onDone = onDone;
}

let appMode = 'vr'; // 'vr' | '3d'
let autoTourEnabled = false;
let currentWeatherMode = 'day';
let currentCanopyRatio = 0.65;
let vrSplitActive = false;
let vrSplitRatio = 0.5;
let courtsApi = null;
let archApi = null;
let envApi = null;
let livingApi = null;
let atmosphereApi = null;
let vrTour = null;

function switchAppMode(nextMode, focusZoneId = null) {
  if (nextMode !== 'vr' && nextMode !== '3d') return;
  appMode = nextMode;
  ui.setAppMode(nextMode);
  if (nextMode === 'vr') {
    controls.enabled = false;
    autoTourEnabled = false;
    ui.setAutoTour(false);
    ui.closeDetail();
    vrTour?.setActive(true);
    const cur = vrTour?.getCurrentStation();
    if (cur) {
      ui.updateStation(cur);
      ui.updateSplitUI(vrSplitActive && !!cur.comparePanoUrl, !!cur.comparePanoUrl, cur.compareLabel);
    }
  } else {
    vrTour?.setActive(false);
    controls.enabled = true;
    const zId = focusZoneId || vrTour?.getCurrentStation()?.zoneId;
    if (zId && ZONES[zId]?.focusCam) {
      flyTo(ZONES[zId].focusCam.pos, ZONES[zId].focusCam.target, 1.0);
    }
  }
}

function diveToStation(stationId) {
  const station = VR_STATIONS.find((s) => s.id === stationId) || VR_STATIONS[0];
  ui.closeDetail();
  if (appMode === '3d') {
    const wp = station.worldPos;
    flyTo([wp[0] + 3.5, 4.2, wp[2] + 6.5], [wp[0], 1.65, wp[2]], 0.65, () => {
      switchAppMode('vr');
      vrTour.loadStation(station.id, false);
    });
  } else {
    vrTour.loadStation(station.id, true);
  }
}

const ui = createUI({
  onAppModeChange(mode) {
    switchAppMode(mode);
  },
  onSelectStation(stationId) {
    if (appMode !== 'vr') {
      diveToStation(stationId);
    } else {
      vrSplitActive = false;
      vrTour?.setSplitCompare(false, vrSplitRatio);
      vrTour?.loadStation(stationId, true);
    }
  },
  onVRAutoPan(on) {
    vrTour?.setAutoPan(on);
  },
  onToggleSplit() {
    const cur = vrTour?.getCurrentStation();
    if (!cur?.comparePanoUrl) return;
    vrSplitActive = !vrSplitActive;
    vrTour?.setSplitCompare(vrSplitActive, vrSplitRatio);
    ui.updateSplitUI(vrSplitActive, true, cur.compareLabel);
  },
  onSplitRatio(ratio) {
    vrSplitRatio = ratio;
    if (vrSplitActive) vrTour?.setSplitCompare(true, vrSplitRatio);
  },
  onStylePreset(preset) {
    courtsApi?.setStylePreset(preset);
    if (preset === 'reality') {
      currentCanopyRatio = 0.65;
      ui.updateCanopy(0.5);
    } else {
      currentCanopyRatio = 0.25;
      ui.updateCanopy(0);
    }
  },
  onDiveStation(stationId) {
    diveToStation(stationId || 'pano-courts-night');
  },
  onSelectPreset(presetId) {
    const preset = CAMERA_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    if (appMode !== '3d') switchAppMode('3d');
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

// Build VR 720° Tour Engine
ui.setLoadingProgress(15, 'Đang khởi tạo VR 720° Panorama Engine...');
vrTour = createVRTour(renderer, container, {
  onStationChange(station) {
    ui.updateStation(station);
    vrSplitActive = false;
    ui.updateSplitUI(false, !!station.comparePanoUrl, station.compareLabel);
    ui.updateMinimap(station.id, station.initialYaw || 0, station.worldPos);
  },
  onYawChange(yawRad) {
    const cur = vrTour?.getCurrentStation();
    if (cur) {
      ui.updateMinimap(cur.id, yawRad, cur.worldPos);
      ui.updateCompass(yawRad);
    }
  },
  onOpenPhoto(infoHotspot) {
    ui.openPhotoModal(infoHotspot);
  },
  onCompareStateChange(active) {
    const cur = vrTour?.getCurrentStation();
    ui.updateSplitUI(active, !!cur?.comparePanoUrl, cur?.compareLabel);
  },
});

// Build 3D Dollhouse Subsystems
ui.setLoadingProgress(32, 'Đang dựng 10 sân Pickleball, vật liệu thật & ghim 360°...');
courtsApi = buildCourts(scene, registerInteractive);

ui.setLoadingProgress(54, 'Đang dựng Clubhouse 2 tầng, Café Vòm & Office Restaurant...');
archApi = buildArchitecture(scene, registerInteractive);

ui.setLoadingProgress(72, 'Đang hoàn thiện vỉa hè, hàng cọ hoàng gia & phố xung quanh...');
envApi = buildEnvironment(scene);

ui.setLoadingProgress(86, 'Đang đưa vận động viên, khách tham quan & xe cộ vào sân...');
livingApi = buildLivingWorld(scene);

ui.setLoadingProgress(95, 'Đang cân chỉnh ánh sáng PMREM, thời tiết & âm thanh...');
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
courtsApi.setStylePreset('reality');
ui.updateWeather('day');
ui.updateCanopy(0.5);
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

// Activate VR landing station (Courts 1–5 Night Reality, with Ngày/Đêm Split Ready)
switchAppMode('vr');
vrTour.loadStation('pano-courts-night', false).then(() => {
  ui.setLoadingProgress(100, 'Sẵn sàng! Kéo để xoay 360° hoặc bấm 3D Dollhouse.');
  setTimeout(() => ui.hideLoading(), 280);
});

// 3D Raycasting (checks 360° VR pins first, then zones)
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const vrPins = courtsApi?.vrPins || [];
let downX = 0;
let downY = 0;

renderer.domElement.addEventListener('pointerdown', (e) => {
  downX = e.clientX;
  downY = e.clientY;
  if (appMode === '3d' && camAnim.active) camAnim.active = false;
});

renderer.domElement.addEventListener('pointermove', (e) => {
  if (appMode !== '3d') {
    renderer.domElement.style.cursor = 'grab';
    return;
  }
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const pinHits = vrPins.length ? raycaster.intersectObjects(vrPins, true) : [];
  if (pinHits.length > 0) {
    renderer.domElement.style.cursor = 'pointer';
    return;
  }
  const hits = raycaster.intersectObjects(interactiveRoots, true);
  renderer.domElement.style.cursor = hits.length > 0 && meshToZone.has(hits[0].object) ? 'pointer' : 'grab';
});

renderer.domElement.addEventListener('pointerup', (e) => {
  if (appMode !== '3d') return;
  if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;

  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  // Priority 1: 360° VR dive-in pins
  const pinHits = vrPins.length ? raycaster.intersectObjects(vrPins, true) : [];
  if (pinHits.length > 0) {
    const sid = pinHits[0].object.userData?.vrStationId;
    if (sid) {
      diveToStation(sid);
      return;
    }
  }

  // Priority 2: Building / court zone info card
  const hits = raycaster.intersectObjects(interactiveRoots, true);
  for (const hit of hits) {
    const zoneId = meshToZone.get(hit.object);
    if (zoneId && ZONES[zoneId]) {
      ui.openDetail({ ...ZONES[zoneId], vrStation: ZONE_TO_STATION[zoneId] || 'pano-courts-night' });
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
    if (appMode !== '3d') switchAppMode('3d');
    autoTourEnabled = false;
    ui.setAutoTour(false);
    flyTo(preset.pos, preset.target);
    ui.updatePresetLabel(preset.label, preset.id);
    if (preset.id === 'nightStreet' && currentWeatherMode !== 'night') {
      currentWeatherMode = 'night';
      atmosphereApi?.setMode('night');
      ui.updateWeather('night');
    }
  } else if (e.key === 'v' || e.key === 'V') {
    switchAppMode(appMode === 'vr' ? '3d' : 'vr');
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
  } else if (e.code === 'Space' && appMode === '3d') {
    e.preventDefault();
    autoTourEnabled = !autoTourEnabled;
    ui.setAutoTour(autoTourEnabled);
  }
});

// Resize handler
window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  vrTour?.resize(w, h);
  renderer.setSize(w, h);
});

// Adaptive Quality + FPS meter
let fpsFrames = 0;
let fpsAccum = 0;
let qualityTier = isMobile ? 1 : 2;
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

  if (appMode === 'vr') {
    vrTour.update(dt);
    vrTour.render();
  } else {
    if (camAnim.active) {
      camAnim.elapsed += dt;
      const t = Math.min(camAnim.elapsed / camAnim.duration, 1);
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, ease);
      controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, ease);
      if (t >= 1) {
        camAnim.active = false;
        const done = camAnim.onDone;
        camAnim.onDone = null;
        if (done) done();
      }
    } else if (autoTourEnabled) {
      const angle = elapsedTotal * 0.14;
      const radius = 58;
      camera.position.x = Math.cos(angle) * radius;
      camera.position.z = Math.sin(angle) * radius;
      camera.position.y = 26 + Math.sin(elapsedTotal * 0.25) * 6;
      controls.target.set(0, 1.5, 0);
    }

    controls.update();

    // Billboard 360° VR pins gently toward camera
    for (let i = 0; i < vrPins.length; i++) {
      const pin = vrPins[i];
      const badge = pin.children[2];
      if (badge) {
        badge.position.y = 0.13 + Math.sin(elapsedTotal * 2.4 + i) * 0.09;
        badge.lookAt(camera.position);
      }
    }

    envApi?.update(elapsedTotal);
    livingApi?.update(dt, elapsedTotal, currentWeatherMode);
    atmosphereApi?.update(dt, elapsedTotal);

    camera.getWorldDirection(_dirVec);
    const az = Math.atan2(_dirVec.x, -_dirVec.z);
    ui.updateCompass(az);

    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, window.innerWidth, window.innerHeight);
    renderer.render(scene, camera);
  }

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
