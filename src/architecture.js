import * as THREE from 'three';
import { SITE, COLORS, loadRealTexture, createVinsonLogoTexture, createFoliageWallTexture, createCorrugatedTexture } from './config.js';

const mat = (color, roughness = 0.72, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
const box = (parent, size, pos, material, name) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...pos); if (name) mesh.name = name; mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
};
const cylinder = (parent, r1, r2, h, pos, material, radial = 12) => {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, radial), material);
  mesh.position.set(...pos); mesh.castShadow = true; parent.add(mesh); return mesh;
};
function sign(parent, text, x, y, z, width, height, rotationY = 0) {
  const texture = createVinsonLogoTexture({ bg: '#0e4d64', accent: '#22b8cf', subtitle: text, width: 1024, height: 300 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshStandardMaterial({ map: texture, emissive: 0x0b4858, emissiveIntensity: 0.35, roughness: 0.5, side: THREE.DoubleSide }));
  mesh.position.set(x, y, z); mesh.rotation.y = rotationY; parent.add(mesh); return mesh;
}
function archShape(width, height, radius, holeR = 0) {
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.lineTo(width, 0); s.lineTo(width, height - radius);
  s.absarc(width / 2, height - radius, radius, 0, Math.PI, false); s.lineTo(0, 0);
  if (holeR) {
    for (const [x, y] of [[width * .2, height * .42], [width * .5, height * .58], [width * .8, height * .42]]) {
      const h = new THREE.Path(); h.absellipse(x, y, holeR, holeR, 0, Math.PI * 2, true); s.holes.push(h);
    }
  }
  return s;
}
function extrudedArch(parent, width, height, depth, pos, material, holeR = 0, rotationY = 0) {
  const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(archShape(width, height, Math.min(width / 2, height * .42), holeR), { depth, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: .07, bevelThickness: .07, curveSegments: 24 }), material);
  mesh.position.set(...pos); mesh.rotation.y = rotationY; mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
}
function pointLight(parent, color, intensity, pos, distance = 14) {
  const l = new THREE.PointLight(color, intensity, distance, 2); l.position.set(...pos); parent.add(l); return l;
}

