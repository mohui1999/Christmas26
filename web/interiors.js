import * as THREE from 'three';
import { SHOP_APPROACH } from './walk.js?v=20261130a';

const ROOM_W = 10;
const ROOM_D = 8;
const ROOM_H = 4.15;
const ROOM_BASE_X = 260;
const ROOM_STEP = 30;

const SHOPS = [
  { id: 'cake', en: 'CAKE SHOP', zh: '圣诞蛋糕店', theme: 'cake',
    door: SHOP_APPROACH.cake.door, entrance: SHOP_APPROACH.cake.entrance,
    wall: 0xe8c7c3, trim: 0xf6eee4, accent: 0xd98f92, floor: 'checker-pink' },
  { id: 'coffee', en: 'COFFEE', zh: '街角咖啡', theme: 'coffee',
    door: SHOP_APPROACH.coffee.door, entrance: SHOP_APPROACH.coffee.entrance,
    wall: 0x6b7562, trim: 0xd8c7a8, accent: 0xb07a4a, floor: 'wood-dark' },
  { id: 'fruit', en: 'FRESH FRUITS', zh: '水果店', theme: 'fruit',
    door: SHOP_APPROACH.fruit.door, entrance: SHOP_APPROACH.fruit.entrance,
    wall: 0xd9d0a5, trim: 0x8a663c, accent: 0x4b5c35, floor: 'wood-warm' },
  { id: 'market', en: 'MINI MARKET', zh: '便利店', theme: 'market',
    door: SHOP_APPROACH.market.door, entrance: SHOP_APPROACH.market.entrance,
    wall: 0xccd4d7, trim: 0xf0e7d8, accent: 0x7c8b93, floor: 'tile' },
  { id: 'bakery', en: 'BAKERY', zh: '手工面包', theme: 'bakery',
    door: SHOP_APPROACH.bakery.door, entrance: SHOP_APPROACH.bakery.entrance,
    wall: 0xd7b184, trim: 0xf2e6d6, accent: 0xb07a4a, floor: 'wood-warm' },
  { id: 'pizza', en: 'PIZZERIA', zh: '意大利披萨店', theme: 'pizza',
    door: SHOP_APPROACH.pizza.door, entrance: SHOP_APPROACH.pizza.entrance,
    wall: 0x8f4b3e, trim: 0xf0e4d2, accent: 0xa8322f, floor: 'checker-red' },
  { id: 'chapel', en: 'CHAPEL', zh: '圣诞小教堂', theme: 'chapel',
    door: SHOP_APPROACH.chapel.door, entrance: SHOP_APPROACH.chapel.entrance,
    wall: 0xb9c3cc, trim: 0xd8c7a8, accent: 0x3c5a78, floor: 'stone' },
];

function canvasTex(w, h, draw, repeatX = 1, repeatY = 1) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeatX !== 1 || repeatY !== 1) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
  }
  return t;
}

function woodTexture(base, line) {
  return canvasTex(512, 512, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 64) {
      g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, y, 512, 3);
      g.fillStyle = line; g.fillRect(0, y + 30, 512, 1);
      for (let i = 0; i < 8; i++) {
        g.strokeStyle = 'rgba(70,42,22,.10)'; g.beginPath();
        g.moveTo(0, y + 8 + i * 6); g.bezierCurveTo(150, y + 4 + i * 5, 340, y + 14 + i * 4, 512, y + 7 + i * 6); g.stroke();
      }
      g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect((y * 7) % 512, y, 2, 64);
    }
  }, 3, 2.4);
}

function checkerTexture(a, b, cells = 8) {
  return canvasTex(512, 512, (g) => {
    const s = 512 / cells;
    for (let y = 0; y < cells; y++) for (let x = 0; x < cells; x++) {
      g.fillStyle = (x + y) % 2 ? a : b; g.fillRect(x * s, y * s, s, s);
    }
    g.fillStyle = 'rgba(0,0,0,.08)';
    for (let i = 0; i <= cells; i++) { g.fillRect(i * s - 1, 0, 2, 512); g.fillRect(0, i * s - 1, 512, 2); }
  }, 2.4, 2);
}

function tileTexture() {
  return canvasTex(512, 512, (g) => {
    g.fillStyle = '#8d9189'; g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 128) for (let x = 0; x < 512; x += 128) {
      g.fillStyle = (x / 128 + y / 128) % 2 ? '#a5a89f' : '#969a91';
      g.fillRect(x + 4, y + 4, 120, 120);
    }
    g.strokeStyle = 'rgba(40,45,42,.25)';
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke(); }
  }, 2.5, 2);
}

const nightTexture = canvasTex(640, 340, (g) => {
  const grd = g.createLinearGradient(0, 0, 0, 340);
  grd.addColorStop(0, '#071426'); grd.addColorStop(.55, '#173654'); grd.addColorStop(1, '#7e93a2');
  g.fillStyle = grd; g.fillRect(0, 0, 640, 340);
  const moon = g.createRadialGradient(510, 78, 3, 510, 78, 50);
  moon.addColorStop(0, 'rgba(255,246,220,1)'); moon.addColorStop(.35, 'rgba(255,235,190,.8)'); moon.addColorStop(1, 'rgba(255,220,160,0)');
  g.fillStyle = moon; g.beginPath(); g.arc(510, 78, 52, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(255,255,255,.8)';
  for (let i = 0; i < 90; i++) { const x = Math.random() * 640, y = Math.random() * 230, r = Math.random() * 1.4 + .3; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); }
  g.fillStyle = '#0b1b28';
  for (let x = -20; x < 680; x += 48) {
    const h = 55 + Math.random() * 70;
    g.beginPath(); g.moveTo(x, 340); g.lineTo(x + 22, 340 - h); g.lineTo(x + 44, 340); g.fill();
  }
  g.fillStyle = 'rgba(230,242,250,.9)';
  for (let x = -10; x < 660; x += 36) { g.beginPath(); g.ellipse(x + 10, 330, 24, 8, 0, 0, 6.3); g.fill(); }
});

function signTexture(shop) {
  return canvasTex(768, 176, (g) => {
    g.fillStyle = '#141615'; g.fillRect(0, 0, 768, 176);
    g.strokeStyle = 'rgba(229,193,134,.55)'; g.lineWidth = 3; g.strokeRect(9, 9, 750, 158);
    g.textAlign = 'center';
    g.fillStyle = '#e7c891';
    g.font = '600 50px "Avenir Next", "Helvetica Neue", sans-serif';
    g.fillText(shop.en, 384, 80);
    g.fillStyle = '#e9dfcd';
    g.font = '400 28px "Songti SC", "STSong", serif';
    g.fillText(shop.zh, 384, 126);
    g.fillStyle = 'rgba(229,193,134,.8)';
    g.fillRect(300, 96, 168, 2);
  });
}

