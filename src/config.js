import * as THREE from 'three';

export const SITE = {
  name: 'Vinson Sports Club',
  subtitle: 'Pickleball Club • Café • Office Restaurant',
  lotWidth: 60,     // X: -30 .. +30
  lotDepth: 68,     // Z: -34 .. +34
  sidewalkWidth: 4.5,
  roadWidth: 10.0,
  courtLength: 13.41,
  courtWidth: 6.10,
  kitchenDepth: 2.13,
  elevations: {
    road: -0.15,
    sidewalk: 0.0,
    slab: 0.08,
    courtSurface: 0.09,
    kitchen: 0.096,
    line: 0.104,
    stencil: 0.107,
    interior: 0.15,
  },
  bounds: {
    clubhouse: { minX: -29.5, maxX: -13.5, minZ: -33.5, maxZ: -3.5, height: 8.5 },
    vip: { minX: -10.5, maxX: 28.5, minZ: -33.5, maxZ: -19.5, wallH: 1.7, fasciaBottom: 4.6, fasciaTop: 5.7 },
    middle: { minX: -10.5, maxX: 28.5, minZ: -18.5, maxZ: -2.5, trussH: 6.2 },
    promenade: { minX: -29.0, maxX: 28.5, minZ: -2.5, maxZ: 1.5 },
    lower: { minX: -29.0, maxX: 9.0, minZ: 1.5, maxZ: 20.5, trussH: 6.2 },
    restroom: { minX: 11.0, maxX: 28.5, minZ: 1.5, maxZ: 8.0, height: 3.6 },
    kitchenBlock: { minX: 11.0, maxX: 20.5, minZ: 9.0, maxZ: 21.5, height: 4.2 },
    terracottaPavilion: { minX: 20.5, maxX: 27.0, minZ: 13.0, maxZ: 24.5, ridgeH: 5.8 },
    restaurant: { minX: 23.0, maxX: 29.5, minZ: 9.5, maxZ: 29.5, height: 3.8 },
    courtyard: { minX: 17.0, maxX: 29.5, minZ: 24.5, maxZ: 33.5, treePos: { x: 21.5, z: 25.5 } },
    cafe: { minX: -29.5, maxX: 17.0, minZ: 22.5, maxZ: 33.5, height: 4.5 },
  },
};

export const COLORS = {
  courtBlue: 0x2e6ec4,
  courtKitchenGrey: 0x8d9196,
  courtLineWhite: 0xf4f7fb,
  vipCourtBlue: 0x5b92e5,
  vipSurroundIce: 0xe8eef5,
  vipWallBlue: 0x0d63a5,
  tealBanner: 0x0e4d64,
  tealAccent: 0x16a3b5,
  trussSteel: 0x6f7782,
  trussDark: 0x262b33,
  canopyGrey: 0x3b424d,
  canopyLight: 0x9aa3af,
  corrugatedDark: 0x343a42,
  foliageGreen: 0x3d8b37,
  foliageDark: 0x276124,
  sidewalkPink: 0xc97b78,
  asphalt: 0x525760,
  creamPlaster: 0xf1ede4,
  clubhouseGrey: 0xe4e8ee,
  terracotta: 0xc85428,
  warmWood: 0xb97c46,
  darkMarble: 0x364242,
  taupeTile: 0x8e7e72,
  signYellow: 0xf6c938,
  seatBlue: 0x1d68c4,
  seatBlack: 0x1e2229,
  riserOrange: 0xb8662a,
  palmTrunk: 0x8e8374,
  palmLeaf: 0x3c8d2f,
  glassDark: 0x1e2d3b,
  warmGlow: 0xffd28a,
  ledCool: 0xf4f8ff,
};

