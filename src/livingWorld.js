import * as THREE from 'three';
import { COURTS, COLORS } from './config.js';

const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.78, ...extra });
const sphere = new THREE.SphereGeometry(1, 8, 6);
const box = new THREE.BoxGeometry(1, 1, 1);
const cyl = new THREE.CylinderGeometry(0.045, 0.055, 0.42, 6);
const shirts = [0x18a7a0, 0xe36b45, 0x345e9b, 0xf0bd3f, 0xa3528a, 0x71a85b];

function character(parent, x, z, color, scale = 1, seated = false) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(scale); parent.add(g);
  const shirt = mat(color), skin = mat(0xc99470), shorts = mat(0x27313d), limbs = mat(0xb88362);
  const torso = new THREE.Mesh(box, shirt); torso.scale.set(0.32, 0.48, 0.2); torso.position.y = seated ? 0.85 : 1.08; g.add(torso);
  const head = new THREE.Mesh(sphere, skin); head.scale.set(0.14, 0.17, 0.14); head.position.set(0, seated ? 1.28 : 1.48, 0); g.add(head);
  const hips = new THREE.Mesh(box, shorts); hips.scale.set(0.3, 0.2, 0.2); hips.position.y = seated ? 0.62 : 0.78; g.add(hips);
  const limbsGroup = new THREE.Group(); limbsGroup.position.y = 0.72; g.add(limbsGroup);
  const legs = [];
  for (const side of [-1, 1]) { const leg = new THREE.Mesh(cyl, shorts); leg.position.set(side * 0.09, -0.27, 0); limbsGroup.add(leg); legs.push(leg); }
  const arms = [];
  for (const side of [-1, 1]) { const arm = new THREE.Mesh(cyl, limbs); arm.position.set(side * 0.23, 0.2, 0); arm.rotation.z = side * -0.4; g.add(arm); arms.push(arm); }
  return { group: g, legs, arms, seated };
}

function makeCar(parent, x, z, color = 0xaeb6be, scale = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(scale); parent.add(g);
  const body = new THREE.Mesh(box, mat(color, { metalness: 0.35 })); body.scale.set(3.4, 0.72, 1.55); body.position.y = 0.65; g.add(body);
  const cabin = new THREE.Mesh(box, mat(0x253541, { metalness: 0.25, roughness: 0.28 })); cabin.scale.set(1.65, 0.62, 1.28); cabin.position.set(-0.1, 1.25, 0); g.add(cabin);
  for (const wx of [-1.1, 1.1]) for (const wz of [-0.8, 0.8]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.16, 10), mat(0x17191c)); w.rotation.x = Math.PI / 2; w.position.set(wx, 0.35, wz); g.add(w); }
  const lamps = [];
  for (const side of [-1, 1]) { const h = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: 0xfff2c2 })); h.scale.set(0.1, 0.16, 0.28); h.position.set(1.73, 0.72, side * 0.48); g.add(h); lamps.push(h); const t = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: 0x8f1c20 })); t.scale.set(0.08, 0.15, 0.25); t.position.set(-1.73, 0.7, side * 0.48); g.add(t); lamps.push(t); }
  return { group: g, lamps };
}

