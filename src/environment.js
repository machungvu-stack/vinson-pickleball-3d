import * as THREE from 'three';
import { SITE, COLORS, createSidewalkTileTexture, createRoadTexture } from './config.js';

const box = (parent, size, pos, material) => { const m = new THREE.Mesh(new THREE.BoxGeometry(...size), material); m.position.set(...pos); m.receiveShadow = true; m.castShadow = true; parent.add(m); return m; };
const standard = (color, roughness = .8, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });

export function buildEnvironment(scene) {
  const root = new THREE.Group(); root.name = 'VinsonEnvironment'; scene.add(root);
  const nightMaterials = [], lamps = [];
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(480, 480), standard(0x68756b)); ground.rotation.x = -Math.PI / 2; ground.position.y = -.22; ground.receiveShadow = true; root.add(ground);
  // Outer neighborhood blocks and park islands soften the horizon beyond the street grid.
  const urban = standard(0x777b78), park = standard(0x476b48), curbMat = standard(0xb9b8b0);
  for (const [x, z, w, d, h] of [[-88, -78, 36, 30, 10], [-45, -94, 30, 34, 8], [48, -91, 34, 30, 12], [94, -62, 26, 38, 9], [105, 20, 34, 42, 13], [86, 91, 42, 28, 10], [18, 97, 38, 32, 8], [-74, 88, 38, 32, 11], [-105, 26, 28, 44, 8], [-95, -17, 32, 35, 12]]) {
    box(root, [w, h, d], [x, h / 2 - .22, z], urban);
  }
  for (const [x, z, w, d] of [[-75, -50, 38, 24], [64, -48, 34, 28], [-74, 53, 40, 24], [67, 56, 38, 28], [112, -2, 20, 24], [-113, -50, 18, 24]]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), park); p.rotation.x = -Math.PI / 2; p.position.set(x, -.205, z); root.add(p);
    for (let i = 0; i < 9; i++) { const tx = x - w * .4 + (i % 3) * w * .38, tz = z - d * .34 + Math.floor(i / 3) * d * .32; const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.16, .26, 2.6, 7), standard(0x66523d)); trunk.position.set(tx, 1.08, tz); root.add(trunk); const crown = new THREE.Mesh(new THREE.SphereGeometry(1.15, 8, 6), standard(0x3d7839)); crown.position.set(tx, 2.6, tz); crown.scale.y = .8; root.add(crown); }
  }
  const sideTex = createSidewalkTileTexture(), roadTex = createRoadTexture();
  sideTex.anisotropy = 8; roadTex.anisotropy = 8;
  const sidewalkMat = new THREE.MeshStandardMaterial({ map: sideTex, color: 0xffffff, roughness: .9 });
  const roadMat = new THREE.MeshStandardMaterial({ map: roadTex, color: 0xffffff, roughness: .95 });
  // Four sidewalk bands, continuous curbs, then a 10m two-lane road outside them.
  const halfW = SITE.lotWidth / 2, halfD = SITE.lotDepth / 2, sw = SITE.sidewalkWidth, rw = SITE.roadWidth;
  const sidewalkY = SITE.elevations.sidewalk, roadY = SITE.elevations.road;
  const horizontalLen = SITE.lotWidth + 2 * sw, verticalLen = SITE.lotDepth + 2 * sw;
  for (const sign of [-1, 1]) {
    const zSide = sign * (halfD + sw / 2), xRoad = sign * (halfW + sw + rw / 2);
    const xSide = sign * (halfW + sw / 2), zRoad = sign * (halfD + sw + rw / 2);
    const sidewalkH = new THREE.Mesh(new THREE.PlaneGeometry(horizontalLen, sw), sidewalkMat); sidewalkH.rotation.x = -Math.PI / 2; sidewalkH.position.set(0, sidewalkY, zSide); root.add(sidewalkH);
    const sidewalkV = new THREE.Mesh(new THREE.PlaneGeometry(sw, verticalLen), sidewalkMat); sidewalkV.rotation.x = -Math.PI / 2; sidewalkV.position.set(xSide, sidewalkY, 0); root.add(sidewalkV);
    const roadH = new THREE.Mesh(new THREE.PlaneGeometry(horizontalLen + 2 * rw, rw), roadMat); roadH.rotation.x = -Math.PI / 2; roadH.position.set(0, roadY, zRoad); root.add(roadH);
    const roadV = new THREE.Mesh(new THREE.PlaneGeometry(rw, verticalLen + 2 * rw), roadMat); roadV.rotation.x = -Math.PI / 2; roadV.position.set(xRoad, roadY, 0); root.add(roadV);
    // Explicit broken white lane marks preserve clear dashed center lines on all road runs.
    for (let p = -35; p <= 35; p += 7) {
      box(root, [2.8, .025, .14], [p, roadY + .015, zRoad], standard(0xf4f5f2));
      box(root, [.14, .025, 2.8], [xRoad, roadY + .015, p], standard(0xf4f5f2));
    }
    box(root, [horizontalLen, .18, .22], [0, sidewalkY - .02, sign * halfD], curbMat);
    box(root, [.22, .18, verticalLen], [sign * halfW, sidewalkY - .02, 0], curbMat);
  }

  // 22 square white palm planters around the four sidewalks.
  const palmPositions = [];
  for (let i = 0; i < 6; i++) { const x = -25 + i * 10; palmPositions.push([x, -halfD - 2.25], [x, halfD + 2.25]); }
  for (let i = 0; i < 5; i++) { const z = -24 + i * 12; palmPositions.push([-halfW - 2.25, z], [halfW + 2.25, z]); }
  const planterGeo = new THREE.BoxGeometry(1.45, .34, 1.45), planterMat = standard(0xf0eee7), soilMat = standard(0x44392b);
  const trunkGeo = new THREE.CylinderGeometry(.12, .2, 4.6, 8), trunkMat = standard(COLORS.palmTrunk);
  const frondGeo = new THREE.ConeGeometry(.18, 3.4, 7, 1); frondGeo.translate(0, 1.7, 0);
  const frondMat = standard(COLORS.palmLeaf, .76, { side: THREE.DoubleSide });
  const planters = new THREE.InstancedMesh(planterGeo, planterMat, palmPositions.length); const soils = new THREE.InstancedMesh(new THREE.BoxGeometry(1.22, .08, 1.22), soilMat, palmPositions.length); const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, palmPositions.length); const fronds = new THREE.InstancedMesh(frondGeo, frondMat, palmPositions.length * 9);
  const dummy = new THREE.Object3D();
  palmPositions.forEach(([x, z], i) => {
    dummy.position.set(x, .17, z); dummy.updateMatrix(); planters.setMatrixAt(i, dummy.matrix);
    dummy.position.set(x, .37, z); dummy.updateMatrix(); soils.setMatrixAt(i, dummy.matrix);
    dummy.position.set(x, 2.75, z); dummy.updateMatrix(); trunks.setMatrixAt(i, dummy.matrix);
    for (let f = 0; f < 9; f++) {
      const angle = f * Math.PI * 2 / 9, lean = .28 + .1 * (f % 3);
      dummy.position.set(x + Math.cos(angle) * .36, 4.95, z + Math.sin(angle) * .36); dummy.rotation.set(Math.sin(angle) * lean, angle, -Math.cos(angle) * lean); dummy.scale.set(1, .72 + (f % 3) * .08, 1); dummy.updateMatrix(); fronds.setMatrixAt(i * 9 + f, dummy.matrix);
    }
  });
  for (const m of [planters, soils, trunks, fronds]) { m.castShadow = true; m.receiveShadow = true; root.add(m); }
  planters.instanceMatrix.needsUpdate = soils.instanceMatrix.needsUpdate = trunks.instanceMatrix.needsUpdate = fronds.instanceMatrix.needsUpdate = true;
  // Tropical planting pockets near the cafe and restaurant frontage.
  const leafMat = standard(0x39833b), leafGeo = new THREE.SphereGeometry(.42, 9, 7);
  for (const [x, z] of [[-28, 23], [-25, 23], [-21, 23], [-17, 23], [18.2, 24.2], [28.4, 24.2], [18.3, 33.2], [28.3, 33.1]]) {
    for (let i = 0; i < 5; i++) { const leaf = new THREE.Mesh(leafGeo, leafMat); leaf.scale.set(.65, 1.25, .7); leaf.position.set(x + Math.cos(i * 1.25) * .42, .52 + (i % 2) * .2, z + Math.sin(i * 1.25) * .42); root.add(leaf); }
  }
  // Eight streetlamps, each point light controlled as one pooled source per pole.
  const poleMat = standard(0x30363a), bulbMat = new THREE.MeshStandardMaterial({ color: 0xffdfad, emissive: 0xffba61, emissiveIntensity: 0 }); nightMaterials.push(bulbMat);
  const lampPositions = [[-24, -44], [-8, -44], [9, -44], [25, -44], [-24, 44], [-7, 44], [10, 44], [25, 44]];
  for (const [x, z] of lampPositions) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.08, .13, 5.2, 8), poleMat); pole.position.set(x, 2.6, z); root.add(pole);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(.9, .09, .09), poleMat); arm.position.set(x + .35, 5.12, z); root.add(arm);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.17, 12, 8), bulbMat); bulb.position.set(x + .68, 4.98, z); root.add(bulb);
    const light = new THREE.PointLight(0xffc777, 0, 13, 2); light.position.copy(bulb.position); root.add(light); lamps.push(light);
  }
  // Concrete utility pole 27 at the southwest corner with modest overhead wires.
  const ux = -33.5, uz = 34.5;
  const utility = new THREE.Mesh(new THREE.CylinderGeometry(.24, .34, 8.5, 10), standard(0x96958d)); utility.position.set(ux, 4.25, uz); root.add(utility);
  const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 128; const ctx = canvas.getContext('2d'); ctx.fillStyle = '#78766d'; ctx.fillRect(0, 0, 256, 128); ctx.fillStyle = '#f5f0df'; ctx.font = '900 94px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('27', 128, 67);
  const numTex = new THREE.CanvasTexture(canvas); numTex.colorSpace = THREE.SRGBColorSpace;
  const marker = new THREE.Mesh(new THREE.PlaneGeometry(.78, .42), new THREE.MeshBasicMaterial({ map: numTex, side: THREE.DoubleSide })); marker.position.set(ux, 5.7, uz - .27); root.add(marker);
  for (const [a, mid, b] of [
    [[-33.5, 8.1, 34.5], [-33.5, 7.6, 10], [-33.5, 8.1, -18]],
    [[-33.5, 7.7, 34.5], [-33.5, 7.2, 10], [-33.5, 7.7, -18]],
    [[-33.5, 8.1, 34.5], [-10, 7.6, 37.5], [16, 8.1, 37.5]],
  ]) {
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), new THREE.Vector3(...mid), new THREE.Vector3(...b));
    const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, .018, 5, false), standard(0x35393a));
    root.add(wire);
  }
  function setNightIntensity(v) {
    const n = THREE.MathUtils.clamp(v, 0, 1); for (const m of nightMaterials) m.emissiveIntensity = n * 1.8; for (const l of lamps) l.intensity = n * 1.25;
  }
  function update(elapsed) {
    const dummy = new THREE.Object3D();
    palmPositions.forEach(([x, z], i) => {
      for (let f = 0; f < 9; f++) {
        const angle = f * Math.PI * 2 / 9, lean = .28 + .1 * (f % 3), sway = Math.sin(elapsed * 1.1 + i * .73 + f * .6) * .12;
        dummy.position.set(x + Math.cos(angle) * .36 + Math.cos(angle) * sway, 4.95, z + Math.sin(angle) * .36 + Math.sin(angle) * sway);
        dummy.rotation.set(Math.sin(angle) * (lean + sway * .15), angle, -Math.cos(angle) * (lean + sway * .15)); dummy.scale.set(1, .72 + (f % 3) * .08, 1); dummy.updateMatrix(); fronds.setMatrixAt(i * 9 + f, dummy.matrix);
      }
    });
    fronds.instanceMatrix.needsUpdate = true;
  }
  return { root, setNightIntensity, update };
}