function menuTexture(accent) {
  return canvasTex(384, 512, (g) => {
    g.fillStyle = '#1d2420'; g.fillRect(0, 0, 384, 512);
    g.strokeStyle = 'rgba(235,220,190,.5)'; g.lineWidth = 4; g.strokeRect(12, 12, 360, 488);
    g.fillStyle = '#eadcc4'; g.font = '500 30px "Avenir Next", sans-serif'; g.textAlign = 'center';
    g.fillText('TODAY', 192, 66);
    g.fillStyle = accent; g.fillRect(90, 82, 204, 2);
    g.textAlign = 'left'; g.font = '400 21px "Avenir Next", sans-serif'; g.fillStyle = 'rgba(239,231,215,.85)';
    const items = ['ESPRESSO      4', 'CAPPUCCINO    3', 'LATTE         3', 'HOT CHOCOLATE 3', 'PANETTONE     5', 'COOKIE        2'];
    items.forEach((s, i) => g.fillText(s, 48, 142 + i * 46));
    g.textAlign = 'center'; g.fillStyle = 'rgba(229,193,134,.8)'; g.font = '400 17px "Avenir Next", sans-serif';
    g.fillText('WINTER 2026', 192, 470);
  });
}

function stainedTexture() {
  return canvasTex(320, 512, (g) => {
    g.fillStyle = '#14243a'; g.fillRect(0, 0, 320, 512);
    const cols = ['#2c5ca8', '#a52d36', '#d39b45', '#3f7c5d', '#6a4b8f'];
    for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) {
      g.fillStyle = cols[(x + y * 2) % cols.length]; g.globalAlpha = .85;
      g.fillRect(8 + x * 62, 8 + y * 62, 54, 54);
    }
    g.globalAlpha = 1; g.strokeStyle = '#0b0e12'; g.lineWidth = 6;
    for (let i = 0; i <= 5; i++) { g.beginPath(); g.moveTo(i * 62, 0); g.lineTo(i * 62, 512); g.stroke(); }
    for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(0, i * 62); g.lineTo(320, i * 62); g.stroke(); }
    g.fillStyle = 'rgba(255,244,215,.28)'; g.beginPath(); g.arc(160, 210, 56, 0, 6.3); g.fill();
  });
}

function starSpriteTexture() {
  return canvasTex(128, 128, (g) => {
    const grd = g.createRadialGradient(64, 64, 3, 64, 64, 62);
    grd.addColorStop(0, 'rgba(255,236,190,.95)'); grd.addColorStop(.28, 'rgba(244,203,130,.6)'); grd.addColorStop(1, 'rgba(229,193,134,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
    g.fillStyle = 'rgba(255,239,200,.95)';
    g.beginPath(); g.moveTo(64, 18); g.lineTo(72, 55); g.lineTo(110, 64); g.lineTo(72, 73); g.lineTo(64, 110); g.lineTo(56, 73); g.lineTo(18, 64); g.lineTo(56, 55); g.closePath(); g.fill();
  });
}

function cssHex(n) { return '#' + n.toString(16).padStart(6, '0'); }

function rugTexture(accent, trim) {
  return canvasTex(512, 300, (g) => {
    g.fillStyle = cssHex(accent); g.fillRect(0, 0, 512, 300);
    g.strokeStyle = cssHex(trim); g.lineWidth = 16; g.strokeRect(10, 10, 492, 280);
    g.strokeStyle = 'rgba(20,22,24,.35)'; g.lineWidth = 3; g.strokeRect(28, 28, 456, 244);
    g.strokeStyle = cssHex(trim); g.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      g.beginPath(); g.moveTo(64 + i * 64, 55); g.lineTo(64 + i * 64, 245); g.stroke();
    }
    g.fillStyle = 'rgba(255,246,228,.16)';
    for (let y = 70; y < 240; y += 42) for (let x = 70; x < 460; x += 64) {
      g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillRect(-8, -8, 16, 16); g.restore();
    }
  });
}

function winterArtTexture(variant) {
  return canvasTex(384, 260, (g) => {
    const grd = g.createLinearGradient(0, 0, 0, 260);
    grd.addColorStop(0, variant === 1 ? '#0b2035' : '#172a3d');
    grd.addColorStop(1, variant === 2 ? '#7b8f9c' : '#536b7c');
    g.fillStyle = grd; g.fillRect(0, 0, 384, 260);
    g.fillStyle = 'rgba(245,233,208,.85)'; g.beginPath(); g.arc(300, 62, 25, 0, 6.3); g.fill();
    g.fillStyle = 'rgba(255,255,255,.75)';
    for (let i = 0; i < 35; i++) { g.beginPath(); g.arc(Math.random() * 384, Math.random() * 130, Math.random() * 1.2 + .4, 0, 6.3); g.fill(); }
    g.fillStyle = '#13202a';
    for (let x = -20; x < 430; x += 52) {
      const h = 60 + ((x * 13 + variant * 31) % 80);
      g.beginPath(); g.moveTo(x, 260); g.lineTo(x + 24, 260 - h); g.lineTo(x + 48, 260); g.fill();
    }
    g.fillStyle = 'rgba(238,246,252,.85)';
    for (let x = 0; x < 400; x += 36) { g.beginPath(); g.ellipse(x, 248, 24, 7, 0, 0, 6.3); g.fill(); }
    g.strokeStyle = 'rgba(229,193,134,.75)'; g.lineWidth = 3; g.strokeRect(6, 6, 372, 248);
  });
}

const RUG_TEX = {};
const ART_TEX = [winterArtTexture(0), winterArtTexture(1), winterArtTexture(2)];

function floorTexture(kind) {
  switch (kind) {
    case 'checker-pink': return checkerTexture('#e5c8c1', '#f6eee4');
    case 'checker-red': return checkerTexture('#a64b44', '#eee2ce');
    case 'wood-dark': return woodTexture('#5a3b28', 'rgba(30,16,9,.55)');
    case 'wood-warm': return woodTexture('#8d6039', 'rgba(55,30,14,.55)');
    case 'stone': return tileTexture();
    default: return tileTexture();
  }
}

function std(color, rough = 0.85, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.02, ...extra });
}

function box(g, w, h, d, x, y, z, mat, ry = 0, rx = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.rotation.y = ry; m.rotation.x = rx;
  g.add(m); return m;
}
function cyl(g, rt, rb, h, x, y, z, mat, seg = 18, rx = 0, rz = 0) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z); m.rotation.x = rx; m.rotation.z = rz;
  g.add(m); return m;
}
function sph(g, r, x, y, z, mat, sx = 1, sy = 1, sz = 1, seg = 14) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(6, seg - 2)), mat);
  m.position.set(x, y, z); m.scale.set(sx, sy, sz);
  g.add(m); return m;
}
function plane(g, w, h, x, y, z, mat, ry = 0, rx = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(x, y, z); m.rotation.y = ry; m.rotation.x = rx;
  g.add(m); return m;
}
function contact(g, x, z, w, d, op = 0.18) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d),
    new THREE.MeshBasicMaterial({ color: 0x080a0c, transparent: true, opacity: op, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, 0.018, z); g.add(m);
}