export const COURTS = [
  // Lower row (Courts 1-4, North-South, Z = 11.0)
  { id: 'court-1', number: 1, name: 'Sân 1', row: 'lower', x: -24.25, z: 11.0, orientation: 'NS', isVIP: false, hasCanopy: false, zoneId: 'lower_courts' },
  { id: 'court-2', number: 2, name: 'Sân 2', row: 'lower', x: -14.75, z: 11.0, orientation: 'NS', isVIP: false, hasCanopy: false, zoneId: 'lower_courts' },
  { id: 'court-3', number: 3, name: 'Sân 3', row: 'lower', x: -5.25, z: 11.0, orientation: 'NS', isVIP: false, hasCanopy: true, zoneId: 'lower_courts' },
  { id: 'court-4', number: 4, name: 'Sân 4', row: 'lower', x: 4.25, z: 11.0, orientation: 'NS', isVIP: false, hasCanopy: true, zoneId: 'lower_courts' },
  // Middle row (Courts 5-8, North-South, Z = -10.5)
  { id: 'court-5', number: 5, name: 'Sân 5', row: 'middle', x: -5.625, z: -10.5, orientation: 'NS', isVIP: false, hasCanopy: true, zoneId: 'middle_courts' },
  { id: 'court-6', number: 6, name: 'Sân 6', row: 'middle', x: 4.125, z: -10.5, orientation: 'NS', isVIP: false, hasCanopy: true, zoneId: 'middle_courts' },
  { id: 'court-7', number: 7, name: 'Sân 7', row: 'middle', x: 13.875, z: -10.5, orientation: 'NS', isVIP: false, hasCanopy: true, zoneId: 'middle_courts' },
  { id: 'court-8', number: 8, name: 'Sân 8', row: 'middle', x: 23.625, z: -10.5, orientation: 'NS', isVIP: false, hasCanopy: true, zoneId: 'middle_courts' },
  // VIP row (Courts 9-10, East-West, Z = -26.5)
  { id: 'court-9', number: 9, name: 'Sân VIP 9 (Show Court)', row: 'vip', x: -0.5, z: -26.5, orientation: 'EW', isVIP: true, hasCanopy: true, zoneId: 'vip_arena' },
  { id: 'court-10', number: 10, name: 'Sân VIP 10 (Show Court)', row: 'vip', x: 17.5, z: -26.5, orientation: 'EW', isVIP: true, hasCanopy: true, zoneId: 'vip_arena' },
];

export const ZONES = {
  vip_arena: {
    id: 'vip_arena',
    tag: 'SÂN SHOW COURT VIP',
    title: 'Cụm Sân VIP 9 & 10',
    desc: 'Hai sân thi đấu trung tâm đặt theo trục Đông–Tây với vách bao xanh dương đồng bộ thương hiệu Vinson, khán đài 2 đầu và hệ mái bạt xếp kéo mở linh hoạt.',
    zone: 'Khu Đông Bắc',
    dim: '39m × 14m (2 sân 13.41m × 6.1m)',
    height: '6.2m khung giàn thép',
    area: '546 m²',
    materials: 'Mặt sân acrylic xanh periwinkle, vách xanh dương VINSON, ghế khán đài đen, mái bạt xếp.',
    focusCam: { pos: [30, 12, -37], target: [8, 1.5, -26.5] },
  },
  middle_courts: {
    id: 'middle_courts',
    tag: 'CỤM SÂN MÁI CHE',
    title: 'Cụm Sân Trung Tâm (Sân 5 – 8)',
    desc: 'Bốn sân Pickleball song song trang bị hệ giàn thép không gian, dải mái bạt xếp chống nắng mưa, dãy tủ đồ gỗ phía Bắc và đèn pha LED thi đấu ban đêm.',
    zone: 'Khu Giữa Khuôn Viên',
    dim: '39m × 16m (4 sân tiêu chuẩn)',
    height: '6.2m khung thép',
    area: '624 m²',
    materials: 'Mặt sân xanh dương, khu Kitchen xám trung tính, hàng rào lưới thép hàn 1.1m, bạt xếp.',
    focusCam: { pos: [26, 13, 6], target: [9, 1.2, -10.5] },
  },
  lower_courts: {
    id: 'lower_courts',
    tag: 'CỤM SÂN PHÍA NAM',
    title: 'Cụm Sân Chính (Sân 1 – 4)',
    desc: 'Bốn sân thi đấu nối trực tiếp với sảnh Café cổng chính, nổi bật với tường cây xanh nhân tạo phía Tây, hàng ghế xanh khán giả và bảng hiệu Vinson Sports Club.',
    zone: 'Khu Tây Nam',
    dim: '38m × 19m (4 sân tiêu chuẩn)',
    height: '6.2m cột giàn không gian',
    area: '722 m²',
    materials: 'Mặt sân xanh dương, Kitchen xám, tường tôn sóng xám, vách lá xanh & rào lưới thép.',
    focusCam: { pos: [-34, 11, 24], target: [-10, 1.2, 11] },
  },
  clubhouse: {
    id: 'clubhouse',
    tag: 'NHÀ ĐIỀU HÀNH & PRO SHOP',
    title: 'Khối Nhà 2 Tầng Clubhouse',
    desc: 'Công trình 2 tầng hiện đại mặt dựng panel sáng màu, hệ cửa sổ kính băng ngang, sảnh cầu thang kính 2 tầng và 3 giếng trời trên mái bằng.',
    zone: 'Góc Tây Bắc',
    dim: '16m × 30m',
    height: '8.5m (2 tầng)',
    area: '480 m² sàn × 2 tầng',
    materials: 'Panel trắng xám, kính phản quang khung đen, mái bằng bê tông với 3 giếng trời.',
    focusCam: { pos: [-38, 16, 12], target: [-21.5, 3.5, -18] },
  },
  cafe_frontage: {
    id: 'cafe_frontage',
    tag: 'CỔNG CHÍNH & CAFÉ VÒM CONG',
    title: 'Café Mặt Tiền & Quầy Lễ Tân',
    desc: 'Mặt tiền đường chính ấn tượng với hệ vòm bê tông giao nhau đục lỗ tròn, quầy lễ tân – bar trung tâm, góc cổng vòm Tây Nam với bồn gạch hoa và đèn mây tre.',
    zone: 'Mặt Tiền Phía Nam',
    dim: '46.5m × 11m',
    height: '4.5m',
    area: '510 m²',
    materials: 'Bê tông sơn kem, gạch bông gió, giàn lam tre thép đen, bàn ghế gỗ & đèn lồng mây.',
    focusCam: { pos: [-26, 7.5, 48], target: [-8, 2.2, 27] },
  },
  restaurant_zone: {
    id: 'restaurant_zone',
    tag: 'ẨM THỰC & SÂN VƯỜN',
    title: 'Vinson Office Restaurant & Sân Vườn',
    desc: 'Nhà hàng kính toàn phần mặt đường Đông với diềm mái đen treo dây đèn tròn ấm áp, mái ngói đất nung truyền thống và cây bóng mát lớn giữa sân hiên pergola.',
    zone: 'Góc Đông Nam',
    dim: '18.5m × 24m',
    height: '3.8m – 5.8m mái ngói',
    area: '420 m²',
    materials: 'Kính cường lực khung đen, ngói đất nung đỏ cam, lam tre gỗ, dây đèn Edison ngoài trời.',
    focusCam: { pos: [44, 10, 38], target: [23, 2.5, 22] },
  },
  restroom_block: {
    id: 'restroom_block',
    tag: 'TIỆN ÍCH VỆ SINH & THAY ĐỒ',
    title: 'Khu Vệ Sinh & Phòng Tắm Tráng',
    desc: 'Thiết kế mở tinh tế với mặt dựng đá marble xanh xám, hốc lavabo đôi mặt đá đen cùng 2 gương LED cảm ứng hình sỏi bất đối xứng và dãy phòng tắm cửa lá sách.',
    zone: 'Khu Trung Tâm Phía Đông',
    dim: '17.5m × 6.5m',
    height: '3.6m',
    area: '114 m²',
    materials: 'Gạch đá marble xám rêu & nâu taupe, tủ lavabo xanh đậm, chậu rửa đặt bàn, mái tôn sóng trắng.',
    focusCam: { pos: [20, 4.2, -3.5], target: [19.8, 1.5, 2.2] },
  },
};

