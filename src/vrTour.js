import * as THREE from 'three';
import { VR_STATIONS } from './config.js';

export function createVRTour(renderer, container, callbacks = {}) {
  const vrScene = new THREE.Scene();
  vrScene.background = new THREE.Color(0x0d1b2a);
  const camera = new THREE.PerspectiveCamera(66, 1, 0.1, 200);
  const sphereGeometry = new THREE.SphereGeometry(50, 72, 48);
  sphereGeometry.scale(-1, 1, 1);
  const textureLoader = new THREE.TextureLoader();
  const textureCache = new Map();
  const maxAniso = Math.min(renderer.capabilities?.getMaxAnisotropy?.() || 8, 16);
  const panorama = new THREE.Mesh(sphereGeometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false, transparent: true, opacity: 1 }));
  vrScene.add(panorama);

  const vrCompareScene = new THREE.Scene();
  vrCompareScene.background = new THREE.Color(0x0d1b2a);
  const comparePanorama = new THREE.Mesh(sphereGeometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }));
  vrCompareScene.add(comparePanorama);

  const layer = document.createElement('div');
  layer.id = 'vr-hotspots-layer';
  Object.assign(layer.style, { position: 'absolute', inset: '0', pointerEvents: 'none', zIndex: '2', overflow: 'hidden' });
  if (getComputedStyle(container).position === 'static') container.style.position = 'relative';
  container.appendChild(layer);

  let active = false, station = null, yaw = 0, pitch = 0, fov = 66;
  let splitActive = false, splitRatio = 0.5, autoPan = false, gyro = false;
  let pointerDown = false, lastX = 0, lastY = 0, lastTime = performance.now();
  let dragPausedPan = false, transition = null, hotspotNodes = [];
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const textureFor = (url, isThumb = false) => {
    if (!url) return Promise.resolve(null);
    if (textureCache.has(url)) return textureCache.get(url);
    const promise = new Promise((resolve) => textureLoader.load(url, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      tex.generateMipmaps = !isThumb;
      tex.minFilter = isThumb ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.needsUpdate = true;
      textureCache.set(url, Promise.resolve(tex));
      resolve(tex);
    }, undefined, () => resolve(null)));
    textureCache.set(url, promise);
    return promise;
  };
  function setHotspots() {
    layer.replaceChildren(); hotspotNodes = [];
    if (!station) return;
    const add = (data, type) => {
      const wrap = document.createElement('div');
      wrap.className = type === 'nav' ? 'vr-nav-hotspot' : 'vr-info-hotspot';
      Object.assign(wrap.style, { position: 'absolute', display: 'flex', alignItems: 'center', gap: '8px', transform: 'translate(-50%,-50%)', opacity: '0', transition: 'opacity 180ms ease', pointerEvents: 'none', whiteSpace: 'nowrap' });
      const button = document.createElement('button');
      button.type = 'button'; button.setAttribute('aria-label', data.label || data.title || 'Open hotspot');
      button.textContent = type === 'nav' ? '›' : '⌖';
      Object.assign(button.style, { width: '42px', height: '42px', borderRadius: '50%', border: '1px solid rgba(255,255,255,.8)', color: '#fff', background: type === 'nav' ? 'rgba(16,185,210,.78)' : 'rgba(0,192,220,.85)', boxShadow: '0 0 18px rgba(0,220,255,.85)', fontSize: '28px', cursor: 'pointer', pointerEvents: 'auto', animation: 'vrPulse 1.8s infinite' });
      const label = document.createElement('span'); label.textContent = type === 'nav' ? data.label : data.title;
      Object.assign(label.style, { color: '#fff', background: 'rgba(5,22,31,.78)', border: '1px solid rgba(110,235,255,.5)', borderRadius: '999px', padding: '7px 12px', font: '600 12px/1.2 system-ui,sans-serif', boxShadow: '0 4px 18px #0018', pointerEvents: 'none' });
      wrap.append(button, label);
      button.addEventListener('click', () => type === 'nav' ? loadStation(data.targetId, true) : callbacks.onOpenPhoto?.(data));
      layer.appendChild(wrap); hotspotNodes.push({ wrap, data });
    };
    (station.navHotspots || []).forEach((h) => add(h, 'nav'));
    (station.infoHotspots || []).forEach((h) => add(h, 'info'));
  }
  async function loadStation(targetId, animate = false) {
    const next = VR_STATIONS.find((item) => item.id === targetId);
    if (!next) return false;
    const old = station;
    station = next;
    if (!old) { yaw = next.initialYaw || 0; pitch = next.initialPitch || 0; }
    const targetYaw = next.initialYaw || 0, targetPitch = next.initialPitch || 0;
    if (animate && old) {
      transition = { start: performance.now(), duration: 350, fromYaw: yaw, fromPitch: pitch, toYaw: targetYaw, toPitch: targetPitch, swapping: false };
      fov = 50;
    } else { yaw = targetYaw; pitch = targetPitch; fov = 66; }
    setHotspots(); callbacks.onStationChange?.(next);
    // Progressive preview from thumbnail while 4K panorama streams in
    if (next.thumbUrl) {
      textureFor(next.thumbUrl, true).then((thumbTex) => {
        if (station === next && thumbTex && !panorama.material.userData?.isFullResFor?.[next.id]) {
          panorama.material.map = thumbTex;
          panorama.material.needsUpdate = true;
          if (transition) transition.swapping = true;
        }
      });
    }
    const [tex, compareTex] = await Promise.all([textureFor(next.panoUrl), textureFor(next.comparePanoUrl)]);
    if (station !== next) return false;
    if (tex) {
      panorama.material.userData = { isFullResFor: { [next.id]: true } };
      panorama.material.map = tex;
      panorama.material.needsUpdate = true;
    }
    comparePanorama.material.map = compareTex || tex; comparePanorama.material.needsUpdate = true;
    if (transition) transition.swapping = true;
    (next.navHotspots || []).forEach((h) => { const neighbor = VR_STATIONS.find((s) => s.id === h.targetId); if (neighbor) textureFor(neighbor.panoUrl); });
    return true;
  }
  function onPointerDown(e) { if (!active) return; pointerDown = true; dragPausedPan = true; lastX = e.clientX; lastY = e.clientY; container.setPointerCapture?.(e.pointerId); }
  function onPointerMove(e) { if (!active || !pointerDown) return; const dx = e.clientX - lastX, dy = e.clientY - lastY; lastX = e.clientX; lastY = e.clientY; yaw -= dx * 0.004; pitch = clamp(pitch + dy * 0.004, -1.35, 1.35); callbacks.onYawChange?.(yaw); }
  function onPointerUp() { pointerDown = false; }
  function onWheel(e) { if (!active) return; e.preventDefault(); fov = clamp(fov + e.deltaY * 0.025, 36, 86); }
  function onDeviceOrientation(e) { if (!active || !gyro || e.alpha == null) return; yaw = THREE.MathUtils.degToRad(e.alpha); pitch = clamp(THREE.MathUtils.degToRad(e.beta || 0), -1.35, 1.35); }
  container.addEventListener('pointerdown', onPointerDown); window.addEventListener('pointermove', onPointerMove); window.addEventListener('pointerup', onPointerUp); container.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('deviceorientation', onDeviceOrientation);

  function setActive(value) { active = value === true; layer.style.display = active ? '' : 'none'; }
  function setSplitCompare(on, ratio = splitRatio) { splitActive = !!on && !!station?.comparePanoUrl; splitRatio = clamp(ratio, 0.1, 0.9); callbacks.onCompareStateChange?.(splitActive); }
  function setAutoPan(on) { autoPan = !!on; if (autoPan) dragPausedPan = false; }
  function setGyro(on) { gyro = !!on; }
  function resize(width, height) { const rect = container.getBoundingClientRect(); width ||= rect.width; height ||= rect.height; if (!width || !height) return; camera.aspect = width / height; camera.updateProjectionMatrix(); }
  function update(dtOrTime) {
    const now = performance.now();
    const dt = (typeof dtOrTime === 'number' && dtOrTime > 0 && dtOrTime < 1)
      ? dtOrTime
      : Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    if (!active) return;
    if (autoPan && !pointerDown && !dragPausedPan) yaw += 0.08 * dt;
    if (transition) {
      const p = clamp((now - transition.start) / transition.duration, 0, 1), eased = p * p * (3 - 2 * p);
      yaw = transition.fromYaw + (transition.toYaw - transition.fromYaw) * eased;
      pitch = transition.fromPitch + (transition.toPitch - transition.fromPitch) * eased;
      fov = transition.swapping ? 50 + 16 * eased : 50;
      panorama.material.opacity = transition.swapping ? eased : 1;
      if (p >= 1) { transition = null; fov = 66; panorama.material.opacity = 1; }
    }
    camera.rotation.order = 'YXZ'; camera.rotation.set(pitch, yaw, 0); camera.fov = fov; camera.updateProjectionMatrix();
    callbacks.onYawChange?.(yaw);
    const rect = container.getBoundingClientRect();
    for (const { wrap, data } of hotspotNodes) {
      const cp = Math.cos(data.pitch), point = new THREE.Vector3(Math.sin(data.yaw) * cp, Math.sin(data.pitch), -Math.cos(data.yaw) * cp).multiplyScalar(45);
      const dot = point.clone().normalize().dot(new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion));
      point.project(camera);
      const visible = point.z <= 1 && dot >= 0.05 && Math.abs(point.x) <= 1.1 && Math.abs(point.y) <= 1.1;
      wrap.style.left = `${(point.x * 0.5 + 0.5) * rect.width}px`;
      wrap.style.top = `${(-point.y * 0.5 + 0.5) * rect.height}px`;
      wrap.style.opacity = visible ? '1' : '0';
      wrap.style.visibility = visible ? 'visible' : 'hidden';
      const btn = wrap.firstElementChild;
      if (btn) btn.style.pointerEvents = visible ? 'auto' : 'none';
    }
  }
  function render() {
    if (!active) return;
    const rect = container.getBoundingClientRect(), x = 0, y = 0, w = rect.width, h = rect.height;
    if (!w || !h) return;
    renderer.setScissorTest(false); renderer.setViewport(x, y, w, h);
    if (splitActive && station?.comparePanoUrl) {
      const splitX = Math.round(w * splitRatio);
      renderer.setScissorTest(true);
      renderer.setScissor(x, y, splitX, h); renderer.render(vrScene, camera);
      renderer.setScissor(x + splitX, y, w - splitX, h); renderer.render(vrCompareScene, camera);
      renderer.setScissorTest(false);
    } else renderer.render(vrScene, camera);
  }
  const style = document.createElement('style'); style.textContent = '@keyframes vrPulse{0%,100%{transform:scale(1);filter:brightness(1)}50%{transform:scale(1.08);filter:brightness(1.35)}}'; document.head.appendChild(style);
  resize();
  return { setActive, loadStation, getCurrentStation: () => station, setSplitCompare, setAutoPan, setGyro, resize, update, render };
}