function strandLights(g, x0, y0, z0, x1, y1, z1, n, color = 0xffc47a) {
  const m = new THREE.MeshBasicMaterial({ color, toneMapped: false });
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 0.28;
    const z = z0 + (z1 - z0) * t;
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), m);
    s.position.set(x, y, z); g.add(s);
  }
}

function garland(g, x0, x1, y, z, n = 9) {
  const green = std(0x27412c, 0.9);
  const red = std(0x9e2c2d, 0.65);
  const gold = std(0xc99a52, 0.45, { metalness: .4 });
  for (let i = 0; i <= 26; i++) {
    const t = i / 26;
    const x = x0 + (x1 - x0) * t;
    const yy = y - Math.sin(t * Math.PI) * 0.22;
    const m = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 5), green);
    m.position.set(x, yy, z); m.rotation.z = Math.PI / 2 + (i % 2 ? .2 : -.2); g.add(m);
  }
  for (let i = 0; i < n; i++) {
    const t = (i + .5) / n;
    const x = x0 + (x1 - x0) * t;
    const m = new THREE.Mesh(new THREE.SphereGeometry(i % 3 === 0 ? .08 : .055, 8, 6), i % 3 === 0 ? red : gold);
    m.position.set(x, y - Math.sin(t * Math.PI) * .22 - .12, z + .04); g.add(m);
  }
}

function wreath(g, x, y, z, scale = 1) {
  const green = std(0x27412c, .9);
  const t = new THREE.Mesh(new THREE.TorusGeometry(.38 * scale, .09 * scale, 8, 22), green);
  t.position.set(x, y, z); g.add(t);
  const red = std(0x9e2c2d, .7);
  const bow = new THREE.Mesh(new THREE.TorusGeometry(.09 * scale, .035 * scale, 6, 10), red);
  bow.position.set(x, y - .38 * scale, z + .05); bow.rotation.x = .5; g.add(bow);
}

function tinyTree(g, x, z, h, lite) {
  const trunk = std(0x4a3020, .9);
  cyl(g, .07, .10, h * .35, x, h * .18, z, trunk, 8);
  const green = std(0x234a2e, .88);
  for (let i = 0; i < 3; i++) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(h * (.28 - i * .06), h * .44, lite ? 7 : 10), green);
    m.position.set(x, h * (.34 + i * .22), z); g.add(m);
  }
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(h * .06, 0), new THREE.MeshBasicMaterial({ color: 0xf4d28d, toneMapped: false }));
  star.position.set(x, h * 1.02, z); g.add(star);
  const red = std(0xa4292a, .7);
  for (let i = 0; i < 5; i++) {
    const a = i * 2.2, r = h * .18;
    sph(g, .035, x + Math.cos(a) * r, h * (.42 + (i % 3) * .12), z + Math.sin(a) * r, red, 1, 1, 1, 8);
  }
  const giftCols = [0xa83232, 0x2f5c46, 0xd4b06a];
  for (let i = 0; i < 3; i++) {
    const gm = std(giftCols[i], .7);
    box(g, .22, .18, .2, x - .35 + i * .28, .09, z + .25, gm, i * .4);
  }
}

function counter(g, x, z, w, d, h, bodyMat, topMat, colliders) {
  box(g, w, h, d, x, h / 2, z, bodyMat);
  box(g, w + .08, .08, d + .08, x, h + .04, z, topMat);
  if (colliders) colliders.push({ x, z, hx: w / 2 + .12, hz: d / 2 + .12 });
  contact(g, x, z, w + .5, d + .4, .22);
}

function chair(g, x, z, ry, mat, seatMat) {
  box(g, .42, .06, .42, x, .46, z, seatMat, ry);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, .04, .46, .04, x + sx * .16, .23, z + sz * .16, mat, ry);
  box(g, .42, .48, .05, x, .70, z - .18, mat, ry);
}

function table(g, x, z, r, mat, topMat) {
  cyl(g, r, r, .06, x, .75, z, topMat, 20);
  cyl(g, .06, .08, .72, x, .37, z, mat, 10);
  contact(g, x, z, r * 2 + .3, r * 2 + .3, .2);
}

function shelf(g, x, z, w, h, d, ry, wood, items, colliders) {
  box(g, w, .08, d, x, .10, z, wood, ry);
  box(g, w, .08, d, x, h, z, wood, ry);
  box(g, .08, h, d, x - w / 2, h / 2, z, wood, ry);
  box(g, .08, h, d, x + w / 2, h / 2, z, wood, ry);
  box(g, w, .05, d, x, h * .42, z, wood, ry);
  box(g, w, .05, d, x, h * .72, z, wood, ry);
  const n = items(g, x, z, w, h, ry);
  if (colliders) colliders.push({ x, z, hx: Math.abs(w / 2) + .15, hz: Math.abs(d / 2) + .15 });
  return n;
}