export const CAMERA_PRESETS = [
  { id: 'overview', icon: '🌐', label: 'Toàn cảnh Club', pos: [48, 38, 52], target: [0, 1, 0] },
  { id: 'vip', icon: '🏆', label: 'Cụm Sân VIP 9–10', pos: [30, 12, -37], target: [8, 1.5, -26.5] },
  { id: 'middleCourts', icon: '🎾', label: 'Cụm Sân 5–8', pos: [26, 13, 6], target: [9, 1.2, -10.5] },
  { id: 'lowerCourts', icon: '🔵', label: 'Cụm Sân 1–4', pos: [-34, 11, 24], target: [-10, 1.2, 11] },
  { id: 'cafeFront', icon: '☕', label: 'Café Vòm & Cổng Chính', pos: [-26, 7.5, 48], target: [-8, 2.2, 27] },
  { id: 'restaurant', icon: '🍽️', label: 'Office Restaurant & Vườn', pos: [44, 10, 38], target: [23, 2.5, 22] },
  { id: 'clubhouse', icon: '🏢', label: 'Clubhouse 2 Tầng', pos: [-38, 16, 12], target: [-21.5, 3.5, -18] },
  { id: 'restroom', icon: '🚿', label: 'Khu Lavabo & Tắm', pos: [20, 4.2, -3.5], target: [19.8, 1.5, 2.2] },
  { id: 'nightStreet', icon: '🌙', label: 'Góc Phố Đêm Vinson', pos: [-40, 5.5, 44], target: [-16, 2.5, 22] },
];

export const WEATHER_MODES = {
  day: { id: 'day', label: 'Ban ngày', icon: '☀️' },
  sunset: { id: 'sunset', label: 'Hoàng hôn', icon: '🌇' },
  night: { id: 'night', label: 'Ban đêm', icon: '🌙' },
  rain: { id: 'rain', label: 'Mưa rào', icon: '🌧️' },
};

