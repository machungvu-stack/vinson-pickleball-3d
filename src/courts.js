import * as THREE from 'three';
import { SITE, COLORS, COURTS, VR_STATIONS, loadRealTexture, createVinsonLogoTexture, createCourtStencilTexture, createNumberSignTexture, createFoliageWallTexture, createCorrugatedTexture } from './config.js';

export function buildCourts(scene, registerInteractive) {
  const root = new THREE.Group();
  root.name = 'courts';
  scene.add(root);
  const mats = {};
  const mat = (name, color, extra = {}) => mats[name] ||= new THREE.MeshStandardMaterial({ color, roughness: 0.78, ...extra });
  const box = (parent, x, y, z, w, h, d, material, name) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y + h / 2, z);
    if (name) mesh.name = name;
    parent.add(mesh);
    return mesh;
  };
  const plane = (parent, x, y, z, w, d, material, name) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, z);
    if (name) mesh.name = name;
    parent.add(mesh);
    return mesh;
  };
  const textured = (texture, options = {}) => new THREE.MeshStandardMaterial({ map: texture, roughness: 0.86, ...options });
  const slabY = SITE.elevations.slab;
  const surfaceY = SITE.elevations.courtSurface;
  const lineY = SITE.elevations.line;
  const lineMat = mat('court-line', COLORS.courtLineWhite, { roughness: 0.55 });
  const courtSurfaceMaterials = ['lower', 'middle'].map(row => mat(`surface-${row}`, COLORS.courtBlue, { roughness: 0.44, metalness: 0.06 }));
  const kitchenSurfaceMat = mat('kitchen-grey', COLORS.courtKitchenGrey, { roughness: 0.52, metalness: 0.02 });
  const steel = mat('steel', COLORS.trussSteel, { metalness: 0.72, roughness: 0.38 });
  const darkSteel = mat('dark-steel', COLORS.trussDark, { metalness: 0.62, roughness: 0.42 });

  // Slab below all playing areas.
  const zones = [SITE.bounds.vip, SITE.bounds.middle, SITE.bounds.lower];
  for (const b of zones) {
    box(root, (b.minX + b.maxX) / 2, 0, (b.minZ + b.maxZ) / 2,
      b.maxX - b.minX, slabY, b.maxZ - b.minZ, mat('slab', 0xb8bec6, { roughness: 0.95 }), 'concrete-slab');
  }

  // Court rectangles, exact playing dimensions, kitchen, service lines and stencil.
  const stencilTex = createCourtStencilTexture('VINSON');
  const stencilMat = textured(stencilTex, { transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1 });
  for (const c of COURTS) {
    const ns = c.orientation === 'NS';
    const length = SITE.courtLength, width = SITE.courtWidth;
    const playW = ns ? width : length, playD = ns ? length : width;
    const surface = c.isVIP ? COLORS.vipCourtBlue : COLORS.courtBlue;
    const surround = c.isVIP ? COLORS.vipSurroundIce : COLORS.courtBlue;
    // A modest apron surrounds each exact regulation playing rectangle.
    plane(root, c.x, surfaceY, c.z, playW + 1.0, playD + 1.0, mat(`surround-${c.row}`, surround), `${c.id}-surround`);
    plane(root, c.x, surfaceY + 0.001, c.z, playW, playD, c.isVIP ? mat(`surface-${c.row}`, surface, { roughness: 0.44, metalness: 0.06 }) : courtSurfaceMaterials[c.row === 'lower' ? 0 : 1], `${c.id}-surface`);
    const kitchenDepth = SITE.kitchenDepth;
    if (ns) {
      for (const sign of [-1, 1]) plane(root, c.x, surfaceY + 0.002, c.z + sign * (playD / 2 - kitchenDepth / 2), width, kitchenDepth,
        c.isVIP ? mat('vip-kitchen', COLORS.vipSurroundIce) : kitchenSurfaceMat, `${c.id}-kitchen`);
    } else {
      for (const sign of [-1, 1]) plane(root, c.x + sign * (playW / 2 - kitchenDepth / 2), surfaceY + 0.002, c.z, kitchenDepth, width,
        mat('vip-kitchen', COLORS.vipSurroundIce), `${c.id}-kitchen`);
    }
    const halfW = playW / 2, halfD = playD / 2, t = 0.05;
    const line = (x, z, w, d, suffix) => plane(root, x, lineY, z, w, d, lineMat, `${c.id}-${suffix}`);
    line(c.x, c.z - halfD, playW, t, 'baseline-n'); line(c.x, c.z + halfD, playW, t, 'baseline-s');
    line(c.x - halfW, c.z, t, playD, 'sideline-w'); line(c.x + halfW, c.z, t, playD, 'sideline-e');
    if (ns) {
      line(c.x, c.z - halfD + kitchenDepth, playW, t, 'kitchen-n');
      line(c.x, c.z + halfD - kitchenDepth, playW, t, 'kitchen-s');
      const serviceSpan = halfD - kitchenDepth / 2;
      line(c.x, c.z - serviceSpan, t, halfD - kitchenDepth, 'center-n');
      line(c.x, c.z + serviceSpan, t, halfD - kitchenDepth, 'center-s');
    } else {
      line(c.x - halfW + kitchenDepth, c.z, t, playD, 'kitchen-w');
      line(c.x + halfW - kitchenDepth, c.z, t, playD, 'kitchen-e');
      const serviceSpan = halfW - kitchenDepth / 2;
      line(c.x - serviceSpan, c.z, halfW - kitchenDepth, t, 'center-w');
      line(c.x + serviceSpan, c.z, halfW - kitchenDepth, t, 'center-e');
    }
    // Net at regulation center, oriented across court width.
    const netAcross = ns ? width : width;
    const nx = c.x, nz = c.z;
    box(root, nx, surfaceY, nz, ns ? netAcross : 0.055, 0.92, ns ? 0.055 : netAcross,
      mat('net-mesh', 0x171a1f, { transparent: true, opacity: 0.78, wireframe: true, side: THREE.DoubleSide }), `${c.id}-net`);
    box(root, nx, surfaceY + 0.88, nz, ns ? netAcross + 0.10 : 0.10, 0.075, ns ? 0.10 : netAcross + 0.10,
      mat('net-band', 0xf7f8fa), `${c.id}-net-band`);
    for (const sign of [-1, 1]) {
      const px = ns ? c.x + sign * (width / 2 + 0.035) : c.x + sign * (length / 2 + 0.035);
      const pz = ns ? c.z : c.z + sign * (width / 2 + 0.035);
      box(root, px, surfaceY, pz, 0.06, 1.0, 0.06, darkSteel, `${c.id}-net-post`);
    }
    // VINSON stencil just inside both baselines (courts 1-8).
    if (!c.isVIP) {
      const stencilW = Math.min(2.3, playW * 0.42), stencilD = 0.58;
      for (const s of [-1, 1]) {
        const sm = new THREE.Mesh(new THREE.PlaneGeometry(stencilW, stencilD), stencilMat);
        sm.rotation.x = -Math.PI / 2;
        if (s < 0) sm.rotation.z = Math.PI;
        sm.position.set(c.x, SITE.elevations.stencil, c.z + s * (halfD - 0.55));
        root.add(sm);
      }
    }
  }

  // Interactive zone handles.
  for (const [zoneId, b] of [['vip_arena', SITE.bounds.vip], ['middle_courts', SITE.bounds.middle], ['lower_courts', SITE.bounds.lower]]) {
    const group = new THREE.Group();
    group.name = zoneId;
    box(group, (b.minX + b.maxX) / 2, slabY, (b.minZ + b.maxZ) / 2, b.maxX - b.minX, 0.015, b.maxZ - b.minZ,
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), `${zoneId}-hit-target`);
    root.add(group);
    if (typeof registerInteractive === 'function') registerInteractive(group, zoneId);
  }

  // VIP arena perimeter and dividing wall.
  const vip = SITE.bounds.vip;
  for (const [x, z, w, d] of [
    [(vip.minX + vip.maxX) / 2, vip.minZ, vip.maxX - vip.minX, 0.16],
    [(vip.minX + vip.maxX) / 2, vip.maxZ, vip.maxX - vip.minX, 0.16],
    [vip.minX, (vip.minZ + vip.maxZ) / 2, 0.16, vip.maxZ - vip.minZ],
    [vip.maxX, (vip.minZ + vip.maxZ) / 2, 0.16, vip.maxZ - vip.minZ],
  ]) box(root, x, slabY, z, w, vip.wallH, d, mat('vip-wall', COLORS.vipWallBlue), 'vip-perimeter-wall');
  box(root, 8.5, slabY, -26.5, 0.14, 1.0, 13.9, mat('vip-divider', COLORS.vipWallBlue), 'vip-divider-wall');
  // Fascia faces on all four edges, logo texture on inside and outside surfaces.
  const logoTex = createVinsonLogoTexture({ bg: '#0d63a5', fg: '#ffffff', accent: '#69cfff', width: 1024, height: 256 });
  const fasciaMat = textured(logoTex, { roughness: 0.7, side: THREE.DoubleSide });
  const fasciaY = (vip.fasciaBottom + vip.fasciaTop) / 2;
  box(root, (vip.minX + vip.maxX) / 2, vip.fasciaBottom, vip.minZ, vip.maxX - vip.minX, vip.fasciaTop - vip.fasciaBottom, 0.24, mat('vip-fascia-blue', COLORS.vipWallBlue), 'vip-fascia-north');
  box(root, (vip.minX + vip.maxX) / 2, vip.fasciaBottom, vip.maxZ, vip.maxX - vip.minX, vip.fasciaTop - vip.fasciaBottom, 0.24, mat('vip-fascia-blue', COLORS.vipWallBlue), 'vip-fascia-south');
  box(root, vip.minX, vip.fasciaBottom, (vip.minZ + vip.maxZ) / 2, 0.24, vip.fasciaTop - vip.fasciaBottom, vip.maxZ - vip.minZ, mat('vip-fascia-blue', COLORS.vipWallBlue), 'vip-fascia-west');
  box(root, vip.maxX, vip.fasciaBottom, (vip.minZ + vip.maxZ) / 2, 0.24, vip.fasciaTop - vip.fasciaBottom, vip.maxZ - vip.minZ, mat('vip-fascia-blue', COLORS.vipWallBlue), 'vip-fascia-east');
  const addSign = (x, z, w, h, rotationY = 0, texture = logoTex) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), textured(texture, { side: THREE.DoubleSide, transparent: true }));
    m.position.set(x, fasciaY, z); m.rotation.y = rotationY; root.add(m); return m;
  };
  for (const z of [vip.minZ - 0.13, vip.minZ + 0.13, vip.maxZ - 0.13, vip.maxZ + 0.13]) addSign(9, z, 11, 1.0, z < (vip.minZ + vip.maxZ) / 2 ? 0 : Math.PI);
  for (const x of [vip.minX - 0.13, vip.minX + 0.13, vip.maxX - 0.13, vip.maxX + 0.13]) addSign(x, -26.5, 9, 1.0, x < 0 ? Math.PI / 2 : -Math.PI / 2);
  const signGeo = new THREE.PlaneGeometry(0.72, 0.72);
  for (const c of COURTS.filter(c => c.isVIP)) {
    const sign = new THREE.Mesh(signGeo, textured(createNumberSignTexture(c.number, true), { side: THREE.DoubleSide }));
    sign.position.set(c.x, 3.9, vip.minZ + 0.18); root.add(sign);
  }

  // VIP end stands: four stepped risers with compact bucket seats.
  const seatMatBlack = mat('seat-black', COLORS.seatBlack, { roughness: 0.52 });
  const makeSeat = (x, y, z, colorMat, parent = root) => {
    box(parent, x, y, z, 0.48, 0.10, 0.43, colorMat, 'stadium-seat-base');
    box(parent, x, y + 0.10, z - 0.16, 0.48, 0.42, 0.11, colorMat, 'stadium-seat-back');
  };
  for (const west of [true, false]) {
    const x0 = west ? -10.2 : 25.6;
    for (let row = 0; row < 4; row++) {
      const x = x0 + (west ? row : -row) * 0.62;
      box(root, x, slabY + row * 0.22, -26.5, 0.62, 0.22, 10.2, mat('riser', COLORS.riserOrange), 'vip-bleacher-riser');
      for (let col = 0; col < 12; col++) makeSeat(x, slabY + row * 0.22 + 0.22, -31.0 + col * 0.78, seatMatBlack);
    }
  }

  // Lower court west wall: foliage, corrugated top, banner and seating.
  const lower = SITE.bounds.lower;
  const foliageMat = textured(loadRealTexture('./assets/textures/foliage-real.webp', 4, 1, createFoliageWallTexture), { side: THREE.DoubleSide });
  const corrMat = textured(loadRealTexture('./assets/textures/corrugated-dark.webp', 5, 1, () => createCorrugatedTexture('#343a42')), { side: THREE.DoubleSide });
  const wallX = -29.0;
  box(root, wallX, slabY, 11.0, 0.18, 2.6, 19.0, foliageMat, 'lower-foliage-wall');
  box(root, wallX, slabY + 2.6, 11.0, 0.18, 1.7, 19.0, corrMat, 'lower-corrugated-wall');
  box(root, wallX + 0.12, slabY + 3.65, 11.0, 0.22, 1.25, 19.0, mat('banner-teal', COLORS.tealBanner), 'lower-vinson-banner');
  const bannerTex = createVinsonLogoTexture({ bg: '#0e4d64', fg: '#ffffff', accent: '#22b8cf', width: 1024, height: 256 });
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(18.5, 1.1), textured(bannerTex, { side: THREE.DoubleSide }));
  banner.position.set(wallX + 0.25, slabY + 4.28, 11); banner.rotation.y = Math.PI / 2; root.add(banner);
  box(root, -28.25, slabY, 11, 0.42, 0.86, 19, mat('white-barrier', 0xf2f3f4), 'lower-white-barrier');
  for (let i = 0; i < 25; i++) makeSeat(-27.6, slabY + 1.15, 2.0 + i * 0.75, mat('seat-blue', COLORS.seatBlue));

  // Dividers with square posts and fine welded-wire grid; keep access gaps at walkways.
  const fenceMeshMat = new THREE.MeshBasicMaterial({ color: 0x333940, wireframe: true, transparent: true, opacity: 0.54 });
  const addFence = (x1, z1, x2, z2, height = 1.1, gaps = []) => {
    const length = Math.hypot(x2 - x1, z2 - z1), angle = Math.atan2(x2 - x1, z2 - z1);
    const segments = gaps.length ? [[0, gaps[0][0]], [gaps[0][1], gaps[1]?.[0] ?? length], ...(gaps[1] ? [[gaps[1][1], length]] : [])] : [[0, length]];
    for (const [a, b] of segments) {
      if (b <= a) continue;
      const cx = x1 + Math.sin(angle) * (a + b) / 2, cz = z1 + Math.cos(angle) * (a + b) / 2;
      const wire = new THREE.Mesh(new THREE.BoxGeometry(0.035, height, b - a), fenceMeshMat);
      wire.position.set(cx, slabY + height / 2, cz); wire.rotation.y = angle; root.add(wire);
    }
    const count = Math.max(1, Math.floor(length / 2.6));
    for (let i = 0; i <= count; i++) {
      const t = i / count, x = x1 + (x2 - x1) * t, z = z1 + (z2 - z1) * t;
      if (gaps.some(([a, b]) => { const p = t * length; return p > a - 0.08 && p < b + 0.08; })) continue;
      box(root, x, slabY, z, 0.07, height + 0.08, 0.07, darkSteel, 'welded-fence-post');
    }
  };
  for (const x of [-19.5, -10.0, -0.5]) addFence(x, 1.8, x, 20.2, 1.1, [[8.8, 10.2]]);
  for (const x of [-0.75, 8.75, 18.25]) addFence(x, -18.2, x, -2.8, 1.1, [[-1, 1]]);

  // Number plaques and north wall locker banks behind middle courts.
  const yellowPlaqueMat = number => textured(createNumberSignTexture(number, false), { side: THREE.DoubleSide });
  for (const c of COURTS.filter(c => !c.isVIP && c.row === 'lower')) {
    const plaque = new THREE.Mesh(signGeo, yellowPlaqueMat(c.number));
    plaque.position.set(c.x, 3.9, 2.1); root.add(plaque);
  }
  const northZ = -18.5;
  box(root, 9, slabY, northZ, 38, 2.5, 0.18, mat('north-banner', 0xf5f6f8), 'middle-north-fascia');
  const northTex = createVinsonLogoTexture({ bg: '#f5f6f8', fg: '#0e4d64', accent: '#16a3b5', width: 1024, height: 256 });
  const northLogo = new THREE.Mesh(new THREE.PlaneGeometry(22, 1.5), textured(northTex, { side: THREE.DoubleSide }));
  northLogo.position.set(9, 1.75, northZ + 0.11); root.add(northLogo);
  for (const c of COURTS.filter(c => c.row === 'middle')) {
    const plaque = new THREE.Mesh(signGeo, yellowPlaqueMat(c.number));
    plaque.position.set(c.x, 3.75, -17.9); root.add(plaque);
    for (let bank = 0; bank < 2; bank++) {
      const bx = c.x + (bank ? 1.35 : -1.35);
      box(root, bx, slabY, -17.6, 1.7, 1.8, 0.68, mat('locker', COLORS.warmWood), 'wood-locker-bank');
      for (let row = 0; row < 3; row++) for (let col = 0; col < 2; col++) {
        box(root, bx + (col ? 0.42 : -0.42), slabY + 0.25 + row * 0.5, -17.245, 0.72, 0.38, 0.035,
          mat('locker-door', 0xc9935c), 'locker-cubby-door');
      }
    }
  }

  // Galvanized lattice supports, perimeter box trusses and pleated moving awnings.
  const canopyPanels = [];
  const awningMaterial = mat('awning', COLORS.canopyGrey, { side: THREE.DoubleSide, roughness: 0.74 });
  const trussZones = [SITE.bounds.lower, SITE.bounds.middle, SITE.bounds.vip];
  for (const b of trussZones) {
    const xs = [b.minX + 0.45, b.maxX - 0.45];
    const zs = [b.minZ + 0.45, b.maxZ - 0.45];
    for (const x of xs) for (const z of zs) {
      box(root, x, slabY, z, 0.22, 6.2, 0.22, steel, 'lattice-column');
      for (let y = 0.7; y < 6.0; y += 0.85) {
        box(root, x, slabY + y, z, 0.42, 0.045, 0.045, darkSteel, 'column-lattice-brace');
        box(root, x, slabY + y, z, 0.045, 0.045, 0.42, darkSteel, 'column-lattice-brace');
      }
    }
    const y = 6.2;
    box(root, (b.minX + b.maxX) / 2, y - 0.12, b.minZ + 0.45, b.maxX - b.minX, 0.24, 0.24, steel, 'box-truss-long');
    box(root, (b.minX + b.maxX) / 2, y - 0.12, b.maxZ - 0.45, b.maxX - b.minX, 0.24, 0.24, steel, 'box-truss-long');
    box(root, b.minX + 0.45, y - 0.12, (b.minZ + b.maxZ) / 2, 0.24, 0.24, b.maxZ - b.minZ, steel, 'box-truss-cross');
    box(root, b.maxX - 0.45, y - 0.12, (b.minZ + b.maxZ) / 2, 0.24, 0.24, b.maxZ - b.minZ, steel, 'box-truss-cross');
    // Roof bay strips run in X; folds are repeated pleated geometry, scaled along rails.
    const count = Math.max(1, Math.ceil((b.maxX - b.minX) / 3));
    for (let i = 0; i < count; i++) {
      const x = b.minX + (i + 0.5) * (b.maxX - b.minX) / count;
      const group = new THREE.Group();
      group.position.set(x, 5.75, (b.minZ + b.maxZ) / 2);
      group.userData.fullWidth = (b.maxX - b.minX) / count * 0.95;
      const folds = 16;
      const verts = [], idx = [];
      for (let f = 0; f <= folds; f++) {
        const z = (f / folds - 0.5) * (b.maxZ - b.minZ - 1.2);
        const yFold = (f % 2) ? 0.06 : -0.06;
        verts.push(-group.userData.fullWidth / 2, yFold, z, group.userData.fullWidth / 2, yFold, z);
        if (f < folds) { const a = f * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      group.add(new THREE.Mesh(geo, awningMaterial));
      // Pleat ribs catch highlights.
      for (let f = 0; f <= folds; f++) {
        const z = (f / folds - 0.5) * (b.maxZ - b.minZ - 1.2);
        const rib = new THREE.Mesh(new THREE.BoxGeometry(group.userData.fullWidth, 0.035, 0.035), mat('awning-rib', COLORS.canopyLight));
        rib.position.set(0, (f % 2) ? 0.08 : -0.04, z); group.add(rib);
      }
      root.add(group); canopyPanels.push(group);
    }
    // Rails and arm beams.
    for (const z of [b.minZ + 0.45, b.maxZ - 0.45]) box(root, (b.minX + b.maxX) / 2, 5.62, z, b.maxX - b.minX, 0.09, 0.09, darkSteel, 'canopy-rail');
  }

  // LED housings with exactly six pooled PointLights.
  const lights = [];
  const fixtureMat = mat('led-housing', 0x202a36, { emissive: COLORS.ledCool, emissiveIntensity: 0.15, metalness: 0.45, roughness: 0.35 });
  const pools = [
    [-0.5, -26.5, 7.0], [17.5, -26.5, 7.0],
    [-1.0, -10.5, 6.7], [18.0, -10.5, 6.7],
    [-15.0, 11.0, 6.7], [3.0, 11.0, 6.7],
  ];
  for (const [x, z, y] of pools) {
    box(root, x, y - 0.13, z, 0.72, 0.18, 0.34, fixtureMat, 'led-floodlight-fixture');
    const light = new THREE.PointLight(COLORS.ledCool, 0, 24, 2);
    light.position.set(x, y - 0.18, z); root.add(light); lights.push(light);
  }
  // Additional unlit housings along trusses/arms, sharing the same emissive material.
  for (const [x, z] of [[-20, 2], [-9, 2], [0, 2], [6, 2], [-8, -18], [8, -18], [24, -18], [-8, -3], [8, -3], [24, -3]])
    box(root, x, 5.9, z, 0.5, 0.16, 0.28, fixtureMat, 'led-floodlight-fixture');

  let nightIntensity = 0;
  let canopyRatio = 0.55;
  const setCanopyRatio = ratio => {
    canopyRatio = THREE.MathUtils.clamp(Number(ratio) || 0, 0, 1);
    for (const panel of canopyPanels) {
      const target = panel.userData.fullWidth * canopyRatio;
      panel.scale.x = canopyRatio;
      panel.position.y = 5.75 - 0.18 * canopyRatio;
      panel.visible = canopyRatio > 0.015;
      panel.userData.currentWidth = target;
    }
  };
  const setNightIntensity = value => {
    nightIntensity = THREE.MathUtils.clamp(Number(value) || 0, 0, 1);
    lights.forEach(light => { light.intensity = 85 * nightIntensity; });
    fixtureMat.emissiveIntensity = 0.15 + 2.2 * nightIntensity;
  };
  setCanopyRatio(canopyRatio);
  setNightIntensity(nightIntensity);
  const vrPins = [];
  const badgeCanvas = document.createElement('canvas'); badgeCanvas.width = 256; badgeCanvas.height = 256;
  const badgeCtx = badgeCanvas.getContext('2d');
  badgeCtx.fillStyle = '#062d3a'; badgeCtx.beginPath(); badgeCtx.arc(128, 128, 118, 0, Math.PI * 2); badgeCtx.fill();
  badgeCtx.strokeStyle = '#45f4ff'; badgeCtx.lineWidth = 10; badgeCtx.stroke();
  badgeCtx.fillStyle = '#eaffff'; badgeCtx.font = '900 66px sans-serif'; badgeCtx.textAlign = 'center'; badgeCtx.textBaseline = 'middle'; badgeCtx.fillText('360°', 128, 132);
  const badgeTexture = new THREE.CanvasTexture(badgeCanvas); badgeTexture.colorSpace = THREE.SRGBColorSpace;
  for (const station of VR_STATIONS) {
    const group = new THREE.Group(); group.name = `vr-pin-${station.id}`; group.userData.vrStationId = station.id;
    group.position.set(...station.worldPos);
    const ring = new THREE.Mesh(new THREE.RingGeometry(.32, .43, 40), new THREE.MeshBasicMaterial({ color: 0x43f4ff, side: THREE.DoubleSide, transparent: true, opacity: .9 }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = -.78; ring.userData.vrStationId = station.id; group.add(ring);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(.025, .04, .74, 10), new THREE.MeshStandardMaterial({ color: 0x4af4ff, emissive: 0x12dff5, emissiveIntensity: 1.5, metalness: .25, roughness: .22 }));
    stem.position.y = -.36; stem.userData.vrStationId = station.id; group.add(stem);
    const badge = new THREE.Mesh(new THREE.CircleGeometry(.34, 40), new THREE.MeshBasicMaterial({ map: badgeTexture, transparent: true, side: THREE.DoubleSide }));
    badge.position.y = .13; badge.userData.vrStationId = station.id; group.add(badge);
    root.add(group); vrPins.push(group);
  }
  const setStylePreset = preset => {
    if (preset !== 'design' && preset !== 'reality') return;
    const reality = preset === 'reality';
    courtSurfaceMaterials.forEach(material => { material.color.set(reality ? COLORS.courtBlue : 0x48a9f5); });
    kitchenSurfaceMat.color.set(reality ? COLORS.courtKitchenGrey : 0xa9c9df);
    setCanopyRatio(reality ? 0.65 : 0.25);
  };
  setStylePreset('reality');
  return { root, setCanopyRatio, setNightIntensity, setStylePreset, vrPins };
}