function buildRoom(shop, index, lite, groundY) {
  const g = new THREE.Group();
  g.position.set(ROOM_BASE_X + index * ROOM_STEP, groundY, 0);
  g.visible = false;
  const colliders = [];
  const wall = std(shop.wall, .94, { side: THREE.DoubleSide });
  const trim = std(shop.trim, .85);
  const accent = std(shop.accent, .8);
  const dark = std(0x3a2a1e, .9);
  const brass = std(0xb98d4e, .35, { metalness: .55 });
  const cream = std(0xf0e6d4, .85);
  const glass = new THREE.MeshStandardMaterial({ color: 0xcfe1e4, roughness: .1, metalness: .05, transparent: true, opacity: .2, depthWrite: false });
  const floorMat = new THREE.MeshStandardMaterial({ map: floorTexture(shop.floor), roughness: .92, side: THREE.DoubleSide });
  const ctx = { g, shop, lite, wall, trim, accent, dark, brass, cream, glass, colliders };

  // floor / ceiling
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, ROOM_D), floorMat);
  fl.rotation.x = -Math.PI / 2; fl.position.y = 0.02; g.add(fl);
  const ceil = std(0x2a211a, .95, { side: THREE.DoubleSide });
  box(g, ROOM_W + .2, .18, ROOM_D + .2, 0, ROOM_H, 0, ceil);
  // walls
  box(g, ROOM_W, ROOM_H, .2, 0, ROOM_H / 2, -ROOM_D / 2, wall);
  box(g, 3.8, ROOM_H, .2, -3.05, ROOM_H / 2, ROOM_D / 2, wall);
  box(g, 3.8, ROOM_H, .2, 3.05, ROOM_H / 2, ROOM_D / 2, wall);
  box(g, 2.2, 1.35, .2, 0, 3.48, ROOM_D / 2, wall);
  box(g, .2, ROOM_H, ROOM_D, -ROOM_W / 2, ROOM_H / 2, 0, wall);
  box(g, .2, ROOM_H, ROOM_D, ROOM_W / 2, ROOM_H / 2, 0, wall);
  // baseboards and crown
  box(g, ROOM_W, .24, .06, 0, .14, -ROOM_D / 2 + .12, trim);
  box(g, ROOM_W, .16, .08, 0, ROOM_H - .18, -ROOM_D / 2 + .12, trim);
  box(g, .06, .24, ROOM_D, -ROOM_W / 2 + .12, .14, 0, trim);
  box(g, .06, .24, ROOM_D, ROOM_W / 2 - .12, .14, 0, trim);
  // ceiling beams
  for (let i = 0; i < 5; i++) box(g, ROOM_W, .12, .16, 0, ROOM_H - .16, -3 + i * 1.5, dark);
  for (let i = 0; i < 4; i++) box(g, .12, .16, ROOM_D, -3.6 + i * 2.4, ROOM_H - .17, 0, dark);

  // window on back wall
  const win = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.9), new THREE.MeshBasicMaterial({ map: nightTexture, toneMapped: false }));
  win.position.set(0, 2.38, -ROOM_D / 2 + .112); g.add(win);
  const frame = std(0xd8c7a8, .7);
  box(g, 3.9, .12, .12, 0, 3.38, -ROOM_D / 2 + .17, frame);
  box(g, 3.9, .12, .12, 0, 1.38, -ROOM_D / 2 + .17, frame);
  for (const x of [-1.86, 0, 1.86]) box(g, .09, 2.0, .12, x, 2.38, -ROOM_D / 2 + .17, frame);
  box(g, 4.1, .1, .5, 0, 1.31, -ROOM_D / 2 + .3, trim);
  // curtains
  for (const x of [-2.15, 2.15]) {
    const cur = std(shop.accent, .95, { side: THREE.DoubleSide });
    box(g, .35, 2.5, .09, x, 2.42, -ROOM_D / 2 + .24, cur);
  }
  // sign
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.3, .76), new THREE.MeshBasicMaterial({ map: signTexture(shop), toneMapped: false }));
  sign.position.set(0, 3.66, -ROOM_D / 2 + .12); g.add(sign);
  // garland & wreath
  garland(g, -4.3, 4.3, 3.28, -ROOM_D / 2 + .22, 9);
  wreath(g, 0, 2.95, -ROOM_D / 2 + .22, .85);

  // doorway / night outside
  const nightPanel = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 2.55), new THREE.MeshBasicMaterial({ map: nightTexture, toneMapped: false }));
  nightPanel.position.set(0, 1.55, ROOM_D / 2 + .07); nightPanel.rotation.y = Math.PI; g.add(nightPanel);
  box(g, .18, 2.8, .28, -1.08, 1.4, ROOM_D / 2, dark);
  box(g, .18, 2.8, .28, 1.08, 1.4, ROOM_D / 2, dark);
  box(g, 2.34, .18, .28, 0, 2.75, ROOM_D / 2, dark);
  box(g, 1.7, .08, .28, 0, 2.45, ROOM_D / 2 - .01, brass);
  // exit mat
  const mat = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.0), new THREE.MeshBasicMaterial({ color: 0x8f6d3d, transparent: true, opacity: .22, depthWrite: false }));
  mat.rotation.x = -Math.PI / 2; mat.position.set(0, .025, 3.1); g.add(mat);

  // lights
  const hemi = new THREE.HemisphereLight(0xffd8ae, 0x18212b, lite ? .62 : .55);
  g.add(hemi);
  const p1 = new THREE.PointLight(0xffc07a, lite ? 11 : 14, 13, 2);
  p1.position.set(0, 3.35, -1.4); g.add(p1);
  const p2 = new THREE.PointLight(0xffb26a, lite ? 4.5 : 6.5, 9, 2);
  p2.position.set(0, 2.75, 2.4); g.add(p2);
  // pendant shades
  for (const [x, z] of [[-1.8, -.4], [2.0, 1.2]]) {
    cyl(g, .32, .38, .28, x, 3.18, z, dark, 16);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.10, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd59a, toneMapped: false }));
    bulb.position.set(x, 3.03, z); g.add(bulb);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, 1.0, 6), dark);
    rod.position.set(x, 3.75, z); g.add(rod);
  }
  strandLights(g, -4.2, 3.95, -3.4, 4.2, 3.95, -3.4, 14);
  strandLights(g, -4.2, 3.9, 3.25, 4.2, 3.9, 3.25, 12);

  // rug
  const rugMat = new THREE.MeshStandardMaterial({ map: rugTexture(shop.accent, shop.trim), roughness: 1 });
  plane(g, 3.5, 1.95, 0, .027, .25, rugMat, 0, -Math.PI / 2);
  // winter art on side walls
  const artY = 2.35;
  for (const [side, idx] of [[-1, index % 3], [1, (index + 1) % 3]]) {
    const ax = side * (ROOM_W / 2 - .13);
    const art = new THREE.Mesh(new THREE.PlaneGeometry(1.12, .74), new THREE.MeshBasicMaterial({ map: ART_TEX[idx], toneMapped: false }));
    art.position.set(ax, artY, -.9); art.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2; g.add(art);
    box(g, .05, .88, 1.26, ax + side * .035, artY, -.9, brass);
    box(g, .03, .70, 1.08, ax + side * .06, artY, -.9, std(0x15181a, .8));
  }
  // small wall sconces
  for (const side of [-1, 1]) {
    const sx = side * (ROOM_W / 2 - .2);
    cyl(g, .08, .09, .26, sx, 2.7, 1.7, brass, 10);
    const glow = new THREE.Mesh(new THREE.SphereGeometry(.06, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffcf88, toneMapped: false }));
    glow.position.set(sx - side * .12, 2.85, 1.7); g.add(glow);
  }

  if (shop.theme === 'cake') cakeRoom(ctx);
  else if (shop.theme === 'coffee') coffeeRoom(ctx);
  else if (shop.theme === 'fruit') fruitRoom(ctx);
  else if (shop.theme === 'market') marketRoom(ctx);
  else if (shop.theme === 'bakery') bakeryRoom(ctx);
  else if (shop.theme === 'pizza') pizzaRoom(ctx);
  else chapelRoom(ctx);

  tinyTree(g, 3.85, 2.8, 1.85, lite);
  colliders.push({ x: 3.85, z: 2.8, hx: .40, hz: .40 });

  return {
    shop, group: g, colliders,
    origin: { x: g.position.x, z: g.position.z },
    spawn: { x: g.position.x, y: groundY, z: 0.6 },
    bounds: { minX: g.position.x - ROOM_W / 2 + .35, maxX: g.position.x + ROOM_W / 2 - .35, minZ: -ROOM_D / 2 + .35, maxZ: ROOM_D / 2 - .55 },
    exit: { x: g.position.x, z: ROOM_D / 2 - .45 },
  };
}