export function buildLivingWorld(scene) {
  const root = new THREE.Group(); root.name = 'living-world'; scene.add(root);
  const active = new Set([1, 3, 6, 7, 9, 10]), players = [], balls = [];
  for (const court of COURTS.filter(c => active.has(c.number))) {
    const group = new THREE.Group(); group.position.set(court.x, 0.11, court.z); root.add(group);
    const isEW = court.orientation === 'EW';
    const sides = isEW ? [[-2.5, 0], [2.5, 0]] : [[0, -3.2], [0, 3.2]];
    const count = court.isVIP ? 4 : 2;
    for (let i = 0; i < count; i++) {
      const side = sides[i % 2], offset = i > 1 ? (i % 2 ? -0.9 : 0.9) : 0;
      const p = character(group, side[0] + (isEW ? 0 : offset), side[1] + (isEW ? offset : 0), shirts[(court.number + i) % shirts.length], 0.82);
      p.court = court; p.phase = Math.random() * Math.PI * 2; players.push(p);
      const paddle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.28, 0.045), mat(0x192d3a)); paddle.position.set(0.33, 1.02, 0.1); paddle.rotation.z = -0.35; p.group.add(paddle); p.paddle = paddle;
    }
    const net = new THREE.Mesh(box, mat(0x263d48)); net.scale.set(isEW ? 0.07 : 6.7, 0.72, isEW ? 6.2 : 0.07); net.position.y = 0.36; group.add(net);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshStandardMaterial({ color: 0xd9ff00, emissive: 0x718c00, emissiveIntensity: 0.45, roughness: 0.3 })); group.add(ball);
    balls.push({ ball, group, phase: Math.random() * Math.PI * 2, isEW });
  }
  const walkers = [];
  const paths = [ [[-27,-0.4],[27,-0.4]], [[-26,24],[-15,24],[3,26],[14,29]], [[14,7],[14,22],[21,25],[28,27]], [[-28,19],[-18,20],[-15,28]], [[-9,-1],[10,-1],[24,-1]] ];
  for (let i = 0; i < 18; i++) {
    const path = paths[i % paths.length].map(p => new THREE.Vector3(p[0] + (i % 3 - 1) * 0.45, 0, p[1] + (i % 2) * 0.55));
    const p = character(root, path[0].x, path[0].z, shirts[i % shirts.length], 0.78 + (i % 4) * 0.08);
    walkers.push({ ...p, path, segment: 0, wait: (i % 5) * 0.7, speed: 0.65 + (i % 4) * 0.12 });
  }
  const spectators = [];
  for (let i = 0; i < 26; i++) { const z = -33 + (i % 2) * 7, x = -8 + Math.floor(i / 2) * 2.7; spectators.push(character(root, x, z, shirts[i % shirts.length], 0.72, true)); }
  for (const [x,z] of [[-24,27],[-18,29],[-8,29],[1,28],[10,30],[24,22],[26,25],[26,28]]) spectators.push(character(root, x, z, shirts[(x + 40) % shirts.length], 0.72, true));
  // Five silver wagons and two small motorbikes staged along the campus edges.
  for (const [x,z,rot] of [[-27,4,Math.PI/2],[-16,4,Math.PI/2],[1,22,0],[8,22,0],[27,3,Math.PI/2]]) { const c = makeCar(root,x,z,0xb7bec5,0.92); c.group.rotation.y = rot; }
  for (const [x,z] of [[-26,15],[25,16]]) { const m = new THREE.Group(); m.position.set(x,0,z); root.add(m); const frame = new THREE.Mesh(box,mat(0x26343b)); frame.scale.set(1.15,0.28,0.38); frame.position.y=.65; m.add(frame); for(const dx of [-.42,.42]) { const w=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.12,8),mat(0x17191c)); w.rotation.x=Math.PI/2; w.position.set(dx,.2,0); m.add(w); } }
  const loop = [[-34,-39],[34,-39],[34,39],[-34,39]], moving = [];
  for (let i=0;i<5;i++) moving.push({ ...makeCar(root,0,0,[0xaab6c0,0x315c70,0x9b5540,0x424d59,0xeee7d9][i],0.86), phase:i/5 });
  let night = 0;
  return {
    root,
    setNightIntensity(v) { night = THREE.MathUtils.clamp(v,0,1); for(const car of moving) for(const lamp of car.lamps) lamp.material.color.setHex(lamp.position.x > 0 ? 0xfff4c8 : 0xff302b).multiplyScalar(0.35 + night * 2.8); },
    update(dt, elapsed) {
      for (const p of players) { const t=elapsed*2.2+p.phase, swing=Math.max(0,Math.sin(t*0.72))**8; p.group.position.y=0.02*Math.abs(Math.sin(t)); p.legs[0].rotation.x=Math.sin(t)*0.28; p.legs[1].rotation.x=-Math.sin(t)*0.28; p.arms[0].rotation.z=-0.35-swing*0.9; p.paddle.rotation.z=-0.35-swing*0.7; }
      for (const b of balls) { const t=(elapsed*0.42+b.phase/(Math.PI*2))%1, direction=t<0.5?1:-1, u=t<0.5?t*2:(1-t)*2, distance=5.5; b.ball.position.set(b.isEW?direction*(u-.5)*distance:Math.sin(b.phase)*0.8,0.45+Math.sin(u*Math.PI)*1.7,b.isEW?Math.sin(b.phase)*0.8:direction*(u-.5)*distance); }
      for (const p of walkers) { if(p.wait>0){p.wait-=dt;continue;} const target=p.path[(p.segment+1)%p.path.length], dx=target.x-p.group.position.x,dz=target.z-p.group.position.z,d=Math.hypot(dx,dz); if(d<0.18){p.segment=(p.segment+1)%p.path.length;p.wait=0.6+Math.random()*2;continue;} const step=Math.min(d,p.speed*dt);p.group.position.x+=dx/d*step;p.group.position.z+=dz/d*step;p.group.rotation.y=Math.atan2(dx,dz);const stride=elapsed*8+p.segment;p.legs[0].rotation.x=Math.sin(stride)*.55;p.legs[1].rotation.x=-Math.sin(stride)*.55; }
      const per=2*(68+60), road=[[-35,-39],[35,-39],[35,39],[-35,39]], lengths=[70,78,70,78];
      for(const c of moving){let d=((elapsed*2.7+c.phase*per)%per), seg=0;while(d>lengths[seg]){d-=lengths[seg++];}const a=road[seg],bb=road[(seg+1)%4],u=d/lengths[seg];c.group.position.set(a[0]+(bb[0]-a[0])*u,0,a[1]+(bb[1]-a[1])*u);c.group.rotation.y=Math.atan2(bb[0]-a[0],bb[1]-a[1]);}
    }
  };
}