const _texCache = new Map();

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function drawPaddleEmblem(ctx, cx, cy, size, fg, accent) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.35);
  // Paddle head
  ctx.fillStyle = accent;
  ctx.strokeStyle = fg;
  ctx.lineWidth = Math.max(2, size * 0.06);
  ctx.beginPath();
  ctx.roundRect(-size * 0.34, -size * 0.48, size * 0.68, size * 0.72, size * 0.16);
  ctx.fill();
  ctx.stroke();
  // Mountain silhouette inside paddle
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.moveTo(-size * 0.24, size * 0.12);
  ctx.lineTo(-size * 0.06, -size * 0.18);
  ctx.lineTo(size * 0.06, -0.02 * size);
  ctx.lineTo(size * 0.16, -size * 0.14);
  ctx.lineTo(size * 0.25, size * 0.12);
  ctx.closePath();
  ctx.fill();
  // Handle
  ctx.fillStyle = fg;
  ctx.fillRect(-size * 0.08, size * 0.24, size * 0.16, size * 0.28);
  // Ball next to paddle
  ctx.beginPath();
  ctx.arc(size * 0.36, size * 0.08, size * 0.15, 0, Math.PI * 2);
  ctx.fillStyle = fg;
  ctx.fill();
  ctx.restore();
}