function cakeRoom(c) {
  const { g, cream, accent, brass, glass, dark, colliders } = c;
  const wood = std(0x8b5a38, .8);
  const pink = std(0xe7b8b5, .8);
  counter(g, 0, -2.95, 4.8, .72, 1.05, cream, wood, colliders);
  box(g, 3.7, .92, .58, 0, 1.62, -2.78, glass);
  for (const x of [-1.85, 1.85]) box(g, .06, .95, .6, x, 1.62, -2.78, brass);
  box(g, 3.75, .05, .06, 0, 2.08, -2.78, brass);
  // cakes in the glass case
  const cakeCols = [0xf3d7d2, 0xe7b5ad, 0xf5ead9, 0xd9a9a4];
  for (let i = 0; i < 5; i++) {
    const x = -1.35 + i * .67;
    const mat = std(cakeCols[i % 4], .7);
    cyl(g, .21, .23, .30, x, 1.30, -2.9 + (i % 2) * .12, mat, 18);
    sph(g, .20, x, 1.47, -2.9 + (i % 2) * .12, mat, 1, .36, 1, 14);
    sph(g, .045, x, 1.53, -2.9 + (i % 2) * .12, std(0xb32932, .5), 1, 1, 1, 8);
  }
  // tiered cake on the side table
  table(g, -3.45, -1.05, .62, wood, cream);
  cyl(g, .42, .45, .16, -3.45, .90, -1.05, std(0xf3e5d2, .75), 20);
  cyl(g, .32, .34, .15, -3.45, 1.04, -1.05, pink, 20);
  cyl(g, .21, .24, .14, -3.45, 1.17, -1.05, std(0xf5ead9, .7), 18);
  sph(g, .055, -3.45, 1.29, -1.05, std(0xb32932, .45), 1, 1, 1, 8);
  for (const [x, z, ry] of [[-3.45, -.45, 0], [-2.85, -1.05, Math.PI / 2]]) chair(g, x, z, ry, wood, pink);
  colliders.push({ x: -3.45, z: -1.05, hx: .85, hz: .85 });
  // wall shelves with cake boxes
  box(g, 2.6, .08, .28, -3.25, 2.25, -3.72, wood);
  box(g, 2.6, .08, .28, -3.25, 2.78, -3.72, wood);
  for (let i = 0; i < 4; i++) {
    box(g, .32, .30, .25, -4.1 + i * .55, 2.46, -3.68, [pink, cream, accent, wood][i]);
    box(g, .34, .03, .27, -4.1 + i * .55, 2.63, -3.68, brass);
  }
  // pink balloons
  for (let i = 0; i < 3; i++) {
    sph(g, .18, -1.9 + i * .42, 2.35 + (i % 2) * .22, 1.55, std([0xe7a9b0, 0xf1cfc7, 0xd98f92][i], .55), 1, 1.2, 1, 12);
    cyl(g, .008, .008, .9 + i * .2, -1.9 + i * .42, 1.72, 1.55, std(0xe5c186, .6), 4);
  }
  contact(g, -3.45, -1.05, 1.6, 1.6, .2);
}

function coffeeRoom(c) {
  const { g, cream, accent, brass, dark, colliders } = c;
  const wood = std(0x6b442b, .8);
  const copper = std(0x8b5a3c, .45, { metalness: .45 });
  counter(g, 0, -2.95, 4.9, .74, 1.08, wood, cream, colliders);
  // espresso machine
  box(g, 1.35, .62, .58, -.95, 1.45, -2.82, std(0x8b8f88, .35, { metalness: .7 }));
  box(g, 1.20, .09, .48, -.95, 1.79, -2.82, brass);
  cyl(g, .07, .07, .18, -1.38, 1.18, -2.55, brass, 8);
  cyl(g, .07, .07, .18, -.52, 1.18, -2.55, brass, 8);
  for (let i = 0; i < 3; i++) cyl(g, .07, .06, .10, -.25 + i * .16, 1.24, -2.82, cream, 12);
  cyl(g, .16, .18, .34, 1.30, 1.32, -2.84, std(0x9b9a90, .4, { metalness: .5 }), 14);
  // grinder + cups + beans
  cyl(g, .17, .20, .42, 1.85, 1.35, -2.84, copper, 14);
  box(g, .35, .16, .35, 1.85, 1.10, -2.84, wood);
  for (let i = 0; i < 4; i++) cyl(g, .055, .045, .09, .55 + i * .20, 1.20, -2.65, cream, 12);
  // menu board on right wall
  const menu = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.75), new THREE.MeshBasicMaterial({ map: menuTexture('#e5c186'), toneMapped: false }));
  menu.position.set(4.88, 2.38, -1.4); menu.rotation.y = -Math.PI / 2; g.add(menu);
  box(g, .08, 1.9, 1.4, 4.84, 2.38, -1.4, wood);
  // tables and chairs
  for (const [x, z] of [[-3.15, .35], [2.75, 1.02]]) {
    table(g, x, z, .55, wood, cream);
    chair(g, x - .62, z + .25, Math.PI / 2, wood, accent);
    chair(g, x + .62, z - .25, -Math.PI / 2, wood, accent);
    colliders.push({ x, z, hx: .9, hz: .9 });
  }
  // coffee sacks
  for (let i = 0; i < 3; i++) {
    sph(g, .25, 3.7 - i * .28, .25, -2.7 + i * .12, std(0x9a7044, .95), 1, 1.15, 1, 10);
    box(g, .36, .05, .36, 3.7 - i * .28, .48, -2.7 + i * .12, std(0x6c4a2e, .95));
  }
  colliders.push({ x: 3.45, z: -2.6, hx: .6, hz: .45 });
  // hanging mugs
  for (let i = 0; i < 5; i++) {
    cyl(g, .07, .055, .12, -2.6 + i * .28, 2.62, -3.72, cream, 10);
    cyl(g, .012, .012, .3, -2.6 + i * .28, 2.82, -3.72, brass, 4);
  }
  // chalkboard easel left
  const board = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.15), new THREE.MeshBasicMaterial({ map: menuTexture('#8fa878'), toneMapped: false }));
  board.position.set(-4.6, 1.05, 1.2); board.rotation.y = Math.PI / 2; board.rotation.x = -.08; g.add(board);
  box(g, .06, 1.0, .06, -4.75, .5, 1.2, dark);
  contact(g, -3.15, .35, 1.8, 1.8, .18); contact(g, 2.75, 1.02, 1.8, 1.8, .18);
}