export function buildArchitecture(scene, registerInteractive) {
  const root = new THREE.Group(); root.name = 'VinsonArchitecture'; scene.add(root);
  const glowMaterials = [], lights = [];
  const glass = () => { const m = new THREE.MeshStandardMaterial({ color: 0x152a35, metalness: .35, roughness: .14, emissive: 0xff9c52, emissiveIntensity: 0 }); glowMaterials.push(m); return m; };

  // NW clubhouse
  const cb = SITE.bounds.clubhouse, clubhouse = new THREE.Group(); clubhouse.name = 'clubhouse'; root.add(clubhouse);
  const cx = (cb.minX + cb.maxX) / 2, cz = (cb.minZ + cb.maxZ) / 2, cw = cb.maxX - cb.minX, cd = cb.maxZ - cb.minZ;
  const shell = mat(COLORS.clubhouseGrey), trim = mat(0xc8ced5), dark = mat(0x171c21), g1 = glass();
  box(clubhouse, [cw, cb.height, cd], [cx, cb.height / 2, cz], shell);
  // Facade panel seams and restrained parapet cap
  box(clubhouse, [cw + .18, .28, cd + .18], [cx, cb.height + .12, cz], trim);
  for (let x = cb.minX + 2; x < cb.maxX; x += 2) box(clubhouse, [.035, cb.height - .4, .04], [x, cb.height / 2, cb.minZ - .012], trim);
  // South and east ribbon glazing, two floors
  for (const [y, h] of [[2, 1.6], [5.9, 1.8]]) {
    box(clubhouse, [cw - 1, h, .08], [cx, y, cb.maxZ + .025], g1);
    box(clubhouse, [.08, h, cd - 1], [cb.maxX + .025, y, cz], g1);
    box(clubhouse, [cw - 1, .11, .12], [cx, y - h / 2, cb.maxZ + .06], dark);
    box(clubhouse, [cw - 1, .11, .12], [cx, y + h / 2, cb.maxZ + .06], dark);
  }
  // South stair curtain wall
  box(clubhouse, [5.3, cb.height - .6, .1], [cb.minX + 3.2, cb.height / 2, cb.maxZ + .08], g1);
  for (let y = 1.5; y < cb.height; y += 1.5) box(clubhouse, [5.4, .07, .13], [cb.minX + 3.2, y, cb.maxZ + .14], dark);
  for (let x = cb.minX + 1; x < cb.minX + 5.7; x += 1.3) box(clubhouse, [.07, cb.height - .6, .13], [x, cb.height / 2, cb.maxZ + .14], dark);
  // Raised square rooflights: one north, two south
  for (const [x, z] of [[cx, cb.minZ + 4], [cx - 4.5, cb.maxZ - 4], [cx + 4.5, cb.maxZ - 4]]) {
    box(clubhouse, [2.4, .75, 2.4], [x, cb.height + .48, z], mat(0xdce2e8));
    box(clubhouse, [1.85, .08, 1.85], [x, cb.height + .52, z], new THREE.MeshStandardMaterial({ color: 0x89a9b8, roughness: .2, metalness: .25 }));
  }
  registerInteractive(clubhouse, 'clubhouse');

  // South cafe frontage and reception
  const cafe = SITE.bounds.cafe, cafeGroup = new THREE.Group(); cafeGroup.name = 'cafe_frontage'; root.add(cafeGroup);
  const cream = mat(COLORS.creamPlaster), wood = mat(COLORS.warmWood), brick = mat(0x9b4838), steel = mat(0x20262c), shrub = mat(COLORS.foliageGreen);
  // Arched facade segments and intersecting arc bands built as smooth extruded shapes with true porthole holes
  extrudedArch(cafeGroup, 15, 4.2, .55, [-29.4, 0, 31.9], cream, .29);
  extrudedArch(cafeGroup, 14.5, 4.1, .5, [-14.6, 0, 31.8], cream, .28);
  // Intersecting transverse arch ribs
  extrudedArch(cafeGroup, 13, 3.6, .42, [-20.5, .1, 25.1], cream, 0, Math.PI / 2);
  // Central portal/reception, open arched reveal
  box(cafeGroup, [8.2, 4.5, .55], [-7, 2.25, 31.9], cream);
  box(cafeGroup, [4.4, 3.45, .7], [-7, 1.72, 31.55], mat(0x181b1c));
  extrudedArch(cafeGroup, 5.2, 4.15, .75, [-9.6, .05, 31.3], cream);
  box(cafeGroup, [5.6, .95, 1.25], [-7, 1.0, 29.2], mat(0x39302b));
  box(cafeGroup, [5.75, .13, 1.4], [-7, 1.53, 29.2], mat(0x141719, .25));
  box(cafeGroup, [5.3, 1.3, .14], [-7, 2.55, 31.15], wood);
  for (let x = -9.25; x <= -4.75; x += 1.1) box(cafeGroup, [.75, .08, .15], [x, 2.1, 31.05], mat(COLORS.warmGlow, .3, { emissive: COLORS.warmGlow, emissiveIntensity: .65 }));
  sign(cafeGroup, '— SPORTS CLUB —', -7, 4.0, 31.55, 7.5, 1.25);
  // SW corner diagonal portal, planter, breeze blocks, blinds and slatted pergola
  extrudedArch(cafeGroup, 10.8, 4.1, .65, [-29.4, 0, 26.5], cream, .32, -.23);
  sign(cafeGroup, '— SPORTS CLUB —', -22.5, 4.15, 27.1, 8.2, 1.2, -.23);
  box(cafeGroup, [9.5, .72, 1.15], [-24.5, .36, 23.25], brick);
  for (let i = 0; i < 10; i++) { const x = -28.7 + i * .88; cylinder(cafeGroup, .23, .31, .62, [x, .99, 23.25], shrub, 8); }
  box(cafeGroup, [5.6, 2.5, .18], [-14.9, 1.3, 23.2], mat(0xe8e4d9));
  for (let x = -17.4; x < -12.5; x += .42) for (let y = .5; y < 2.5; y += .42) box(cafeGroup, [.19, .19, .22], [x, y, 23.1], mat(0x6a706c));
  // Pergola supports and dark slatted roof
  for (const x of [-29, -20, -12]) box(cafeGroup, [.16, 3, .16], [x, 1.5, 25.2], steel);
  box(cafeGroup, [17, .16, 4.2], [-20.5, 3.05, 25.2], steel);
  for (let x = -28.7; x < -12; x += .62) box(cafeGroup, [.12, .12, 4.1], [x, 3.18, 25.2], mat(0x88714d));
  // scalloped awning valance and hanging bamboo blinds
  for (let x = -28.7; x < -12; x += 1.05) { const b = new THREE.Mesh(new THREE.SphereGeometry(.48, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), steel); b.scale.set(1, .42, .35); b.position.set(x, 2.78, 27.22); cafeGroup.add(b); }
  for (const x of [-27.5, -25.7, -23.9, -22.1]) for (let y = 1.3; y < 2.8; y += .12) box(cafeGroup, [.035, .055, .035], [x, y, 26.95], wood);
  // cafe tables and curved-back chairs
  for (const [x, z] of [[-27, 25], [-23, 25], [-18.5, 25], [-15, 25]]) {
    cylinder(cafeGroup, .72, .72, .12, [x, .78, z], wood, 24); cylinder(cafeGroup, .08, .12, .68, [x, .4, z], steel);
    for (const dx of [-1.05, 1.05]) {
      cylinder(cafeGroup, .24, .3, .12, [x + dx, .48, z], wood, 16);
      const back = new THREE.Mesh(new THREE.TorusGeometry(.24, .055, 8, 18, Math.PI), wood); back.position.set(x + dx, .78, z - .12); back.rotation.z = Math.PI; cafeGroup.add(back);
    }
  }
  // Rattan pendant shades and bulbs (single pooled cafe corner light)
  for (const x of [-27, -23, -19, -15]) { const shade = new THREE.Mesh(new THREE.SphereGeometry(.3, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xb88a4d)); shade.scale.set(1, .62, 1); shade.position.set(x, 2.55, 25.6); cafeGroup.add(shade); const bulb = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), mat(0xffdfad, .2, { emissive: 0xffbd70, emissiveIntensity: .8 })); bulb.position.set(x, 2.35, 25.6); cafeGroup.add(bulb); }
  lights.push(pointLight(cafeGroup, 0xffc477, 0, [-21, 2.4, 25.5], 17));
  // Feather flags with weighted bases on SW sidewalk
  for (const x of [-28.8, -26.4]) {
    cylinder(cafeGroup, .28, .3, .18, [x, .09, 35.2], steel); cylinder(cafeGroup, .025, .025, 3.1, [x, 1.7, 35.2], steel, 8);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(.75, 2.25, 1, 8), new THREE.MeshStandardMaterial({ color: 0x0e5965, side: THREE.DoubleSide, roughness: .65 })); flag.position.set(x + .37, 2.45, 35.2); flag.rotation.y = -.1; cafeGroup.add(flag);
    const letters = new THREE.Mesh(new THREE.PlaneGeometry(.48, 1.2), new THREE.MeshBasicMaterial({ map: createVinsonLogoTexture({ layout: 'vertical', bg: 'transparent', width: 256, height: 512 }), transparent: true, side: THREE.DoubleSide })); letters.position.set(x + .38, 2.42, 35.22); letters.rotation.y = -.1; cafeGroup.add(letters);
  }
  registerInteractive(cafeGroup, 'cafe_frontage');

  // SE restaurant, pavilion, service block and courtyard
  const restaurantGroup = new THREE.Group(); restaurantGroup.name = 'restaurant_zone'; root.add(restaurantGroup);
  const kb = SITE.bounds.kitchenBlock;
  box(restaurantGroup, [kb.maxX - kb.minX, kb.height, kb.maxZ - kb.minZ], [(kb.minX + kb.maxX) / 2, kb.height / 2, (kb.minZ + kb.maxZ) / 2], mat(0xf0eee8));
  // Terracotta pavilion with pitched two-slope roof
  const pavilion = SITE.bounds.terracottaPavilion, px = (pavilion.minX + pavilion.maxX) / 2, pz = (pavilion.minZ + pavilion.maxZ) / 2;
  box(restaurantGroup, [6.5, 2.55, 11.5], [px, 1.28, pz], mat(0xefe5d7));
  const roofMat = mat(COLORS.terracotta);
  for (const side of [-1, 1]) {
    const roof = new THREE.Mesh(new THREE.BoxGeometry(3.65, .24, 12.2), roofMat);
    roof.position.set(px + side * 1.72, 4.95, pz); roof.rotation.z = side * -.43; roof.castShadow = true; restaurantGroup.add(roof);
    for (let z = pavilion.minZ + .35; z <= pavilion.maxZ; z += .38) {
      const ridge = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, 3.7, 8), mat(0xa64225)); ridge.rotation.z = side * -.43; ridge.rotation.x = Math.PI / 2; ridge.position.set(px + side * 1.72, 5.06, z); restaurantGroup.add(ridge);
    }
  }
  // East-facing restaurant glass facade and black mullions
  const rb = SITE.bounds.restaurant, rx = (rb.minX + rb.maxX) / 2, rz = (rb.minZ + rb.maxZ) / 2, rw = rb.maxX - rb.minX, rd = rb.maxZ - rb.minZ;
  const restGlass = new THREE.MeshStandardMaterial({ color: 0x1b3038, metalness: .35, roughness: .14, transparent: true, opacity: .45, emissive: 0xffa64c, emissiveIntensity: 0 }); glowMaterials.push(restGlass);
  // Open-interior shell: solid back wall + floor + end walls so interior dining tables & yellow wall show through glass
  box(restaurantGroup, [.25, rb.height, rd], [rb.minX + .12, rb.height / 2, rz], mat(0xe3d8c5));
  box(restaurantGroup, [rw, .14, rd], [rx, .07, rz], mat(0xd8cfc0));
  box(restaurantGroup, [rw, rb.height, .25], [rx, rb.height / 2, rb.minZ + .12], mat(0xe3d8c5));
  box(restaurantGroup, [rw, rb.height, .25], [rx, rb.height / 2, rb.maxZ - .12], mat(0xe3d8c5));
  box(restaurantGroup, [.07, rb.height - .25, rd - .4], [rb.maxX + .03, rb.height / 2, rz], restGlass);
  for (let z = rb.minZ + .5; z < rb.maxZ; z += 1.05) box(restaurantGroup, [.1, rb.height, .055], [rb.maxX + .1, rb.height / 2, z], steel);
  for (const y of [.12, rb.height - .08]) box(restaurantGroup, [.12, .1, rd], [rb.maxX + .11, y, rz], steel);
  box(restaurantGroup, [rw + .8, .72, rd + .4], [rx, rb.height + .3, rz], mat(0x171b1d));
  // Interior yellow feature wall, dining tables
  box(restaurantGroup, [.16, 2.8, rd - .7], [rb.minX + .13, 1.45, rz], mat(0xd7ac36));
  for (const z of [12, 16, 20, 24, 27.5]) {
    box(restaurantGroup, [3.3, .12, 1.35], [25.5, .95, z], wood);
    for (const x of [24.2, 26.8]) box(restaurantGroup, [.12, .85, .12], [x, .48, z], wood);
    for (const x of [24.2, 26.8]) for (const dz of [-.95, .95]) { box(restaurantGroup, [.55, .1, .55], [x, .48, z + dz], wood); box(restaurantGroup, [.55, .65, .1], [x, .8, z + dz * 1.3], wood); }
  }
  // Fascia and 18 warm globes
  box(restaurantGroup, [1.0, .85, rd + .8], [rb.maxX + .02, rb.height + .42, rz], steel);
  for (let i = 0; i < 18; i++) {
    const z = rb.minZ + .55 + i * (rd - 1.1) / 17;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.105, 12, 8), mat(0xffd291, .18, { emissive: 0xffa743, emissiveIntensity: .65 })); bulb.position.set(rb.maxX + .57, rb.height + .02, z); restaurantGroup.add(bulb);
  }
  lights.push(pointLight(restaurantGroup, 0xffbf6b, 0, [rb.maxX + .6, 3.3, rz], 17));
  // Restaurant sign
  const signCanvas = document.createElement('canvas'); signCanvas.width = 1024; signCanvas.height = 192; const ctx = signCanvas.getContext('2d');
  ctx.fillStyle = '#14191b'; ctx.fillRect(0, 0, 1024, 192); ctx.fillStyle = '#f2c444'; ctx.font = '900 72px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('VINSON OFFICE RESTAURANT', 512, 98);
  const st = new THREE.CanvasTexture(signCanvas); st.colorSpace = THREE.SRGBColorSpace;
  const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.9, 1.1), new THREE.MeshStandardMaterial({ map: st, emissive: 0x282010, emissiveIntensity: .3 })); signMesh.position.set(rb.maxX + .14, 3.15, 19.5); signMesh.rotation.y = Math.PI / 2; restaurantGroup.add(signMesh);
  // Courtyard pergola, rails, curved planters, patio furniture
  for (const x of [17.5, 23.5, 29]) for (const z of [25, 33]) box(restaurantGroup, [.13, 2.6, .13], [x, 1.3, z], steel);
  for (const z of [25, 33]) box(restaurantGroup, [11.7, .12, .12], [23.25, 2.6, z], steel);
  for (const x of [17.5, 29]) box(restaurantGroup, [.12, .12, 8], [x, 2.6, 29], steel);
  for (let x = 18; x < 29; x += .65) box(restaurantGroup, [.1, .1, 8.2], [x, 2.68, 29], wood);
  const planterMat = mat(0xf1eee6);
  for (const [x, z, rot] of [[18, 25.5, 0], [28.5, 25.5, 0], [18.5, 32.7, 0], [28, 32.7, 0]]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(.78, .88, .62, 24, 1, false, 0, Math.PI), planterMat); p.position.set(x, .34, z); p.rotation.y = rot; restaurantGroup.add(p);
    for (let i = 0; i < 6; i++) { const leaf = new THREE.Mesh(new THREE.SphereGeometry(.32, 8, 6), shrub); leaf.scale.set(.7, 1.5, .7); leaf.position.set(x + Math.cos(i) * .36, .95, z + Math.sin(i) * .36); restaurantGroup.add(leaf); }
  }
  for (const [x, z] of [[19.5, 28], [26.5, 28], [19.5, 31], [26.5, 31]]) { cylinder(restaurantGroup, .66, .66, .12, [x, .78, z], wood, 20); cylinder(restaurantGroup, .08, .12, .7, [x, .4, z], steel); }
  // Majestic branching courtyard tree
  const treeX = SITE.bounds.courtyard.treePos.x, treeZ = SITE.bounds.courtyard.treePos.z;
  cylinder(restaurantGroup, .38, .62, 5.8, [treeX, 2.9, treeZ], mat(0x705038), 12);
  for (let i = 0; i < 7; i++) {
    const a = i * Math.PI * 2 / 7, length = 2.5 + (i % 3) * .25;
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(.09, .24, length, 8), mat(0x76543a)); branch.position.set(treeX + Math.cos(a) * length * .35, 4.5 + (i % 2) * .45, treeZ + Math.sin(a) * length * .35); branch.rotation.z = Math.cos(a) * -.65; branch.rotation.x = Math.sin(a) * .65; restaurantGroup.add(branch);
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(1.45 + (i % 2) * .2, 1), mat(i % 2 ? 0x357c32 : 0x4b983d)); crown.scale.set(1.2, .8, 1); crown.position.set(treeX + Math.cos(a) * 1.5, 5.65 + (i % 2) * .4, treeZ + Math.sin(a) * 1.5); crown.castShadow = true; restaurantGroup.add(crown);
  }
  registerInteractive(restaurantGroup, 'restaurant_zone');

  // Restroom and shower block
  const restroom = SITE.bounds.restroom, wash = new THREE.Group(); wash.name = 'restroom_block'; root.add(wash);
  const wx = (restroom.minX + restroom.maxX) / 2, wz = (restroom.minZ + restroom.maxZ) / 2, ww = restroom.maxX - restroom.minX, wd = restroom.maxZ - restroom.minZ;
  box(wash, [ww, restroom.height, wd], [wx, restroom.height / 2, wz], new THREE.MeshStandardMaterial({ color: 0xffffff, map: loadRealTexture('./assets/textures/marble-green.webp', 4, 2), roughness: .62 }));
  // Open south-facing central alcove; side cubicle blocks
  box(wash, [5.5, 3.0, .15], [wx, 1.65, restroom.minZ + .04], new THREE.MeshStandardMaterial({ color: 0xffffff, map: loadRealTexture('./assets/textures/taupe-tile.webp', 3, 2), roughness: .7 }));
  for (let x = restroom.minX + .25; x < restroom.maxX - .2; x += 1.1) box(wash, [.045, restroom.height - .6, .055], [x, restroom.height / 2, restroom.maxZ + .03], mat(0x505953));
  // louvered cubicle doors on either side of open basin niche
  for (const x of [13.1, 15.4, 23.6, 26]) {
    box(wash, [1.55, 2.55, .16], [x, 1.32, restroom.minZ + .08], mat(0x293238));
    for (let y = .38; y < 2.45; y += .2) box(wash, [1.35, .055, .04], [x, y, restroom.minZ - .02], mat(0x8b9693));
    box(wash, [.045, .28, .045], [x + .55, 1.35, restroom.minZ - .07], mat(0xc3a866));
  }
  // Washbasin alcove cabinet and marble counter
  box(wash, [5.4, 1.05, 1.05], [wx, .72, restroom.minZ + .75], mat(0x263a43));
  box(wash, [5.8, .15, 1.25], [wx, 1.3, restroom.minZ + .75], mat(0x171c20, .22));
  for (const x of [wx - 1.35, wx + 1.35]) {
    const sink = new THREE.Mesh(new THREE.SphereGeometry(.47, 24, 14), mat(0xf1f0eb, .24)); sink.scale.set(1.15, .38, .72); sink.position.set(x, 1.43, restroom.minZ + .72); wash.add(sink);
    const mirror = new THREE.Mesh(new THREE.SphereGeometry(.47, 20, 14), new THREE.MeshStandardMaterial({ color: 0xf1f7f5, emissive: 0xb9e8f0, emissiveIntensity: 1.1, roughness: .2 })); mirror.scale.set(.67, 1.2, .18); mirror.position.set(x + .05, 2.45, restroom.minZ + .16); mirror.rotation.z = x < wx ? -.15 : .13; wash.add(mirror);
  }
  const fasciaTexture = createCorrugatedTexture('#f1f0eb');
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(ww + .8, .65, wd + .8), new THREE.MeshStandardMaterial({ map: fasciaTexture, color: 0xffffff, roughness: .8 })); fascia.position.set(wx, restroom.height + .12, wz); wash.add(fascia);
  lights.push(pointLight(wash, 0xffd7a1, 0, [wx, 2.5, restroom.minZ + .35], 9));
  registerInteractive(wash, 'restroom_block');

  function setNightIntensity(v) {
    const n = THREE.MathUtils.clamp(v, 0, 1);
    for (const material of glowMaterials) material.emissiveIntensity = n * (material === restGlass ? 0.65 : 0.95);
    for (const light of lights) light.intensity = n * (light === lights[1] ? 2.4 : 1.8);
  }
  return { root, setNightIntensity };
}