export function createVinsonLogoTexture({
  bg = '#0e4d64',
  fg = '#ffffff',
  accent = '#22b8cf',
  subtitle = '— SPORTS CLUB —',
  width = 1024,
  height = 384,
  layout = 'horizontal',
} = {}) {
  const key = `logo:${bg}:${fg}:${accent}:${subtitle}:${width}:${height}:${layout}`;
  if (_texCache.has(key)) return _texCache.get(key);

  const canvas = makeCanvas(width, height);
  const ctx = canvas.getContext('2d');

  if (bg !== 'transparent') {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);
  }

  if (layout === 'vertical') {
    drawPaddleEmblem(ctx, width * 0.5, height * 0.3, Math.min(width, height) * 0.42, fg, accent);
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 ${Math.round(height * 0.22)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillText('VINSON', width * 0.5, height * 0.68);
    ctx.font = `700 ${Math.round(height * 0.085)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillText(subtitle, width * 0.5, height * 0.85);
  } else {
    drawPaddleEmblem(ctx, width * 0.2, height * 0.5, height * 0.65, fg, accent);
    ctx.fillStyle = fg;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const fontSize = Math.round(height * 0.38);
    ctx.font = `900 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
    const tx = width * 0.34;
    ctx.fillText('VINSON', tx, height * 0.44);
    // Pickleball dots inside the 'O' region
    ctx.fillStyle = bg === 'transparent' ? accent : bg;
    const oX = tx + fontSize * 2.52;
    const oY = height * 0.43;
    for (const [dx, dy] of [[-5, -5], [5, -5], [0, 2], [-5, 7], [5, 7]]) {
      ctx.beginPath();
      ctx.arc(oX + dx * (height / 384), oY + dy * (height / 384), 2.5 * (height / 384), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = fg;
    ctx.font = `700 ${Math.round(height * 0.14)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillText(subtitle, tx + fontSize * 0.15, height * 0.74);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  _texCache.set(key, tex);
  return tex;
}


export function createCourtStencilTexture(text = 'VINSON') {
  const key = `stencil:${text}`;
  if (_texCache.has(key)) return _texCache.get(key);
  const canvas = makeCanvas(512, 128);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 512, 128);
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = '900 84px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 66);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  _texCache.set(key, tex);
  return tex;
}


export function createNumberSignTexture(num, isVIP = false) {
  const key = `num:${num}:${isVIP}`;
  if (_texCache.has(key)) return _texCache.get(key);
  const canvas = makeCanvas(128, 128);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = isVIP ? '#0d63a5' : '#f6c938';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = isVIP ? '#ffffff' : '#1d2430';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 116, 116);
  ctx.fillStyle = isVIP ? '#ffffff' : '#18202c';
  ctx.font = '900 72px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(num), 64, 68);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  _texCache.set(key, tex);
  return tex;
}


export function createSidewalkTileTexture() {
  const key = 'sidewalk';
  if (_texCache.has(key)) return _texCache.get(key);
  const canvas = makeCanvas(256, 256);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#c87774';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#df9e9a';
  ctx.lineWidth = 3;
  const step = 64;
  for (let x = 0; x < 256; x += step) {
    for (let y = 0; y < 256; y += step) {
      ctx.strokeRect(x + 2, y + 2, step - 4, step - 4);
      ctx.beginPath();
      ctx.arc(x + step / 2, y + step / 2, step * 0.24, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 18);
  _texCache.set(key, tex);
  return tex;
}


export function createRoadTexture() {
  const key = 'road';
  if (_texCache.has(key)) return _texCache.get(key);
  const canvas = makeCanvas(256, 256);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#535861';
  ctx.fillRect(0, 0, 256, 256);
  // Subtle aggregate speckles
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect((i * 73) % 256, (i * 137) % 256, 2, 2);
  }
  // Dashed center line
  ctx.fillStyle = '#eef2f6';
  ctx.fillRect(124, 16, 8, 92);
  ctx.fillRect(124, 144, 8, 92);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 10);
  _texCache.set(key, tex);
  return tex;
}


export function createFoliageWallTexture() {
  const key = 'foliage';
  if (_texCache.has(key)) return _texCache.get(key);
  const canvas = makeCanvas(256, 256);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#245821';
  ctx.fillRect(0, 0, 256, 256);
  const greens = ['#2d6d29', '#3f8f35', '#57ad44', '#1d491b', '#6dc24e'];
  for (let i = 0; i < 900; i++) {
    const x = (i * 53 + (i % 7) * 19) % 256;
    const y = (i * 97 + (i % 5) * 23) % 256;
    const r = 4 + (i % 6);
    ctx.fillStyle = greens[i % greens.length];
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  _texCache.set(key, tex);
  return tex;
}


export function createCorrugatedTexture(baseHex = '#343a42') {
  const key = `corr:${baseHex}`;
  if (_texCache.has(key)) return _texCache.get(key);
  const canvas = makeCanvas(256, 64);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 64);
  for (let x = 0; x < 256; x += 16) {
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(x, 0, 6, 64);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(x + 8, 0, 6, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 1);
  _texCache.set(key, tex);
  return tex;
}

const _sharedLoader = new THREE.TextureLoader();

export function loadRealTexture(url, repeatX = 1, repeatY = 1, fallbackFn = null) {
  const key = `real:${url}:${repeatX}:${repeatY}`;
  if (_texCache.has(key)) return _texCache.get(key);
  const tex = _sharedLoader.load(
    url,
    (loaded) => {
      loaded.colorSpace = THREE.SRGBColorSpace;
      loaded.wrapS = THREE.RepeatWrapping;
      loaded.wrapT = THREE.RepeatWrapping;
      loaded.repeat.set(repeatX, repeatY);
      loaded.needsUpdate = true;
    },
    undefined,
    () => {
      if (fallbackFn) return fallbackFn();
    },
  );
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  _texCache.set(key, tex);
  return tex;
}

export const VR_STATIONS = [
  {
    id: 'pano-courts-night',
    name: 'Sảnh Sân Chính 1–5 (Đêm Thực Tế)',
    shortName: 'Sân 1–5 (Đêm)',
    badge: 'Thực tế Đêm',
    panoUrl: './assets/panos/pano-courts-night.webp',
    thumbUrl: './assets/panos/thumbs/pano-courts-night.webp',
    comparePanoUrl: './assets/panos/pano-courts-day.webp',
    compareLabel: 'Thực tế Ngày',
    initialYaw: -0.35,
    initialPitch: 0.04,
    minimap: { u: 0.27, v: 0.64 },
    worldPos: [-16, 1.65, 11.0],
    zoneId: 'lower_courts',
    navHotspots: [
      { targetId: 'pano-courts-day', yaw: -0.95, pitch: -0.18, label: 'Xem Sân Ban Ngày' },
      { targetId: 'pano-middle-courts', yaw: 0.28, pitch: -0.16, label: 'Đi sang Cụm Sân 6–9' },
      { targetId: 'pano-reception', yaw: 2.65, pitch: -0.15, label: 'Ra Sảnh Lễ Tân & Café' },
      { targetId: 'pano-restroom', yaw: 1.35, pitch: -0.16, label: 'Tới Khu Lavabo & Tắm' },
    ],
    infoHotspots: [
      {
        yaw: -0.55,
        pitch: 0.14,
        tag: 'ẢNH THỰC TẾ ĐỒNG NAI',
        title: 'Hệ khung giàn thép & bạt xếp kéo mở',
        desc: 'Cụm sân chính với cột giàn mạ kẽm, bảng số sân vàng 1–5, đèn pha LED thi đấu đêm và mái bạt xếp lượn sóng mở thoáng bầu trời.',
        photoUrl: './assets/photos/real-courts1to5.webp',
      },
      {
        yaw: -1.35,
        pitch: 0.05,
        tag: 'ẢNH THỰC TẾ SÂN 1',
        title: 'Khán đài ghế xanh & vách lá nhân tạo',
        desc: 'Hàng ghế xanh khán giả dọc sân số 1 sau vách chắn thấp in logo VINSON, nền sân acrylic xanh dương & kitchen xám.',
        photoUrl: './assets/photos/real-court1-night.webp',
      },
    ],
  },
  {
    id: 'pano-courts-day',
    name: 'Cụm Sân Chính Bạt Xếp (Ban Ngày Thực Tế)',
    shortName: 'Sân 1–5 (Ngày)',
    badge: 'Thực tế Ngày',
    panoUrl: './assets/panos/pano-courts-day.webp',
    thumbUrl: './assets/panos/thumbs/pano-courts-day.webp',
    comparePanoUrl: './assets/panos/pano-courts-night.webp',
    compareLabel: 'Thực tế Đêm',
    initialYaw: -0.25,
    initialPitch: 0.03,
    minimap: { u: 0.36, v: 0.64 },
    worldPos: [-10, 1.65, 11.0],
    zoneId: 'lower_courts',
    navHotspots: [
      { targetId: 'pano-courts-night', yaw: -0.85, pitch: -0.18, label: 'Chuyển Sân Ban Đêm' },
      { targetId: 'pano-middle-courts', yaw: 0.3, pitch: -0.16, label: 'Đi sang Cụm Sân 6–9' },
      { targetId: 'pano-reception', yaw: 2.8, pitch: -0.16, label: 'Ra Sảnh Café Vòm' },
    ],
    infoHotspots: [
      {
        yaw: -0.3,
        pitch: 0.1,
        tag: 'ẢNH THỰC TẾ BAN NGÀY',
        title: 'Bạt xếp xanh đậm Tân Tài & bóng nắng sân',
        desc: 'Ảnh chụp ban ngày cho thấy bạt xếp lượn sóng che nắng và chữ VINSON trắng sơn sắc nét dưới nền sân xanh.',
        photoUrl: './assets/photos/real-courts-day.webp',
      },
    ],
  },
  {
    id: 'pano-entrance',
    name: 'Cổng Chính & Café Vòm Cong',
    shortName: 'Cổng Café Vòm',
    badge: 'Thực tế + Thiết kế',
    panoUrl: './assets/panos/pano-entrance.webp',
    thumbUrl: './assets/panos/thumbs/pano-entrance.webp',
    initialYaw: 0.0,
    initialPitch: 0.05,
    minimap: { u: 0.18, v: 0.94 },
    worldPos: [-22, 1.65, 34.5],
    zoneId: 'cafe_frontage',
    navHotspots: [
      { targetId: 'pano-reception', yaw: 0.9, pitch: -0.16, label: 'Vào Quầy Lễ Tân & Bar' },
      { targetId: 'pano-courts-night', yaw: -0.35, pitch: -0.14, label: 'Vào Sảnh Sân Chính 1–5' },
      { targetId: 'pano-restaurant', yaw: 1.45, pitch: -0.15, label: 'Sang Khu Office Restaurant' },
    ],
    infoHotspots: [
      {
        yaw: 0.12,
        pitch: 0.12,
        tag: 'ẢNH THỰC TẾ MẶT TIỀN',
        title: 'Góc Cổng Vòm & Cột Điện Số 27',
        desc: 'Cổng vòm bê tông sơn kem gắn logo nổi VINSON SPORTS CLUB, bồn gạch thẻ trồng cây xanh, mành tre và 2 cờ phướn trước vỉa hè.',
        photoUrl: './assets/photos/real-entrance-night.webp',
      },
      {
        yaw: 0.72,
        pitch: 0.08,
        tag: 'PHỐI CẢNH THIẾT KẾ 3D',
        title: 'Hệ vòm cong đục lỗ & không gian Café mở',
        desc: 'Phối cảnh ban ngày thể hiện hệ vòm giao nhau đục lỗ tròn, gạch bông gió trắng, đèn lồng mây và hàng cọ hoàng gia.',
        photoUrl: './assets/photos/render-cafe.webp',
      },
    ],
  },
  {
    id: 'pano-reception',
    name: 'Sảnh Lễ Tân & Quầy Bar Café',
    shortName: 'Lễ Tân & Bar',
    badge: 'Thiết kế 3D',
    panoUrl: './assets/panos/pano-reception.webp',
    thumbUrl: './assets/panos/thumbs/pano-reception.webp',
    initialYaw: 0.05,
    initialPitch: 0.03,
    minimap: { u: 0.40, v: 0.86 },
    worldPos: [-7, 1.65, 29.0],
    zoneId: 'cafe_frontage',
    navHotspots: [
      { targetId: 'pano-entrance', yaw: -1.55, pitch: -0.16, label: 'Ra Góc Cổng Vòm Tây Nam' },
      { targetId: 'pano-courts-day', yaw: 2.95, pitch: -0.16, label: 'Vào Cụm Sân Chính' },
      { targetId: 'pano-restaurant', yaw: 1.55, pitch: -0.15, label: 'Sang Sân Vườn Restaurant' },
    ],
    infoHotspots: [
      {
        yaw: 0.0,
        pitch: 0.1,
        tag: 'PHỐI CẢNH MẶT ĐỨNG',
        title: 'Quầy Bar & Lễ Tân Trung Tâm',
        desc: 'Cổng vòm trung tâm cao đón khách trực tiếp vào quầy bar mặt đá đen – gỗ ấm cùng kệ trưng bày vợt & phụ kiện.',
        photoUrl: './assets/photos/render-aerial-cafe.webp',
      },
    ],
  },
  {
    id: 'pano-middle-courts',
    name: 'Cánh Sân 6–9 Mái Bạt Xếp & Tủ Gỗ',
    shortName: 'Sân 6–9 (Đêm)',
    badge: 'Thực tế Đêm',
    panoUrl: './assets/panos/pano-middle-courts.webp',
    thumbUrl: './assets/panos/thumbs/pano-middle-courts.webp',
    initialYaw: 0.1,
    initialPitch: 0.04,
    minimap: { u: 0.63, v: 0.36 },
    worldPos: [9, 1.65, -10.5],
    zoneId: 'middle_courts',
    navHotspots: [
      { targetId: 'pano-vip-arena', yaw: -0.25, pitch: -0.16, label: 'Vào Cụm Sân VIP 9–10' },
      { targetId: 'pano-courts-night', yaw: 2.85, pitch: -0.16, label: 'Quay lại Sân 1–5' },
      { targetId: 'pano-restroom', yaw: 1.7, pitch: -0.16, label: 'Sang Khu Vệ Sinh & Lavabo' },
    ],
    infoHotspots: [
      {
        yaw: 0.15,
        pitch: 0.12,
        tag: 'ẢNH THỰC TẾ SÂN 6–7',
        title: 'Hệ tủ đồ gỗ & bạt xếp kéo kín ban đêm',
        desc: 'Dãy tủ locker gỗ sau lưng sân 6–7 dưới mái bạt xếp xám sáng và ki-ốt bán hàng mái xéo màu trắng.',
        photoUrl: './assets/photos/real-courts6to7.webp',
      },
      {
        yaw: 1.05,
        pitch: 0.08,
        tag: 'ẢNH THỰC TẾ SÂN 8–9',
        title: 'Góc tường lá xanh & bạt xếp diềm lượn sóng',
        desc: 'Góc sân 8–9 kết hợp tường lá xanh toàn phần, đèn pha cần vươn đen và lưới rào thép 1.1m.',
        photoUrl: './assets/photos/real-courts8to9.webp',
      },
    ],
  },
  {
    id: 'pano-vip-arena',
    name: 'Cụm Sân Show Court VIP 9–10',
    shortName: 'Show Court VIP',
    badge: 'Thiết kế 3D',
    panoUrl: './assets/panos/pano-vip-arena.webp',
    thumbUrl: './assets/panos/thumbs/pano-vip-arena.webp',
    initialYaw: 0.0,
    initialPitch: 0.02,
    minimap: { u: 0.63, v: 0.16 },
    worldPos: [9, 1.65, -26.5],
    zoneId: 'vip_arena',
    navHotspots: [
      { targetId: 'pano-middle-courts', yaw: 2.95, pitch: -0.16, label: 'Ra Cụm Sân 5–8' },
      { targetId: 'pano-courts-night', yaw: 2.45, pitch: -0.15, label: 'Về Sảnh Sân Chính' },
    ],
    infoHotspots: [
      {
        yaw: 0.0,
        pitch: 0.06,
        tag: 'PHỐI CẢNH SÂN VIP',
        title: 'Đấu trường Show Court vách xanh VINSON',
        desc: '2 sân VIP đặt theo trục Đông–Tây với vách bao xanh dương, dầm biển hiệu trên cao và khán đài 2 đầu.',
        photoUrl: './assets/photos/render-vip.webp',
      },
      {
        yaw: 1.1,
        pitch: 0.14,
        tag: 'GÓC NHÌN TRÊN CAO VIP',
        title: 'Tổng thể giàn thép & mái xếp khu VIP',
        desc: 'Góc nhìn phối cảnh từ góc Đông Bắc xuống toàn bộ 2 sân VIP và 8 sân liền kề.',
        photoUrl: './assets/photos/render-aerial-vip.webp',
      },
    ],
  },
  {
    id: 'pano-restaurant',
    name: 'Vinson Office Restaurant & Sân Vườn',
    shortName: 'Office Restaurant',
    badge: 'Hoàng hôn',
    panoUrl: './assets/panos/pano-restaurant.webp',
    thumbUrl: './assets/panos/thumbs/pano-restaurant.webp',
    initialYaw: -0.2,
    initialPitch: 0.04,
    minimap: { u: 0.85, v: 0.83 },
    worldPos: [24, 1.65, 25.5],
    zoneId: 'restaurant_zone',
    navHotspots: [
      { targetId: 'pano-reception', yaw: -1.55, pitch: -0.16, label: 'Sang Quầy Lễ Tân & Café' },
      { targetId: 'pano-restroom', yaw: -0.15, pitch: -0.16, label: 'Đi lối Khu Lavabo' },
      { targetId: 'pano-entrance', yaw: -1.9, pitch: -0.15, label: 'Ra Cổng Chính Tây Nam' },
    ],
    infoHotspots: [
      {
        yaw: 0.2,
        pitch: 0.1,
        tag: 'PHỐI CẢNH RESTAURANT',
        title: 'Nhà hàng kính & dây đèn tròn ngoài trời',
        desc: 'Mặt dựng kính khung đen nhìn thẳng ra phố Đông, diềm mái đen treo dây đèn Edison và mái ngói đất nung phía sau.',
        photoUrl: './assets/photos/render-restaurant.webp',
      },
    ],
  },
  {
    id: 'pano-restroom',
    name: 'Khu Vệ Sinh Đá Marble & Lavabo Gương Sỏi',
    shortName: 'Lavabo & Tắm',
    badge: 'Thực tế Đêm',
    panoUrl: './assets/panos/pano-restroom.webp',
    thumbUrl: './assets/panos/thumbs/pano-restroom.webp',
    initialYaw: 0.0,
    initialPitch: 0.02,
    minimap: { u: 0.79, v: 0.51 },
    worldPos: [19.8, 1.65, 1.0],
    zoneId: 'restroom_block',
    navHotspots: [
      { targetId: 'pano-courts-night', yaw: 2.35, pitch: -0.16, label: 'Ra Sảnh Sân 1–5' },
      { targetId: 'pano-middle-courts', yaw: -2.5, pitch: -0.16, label: 'Sang Sân 6–9' },
      { targetId: 'pano-restaurant', yaw: 1.5, pitch: -0.16, label: 'Xuống Office Restaurant' },
    ],
    infoHotspots: [
      {
        yaw: 0.0,
        pitch: 0.05,
        tag: 'ẢNH THỰC TẾ LAVABO',
        title: 'Hốc rửa tay mở & 2 gương LED hình sỏi',
        desc: 'Gạch nâu taupe, tủ xanh xám mặt đá đen vân mây, chậu rửa đặt bàn với vòi đồng mờ và 2 gương LED cảm ứng bất đối xứng.',
        photoUrl: './assets/photos/real-lavabo.webp',
      },
      {
        yaw: 0.9,
        pitch: 0.04,
        tag: 'ẢNH THỰC TẾ HÀNH LANG',
        title: 'Mặt dựng đá marble xanh rêu & cửa phòng tắm',
        desc: 'Hệ cửa nhôm kính mờ lá sách dưới diềm mái tôn sóng trắng sạch sẽ, thông thoáng.',
        photoUrl: './assets/photos/real-restroom-ext.webp',
      },
    ],
  },
];

export const COMPARE_PAIRS = [
  {
    id: 'cafe',
    title: 'Mặt tiền Cổng Vòm & Café',
    leftLabel: 'Phối cảnh Thiết kế 3D',
    leftUrl: './assets/photos/render-cafe.webp',
    rightLabel: 'Thực tế Đêm (Đồng Nai)',
    rightUrl: './assets/photos/real-entrance-night.webp',
  },
  {
    id: 'courts-hall',
    title: 'Không gian Cụm Sân Chính',
    leftLabel: 'Phối cảnh Ban Ngày',
    leftUrl: './assets/photos/render-aerial-cafe.webp',
    rightLabel: 'Thực tế Vận Hành Đêm',
    rightUrl: './assets/photos/real-courts1to5.webp',
  },
  {
    id: 'day-night',
    title: 'Sân Pickleball Ngày ↔ Đêm (Thực tế)',
    leftLabel: 'Thực tế Ban Ngày',
    leftUrl: './assets/photos/real-courts-day.webp',
    rightLabel: 'Thực tế Ban Đêm',
    rightUrl: './assets/photos/real-court1-night.webp',
  },
  {
    id: 'vip-wing',
    title: 'Sân VIP Thiết kế ↔ Cánh Sân 6–9 Thực tế',
    leftLabel: 'Thiết kế Show Court VIP',
    leftUrl: './assets/photos/render-vip.webp',
    rightLabel: 'Thực tế Cánh Sân 6–7',
    rightUrl: './assets/photos/real-courts6to7.webp',
  },
];