function fruitRoom(c) {
  const { g, cream, accent, brass, dark, colliders } = c;
  const wood = std(0x8a6239, .88);
  const crate = std(0x9b7646, .9);
  const orange = std(0xd77a25, .55);
  const red = std(0xa82c2c, .55);
  const green = std(0x8a9b43, .6);
  const lemon = std(0xd9b93e, .55);
  // central island
  box(g, 3.2, .7, 1.25, 0, .38, -1.55, wood);
  box(g, 3.35, .08, 1.38, 0, .76, -1.55, cream);
  for (let i = 0; i < 3; i++) {
    box(g, .95, .28, .92, -1.05 + i * 1.05, .94, -1.55, crate);
    const cols = [orange, red, green, lemon];
    for (let k = 0; k < 8; k++) {
      const a = k * 2.4;
      sph(g, .095, -1.05 + i * 1.05 + Math.cos(a) * .27, 1.12, -1.55 + Math.sin(a) * .25, cols[(i + k) % 4], 1, 1, 1, 10);
    }
  }
  colliders.push({ x: 0, z: -1.55, hx: 1.78, hz: .82 });
  contact(g, 0, -1.55, 3.8, 1.7, .22);
  // side crates
  for (const [x, z] of [[-3.9, .6], [-3.85, -.4], [3.9, .5]]) {
    box(g, .82, .52, .82, x, .32, z, crate);
    for (let k = 0; k < 5; k++) sph(g, .09, x + Math.cos(k * 1.7) * .22, .60, z + Math.sin(k * 1.7) * .22, k % 2 ? orange : red, 1, 1, 1, 9);
    colliders.push({ x, z, hx: .55, hz: .55 });
  }
  // back shelves with baskets and preserves
  box(g, 5.4, .08, .35, 0, 2.15, -3.75, wood);
  box(g, 5.4, .08, .35, 0, 2.72, -3.75, wood);
  for (let i = 0; i < 7; i++) {
    cyl(g, .16, .12, .2, -2.4 + i * .8, 2.32, -3.72, crate, 12);
    sph(g, .12, -2.4 + i * .8, 2.44, -3.72, [orange, red, lemon][i % 3], 1, .8, 1, 9);
  }
  // scale on a small counter
  counter(g, 2.8, -2.95, 2.1, .62, 1.02, wood, cream, colliders);
  box(g, .5, .26, .5, 2.8, 1.24, -2.9, std(0x7d8a83, .4, { metalness: .4 }));
  cyl(g, .30, .30, .06, 2.8, 1.42, -2.9, brass, 18);
  // hanging baskets
  for (let i = 0; i < 3; i++) {
    cyl(g, .24, .18, .18, -2.5 + i * 2.3, 3.02, 2.8, crate, 12);
    for (let k = 0; k < 4; k++) sph(g, .07, -2.5 + i * 2.3 + Math.cos(k) * .14, 3.0, 2.8 + Math.sin(k) * .14, [green, orange][k % 2], 1, 1, 1, 8);
    cyl(g, .01, .01, .6, -2.5 + i * 2.3, 3.4, 2.8, dark, 4);
  }
  // baskets on floor
  for (const [x, z] of [[-2.3, 1.8], [2.4, 1.9]]) {
    cyl(g, .30, .24, .3, x, .18, z, crate, 14);
    for (let i = 0; i < 4; i++) sph(g, .08, x + Math.cos(i * 1.5) * .13, .34, z + Math.sin(i * 1.5) * .13, i % 2 ? orange : lemon, 1, 1, 1, 8);
  }
}

function marketRoom(c) {
  const { g, cream, accent, brass, dark, colliders } = c;
  const wood = std(0x8b8f88, .85);
  const shelfMat = std(0x6d7878, .82);
  const metal = std(0x9aa09b, .45, { metalness: .4 });
  const jarCols = [0xd9b46a, 0x9d4d3d, 0x6b8a69, 0xd8d2b5, 0x7a6a4e];
  // side shelves with jars/cans
  for (const side of [-1, 1]) {
    const x = side * 4.15;
    box(g, .34, 2.6, 5.6, x, 1.3, -.4, shelfMat);
    for (let level = 0; level < 4; level++) {
      box(g, .55, .06, 5.3, x, .55 + level * .62, -.4, wood);
      for (let i = 0; i < 12; i++) {
        const z = -2.8 + i * .44;
        const kind = (i + level) % 3;
        if (kind === 0) cyl(g, .07, .07, .22, x - side * .15, .70 + level * .62, z, std(jarCols[(i + level) % 5], .55), 10);
        else if (kind === 1) box(g, .14, .18, .14, x - side * .15, .67 + level * .62, z, std(jarCols[(i + level) % 5], .65));
        else sph(g, .09, x - side * .15, .68 + level * .62, z, std(jarCols[(i + level) % 5], .6), 1, 1.15, 1, 10);
      }
    }
    colliders.push({ x, z: -.4, hx: .4, hz: 2.85 });
  }
  // checkout counter
  counter(g, -1.7, -2.75, 2.9, .72, 1.05, wood, dark, colliders);
  box(g, .55, .38, .45, -1.7, 1.24, -2.8, std(0x555b58, .4, { metalness: .4 }));
  box(g, .40, .16, .30, -1.7, 1.52, -2.8, std(0x20262a, .3));
  // fridge with cold glow
  box(g, 1.2, 2.4, 1.0, 3.7, 1.2, -2.95, std(0xdce4e4, .35, { metalness: .1 }));
  const fridge = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.15), new THREE.MeshBasicMaterial({ color: 0x9fd6d8, transparent: true, opacity: .55, toneMapped: false }));
  fridge.position.set(3.7, 1.25, -2.44); g.add(fridge);
  box(g, 1.25, .06, 1.1, 3.7, 2.42, -2.95, metal);
  colliders.push({ x: 3.7, z: -2.95, hx: .7, hz: .6 });
  // center display table with baskets
  box(g, 2.1, .65, 1.0, 2.3, .35, -1.3, wood);
  box(g, 2.2, .07, 1.1, 2.3, .71, -1.3, cream);
  for (let i = 0; i < 3; i++) cyl(g, .24, .18, .22, 1.6 + i * .65, .87, -1.3, std(0x9b7646, .9), 12);
  colliders.push({ x: 2.3, z: -1.3, hx: 1.2, hz: .65 });
  // hanging sign
  const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .9), new THREE.MeshBasicMaterial({ map: menuTexture('#a9c8ca'), toneMapped: false }));
  p.position.set(-4.8, 2.1, 1.5); p.rotation.y = Math.PI / 2; g.add(p);
  // baskets
  for (const [x, z] of [[-3.2, 1.7], [2.2, 1.9]]) {
    cyl(g, .32, .24, .32, x, .18, z, std(0x9b7646, .9), 14);
    for (let i = 0; i < 5; i++) box(g, .13, .12, .13, x + Math.cos(i * 1.2) * .14, .36, z + Math.sin(i * 1.2) * .14, std(jarCols[i % 5], .65));
  }
}

function bakeryRoom(c) {
  const { g, cream, accent, brass, dark, colliders } = c;
  const wood = std(0x7b4f2e, .85);
  const bread = std(0xc58a4b, .7);
  const crust = std(0x9b5a2c, .75);
  counter(g, -.8, -2.95, 4.3, .75, 1.06, wood, cream, colliders);
  // bread on counter
  for (let i = 0; i < 5; i++) {
    const x = -2.3 + i * .72;
    sph(g, .18, x, 1.28, -2.9, bread, 1.4, .7, .8, 12);
    box(g, .02, .04, .2, x, 1.32, -2.9, crust);
  }
  // brick oven at back-left
  const brick = std(0x7e4436, .95);
  box(g, 1.9, 2.0, 1.4, -3.55, 1.0, -2.9, brick);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(.72, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), brick);
  dome.position.set(-3.55, 2.0, -2.9); g.add(dome);
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(.34, 18), new THREE.MeshBasicMaterial({ color: 0xff9c4a, toneMapped: false }));
  mouth.position.set(-3.55, 1.35, -2.18); g.add(mouth);
  box(g, .7, .08, .3, -3.55, .62, -2.28, dark);
  colliders.push({ x: -3.55, z: -2.9, hx: 1.0, hz: .85 });
  // bread racks on right wall
  for (let level = 0; level < 3; level++) {
    box(g, .55, .07, 4.8, 4.15, .7 + level * .62, -.2, wood);
    for (let i = 0; i < 8; i++) {
      const z = -2.5 + i * .7;
      if (level === 1) {
        cyl(g, .055, .055, .55, 4.0, .91, z, bread, 8, 0, Math.PI / 2);
      } else {
        sph(g, .14, 4.0, .83 + level * .62, z, bread, .9, .7, 1.4, 10);
      }
    }
  }
  box(g, .08, 2.4, 4.9, 4.42, 1.2, -.2, wood);
  colliders.push({ x: 4.35, z: -.2, hx: .35, hz: 2.5 });
  // trestle table with flour and dough
  table(g, -3.3, .65, .7, wood, cream);
  box(g, .45, .28, .4, -3.3, .92, .65, std(0xe9dfce, .95));
  for (let i = 0; i < 3; i++) sph(g, .13, -2.7 + i * .35, .82, .4 + (i % 2) * .3, std(0xf0e6d2, .8), 1.2, .6, 1, 10);
  for (let i = 0; i < 3; i++) box(g, .4, .55, .35, -4.1 + i * .5, .28, 1.8, std(0xd8c7a8, .95));
  colliders.push({ x: -3.3, z: .65, hx: .95, hz: .95 });
  // pretzels on a tray
  box(g, 1.0, .04, .5, .2, 1.12, -2.82, cream);
  for (let i = 0; i < 3; i++) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(.12, .035, 6, 12), crust);
    t.position.set(-.2 + i * .35, 1.2, -2.82); t.rotation.x = Math.PI / 2; g.add(t);
  }
  // pendant sign
  const p = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.4), new THREE.MeshBasicMaterial({ map: menuTexture('#e0b070'), toneMapped: false }));
  p.position.set(-4.85, 2.0, 1.1); p.rotation.y = Math.PI / 2; g.add(p);
}

function pizzaRoom(c) {
  const { g, cream, accent, brass, dark, colliders } = c;
  const brick = std(0x8b4d3f, .95);
  const wood = std(0x6f452b, .86);
  const red = std(0xa8322f, .7);
  // brick oven back-left
  box(g, 2.2, 1.8, 1.7, -3.3, .9, -2.9, brick);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.02, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), brick);
  dome.position.set(-3.3, 1.8, -2.9); g.add(dome);
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(.46, 20), new THREE.MeshBasicMaterial({ color: 0xff8a3c, toneMapped: false }));
  mouth.position.set(-3.3, 1.18, -2.02); g.add(mouth);
  box(g, .9, .12, .45, -3.3, .58, -2.1, dark);
  colliders.push({ x: -3.3, z: -2.9, hx: 1.2, hz: 1.0 });
  // counter right back
  counter(g, 2.1, -2.9, 3.2, .75, 1.05, wood, cream, colliders);
  for (let i = 0; i < 3; i++) {
    cyl(g, .28, .28, .06, 1.25 + i * .65, 1.18, -2.85, std(0xd8b06a, .75), 18);
    cyl(g, .22, .22, .03, 1.25 + i * .65, 1.23, -2.85, std(0xb8493c, .7), 18);
    for (let k = 0; k < 5; k++) cyl(g, .035, .035, .015, 1.25 + i * .65 + Math.cos(k * 1.3) * .12, 1.26, -2.85 + Math.sin(k * 1.3) * .12, std(0xefe3c8, .6), 6);
  }
  // pizza peel
  box(g, .06, 1.5, .06, -.8, 1.1, -2.1, wood, 0, .2);
  cyl(g, .25, .25, .04, -.95, 1.85, -2.25, std(0xb7aa93, .7), 18);
  // tables with checkered cloths
  for (const [x, z] of [[-2.55, 1.1], [2.65, .9]]) {
    table(g, x, z, .62, wood, cream);
    cyl(g, .68, .68, .04, x, .81, z, std(0xefe6d4, .9), 24);
    cyl(g, .19, .19, .06, x, .89, z, std(0x8a3a32, .7), 18);
    for (let i = 0; i < 4; i++) sph(g, .045, x + Math.cos(i) * .10, .94, z + Math.sin(i) * .10, std(0xe8d7a8, .6), 1, 1, 1, 6);
    chair(g, x - .8, z + .2, Math.PI / 2, wood, red);
    chair(g, x + .8, z - .2, -Math.PI / 2, wood, red);
    colliders.push({ x, z, hx: 1.0, hz: 1.0 });
  }
  // wine bottles on shelf
  box(g, 2.2, .08, .3, 3.0, 2.2, -3.75, wood);
  for (let i = 0; i < 5; i++) cyl(g, .06, .06, .38, 2.2 + i * .35, 2.4, -3.7, std(0x2f4a32, .4, { metalness: .2 }), 10);
  // hanging herbs
  for (let i = 0; i < 4; i++) {
    const x = -1.6 + i * .8;
    cyl(g, .01, .01, .5, x, 3.45, -1.8, dark, 4);
    const h = new THREE.Mesh(new THREE.ConeGeometry(.12, .45, 5), std(0x4b5c35, .9));
    h.position.set(x, 3.15, -1.8); g.add(h);
  }
}

function chapelRoom(c) {
  const { g, cream, accent, brass, dark, colliders } = c;
  const wood = std(0x5a3f2c, .9);
  const stone = std(0xa9aaa0, .92);
  // stained glass on back wall
  const glassMat = new THREE.MeshBasicMaterial({ map: stainedTexture(), toneMapped: false });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.3), glassMat);
  glass.position.set(0, 2.45, -ROOM_D / 2 + .12); g.add(glass);
  for (const x of [-1.22, 1.22]) box(g, .12, 3.5, .18, x, 2.45, -ROOM_D / 2 + .16, stone);
  box(g, 2.56, .12, .18, 0, 4.15, -ROOM_D / 2 + .16, stone);
  // altar
  box(g, 2.5, 1.0, .8, 0, .5, -2.75, wood);
  box(g, 2.7, .08, .9, 0, 1.04, -2.75, cream);
  box(g, 1.0, .65, .04, 0, 1.55, -3.0, brass);
  for (let i = 0; i < 3; i++) {
    cyl(g, .045, .05, .38, -1.0 + i * .45, 1.5, -2.7, cream, 10);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(.035, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffc36d, toneMapped: false }));
    flame.position.set(-1.0 + i * .45, 1.73, -2.7); g.add(flame);
  }
  colliders.push({ x: 0, z: -2.75, hx: 1.35, hz: .55 });
  // pews, leaving a central aisle
  for (const side of [-1, 1]) {
    for (let row = 0; row < 3; row++) {
      const x = side * 2.15, z = -.9 + row * 1.15;
      box(g, 1.9, .12, .5, x, .5, z, wood);
      box(g, 1.9, .62, .09, x, .82, z + .3, wood);
      for (const sx of [-1, 1]) box(g, .08, .55, .5, x + sx * .9, .3, z, wood);
      colliders.push({ x, z, hx: 1.02, hz: .32 });
      contact(g, x, z, 2.1, .8, .2);
    }
  }
  // aisle runner
  plane(g, 1.1, 4.4, 0, .03, -.5, new THREE.MeshStandardMaterial({ color: 0x6b2b2b, roughness: 1 }));
  // candles / lectern
  box(g, .55, .8, .55, -.9, .4, .9, wood);
  cyl(g, .09, .11, .16, -.9, .88, .9, brass, 10);
  // small nativity / gifts near tree
  for (let i = 0; i < 3; i++) box(g, .26, .2, .24, 2.8 + i * .3, .13, -1.4, std([0x8a3a32, 0x315545, 0xb08a52][i], .7));
  // banner
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .55), new THREE.MeshBasicMaterial({ map: signTexture({ en: 'CHAPEL', zh: '圣诞小教堂' }), toneMapped: false }));
  banner.position.set(0, 3.55, -ROOM_D / 2 + .14); g.add(banner);
}

export function initInteriors(scene, { lite = false, groundY = 1.885 } = {}) {
  const rooms = SHOPS.map((shop, i) => buildRoom(shop, i, lite, groundY));
  const root = new THREE.Group();
  root.name = 'interior-rooms';
  rooms.forEach((r) => root.add(r.group));
  scene.add(root);

  const markerGroup = new THREE.Group();
  markerGroup.name = 'shop-markers';
  markerGroup.visible = false;
  const starTex = starSpriteTexture();
  const markerMats = [];
  const markerDiamonds = [];
  for (const shop of SHOPS) {
    const mat = new THREE.SpriteMaterial({ map: starTex, color: 0xffd89a, transparent: true, opacity: .52, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending });
    const sp = new THREE.Sprite(mat);
    sp.position.set(shop.entrance[0], groundY + 3.45, shop.entrance[1]);
    sp.scale.set(2.1, 2.1, 1);
    sp.renderOrder = 40;
    sp.userData.baseY = sp.position.y;
    sp.userData.shop = shop.id;
    markerGroup.add(sp); markerMats.push(sp);

    const dm = new THREE.Mesh(
      new THREE.OctahedronGeometry(.48, 0),
      new THREE.MeshBasicMaterial({ color: 0xffdf9f, toneMapped: false, transparent: true, opacity: 1, depthTest: false })
    );
    dm.position.copy(sp.position);
    dm.scale.set(1, 1.45, 1);
    dm.renderOrder = 41;
    dm.userData.baseY = sp.position.y;
    dm.userData.shop = shop.id;
    markerGroup.add(dm); markerDiamonds.push(dm);
  }
  scene.add(markerGroup);

  let active = null;
  let visited = new Set();
  let lastActiveLights = null;

  function enter(id) {
    const room = rooms.find((r) => r.shop.id === id);
    if (!room) return null;
    rooms.forEach((r) => { r.group.visible = r.shop.id === id; });
    markerGroup.visible = false;
    active = room;
    lastActiveLights = room.group.children.filter((o) => o.isPointLight);
    return room;
  }

  function leave() {
    rooms.forEach((r) => { r.group.visible = false; });
    markerGroup.visible = true;
    active = null;
    lastActiveLights = null;
  }

  function nearest(pos) {
    let best = null, bd = 2.15;
    for (const shop of SHOPS) {
      const d = Math.hypot(pos.x - shop.entrance[0], pos.z - shop.entrance[1]);
      if (d < bd) { bd = d; best = shop; }
    }
    return best;
  }

  function collide(pos) {
    if (!active) return;
    const b = active.bounds;
    pos.x = Math.min(b.maxX, Math.max(b.minX, pos.x));
    pos.z = Math.min(b.maxZ, Math.max(b.minZ, pos.z));
    const ox = active.origin.x, oz = active.origin.z;
    for (const c of active.colliders) {
      const cx = ox + c.x, cz = oz + c.z;
      const dx = pos.x - cx, dz = pos.z - cz;
      const hx = c.hx + .18, hz = c.hz + .18;
      if (Math.abs(dx) < hx && Math.abs(dz) < hz) {
        const px = hx - Math.abs(dx);
        const pz = hz - Math.abs(dz);
        if (px < pz) pos.x = cx + Math.sign(dx || 1) * hx;
        else pos.z = cz + Math.sign(dz || 1) * hz;
      }
    }
  }

  function isNearExit(pos) {
    if (!active) return false;
    return pos.z > active.exit.z - 1.0;
  }

  function setVisited(set) {
    visited = new Set(set || []);
    for (const sp of markerMats) {
      const on = visited.has(sp.userData.shop);
      sp.material.opacity = on ? .30 : .88;
      sp.material.color.setHex(on ? 0x9fb4c8 : 0xffd89a);
    }
    for (const dm of markerDiamonds) {
      const on = visited.has(dm.userData.shop);
      dm.material.opacity = on ? .42 : 1;
      dm.material.color.setHex(on ? 0x93a9bb : 0xffdf9f);
    }
  }

  function update(dt, t) {
    for (const sp of markerMats) {
      sp.position.y = sp.userData.baseY + Math.sin(t * 1.35 + sp.userData.baseY) * .11;
      sp.material.opacity = (visited.has(sp.userData.shop) ? .16 : .52) * (.82 + Math.sin(t * 2.1 + sp.userData.baseY) * .18);
    }
    for (const dm of markerDiamonds) {
      dm.position.y = dm.userData.baseY + Math.sin(t * 1.35 + dm.userData.baseY) * .11;
      dm.rotation.y += dt * .8;
    }
    if (active && lastActiveLights) {
      const flicker = 1 + Math.sin(t * 6.2) * .025 + Math.sin(t * 2.1) * .015;
      for (const p of lastActiveLights) p.intensity = p.userData.baseIntensity ? p.userData.baseIntensity * flicker : p.intensity;
    }
  }

  return {
    shops: SHOPS, rooms, root, markerGroup,
    enter, leave, nearest, collide, isNearExit, setVisited, update,
    get active() { return active; },
    get visited() { return visited; },
  };
}
