// Walk collision and third-person camera occlusion.
//
// Building boxes are the visible wall footprints (oriented, not the old
// axis-aligned shells), measured from the exported town mesh after the same
// recenter main.js applies at load, plus 0.12 m for quoins and door leaves.
// Porch entrances sit in the middle of the walkable pad in front of each door.
//
// installTreeCuts hides two cake-shop door firs and two north planters.
// Those meshes never had walk colliders, so there is nothing to delete.
// The coffee door planter is left uncollided because its pot sits in the porch.

export const PLAYER_R = 0.4;
export const CAMERA_R = 0.22;
export const WALK_MIN_R = 5;
export const WALK_MAX_R = 20;

// Local +X is `a`, local +Y (into the building, away from the porch) is `b`.
export const walkBoxes = [
  { id: 'chapel', x: 15.4699, z: -14.4403, hx: 4.5202, hz: 4.4801, ax: 0.997564, az: 0.069756, bx: 0.069756, bz: -0.997564 },
  { id: 'market', x: -4.1191, z: -14.5999, hx: 4.0201, hz: 3.6201, ax: 0.99863, az: 0.052336, bx: 0.052336, bz: -0.99863 },
  { id: 'bakery', x: 5.2809, z: -15.3, hx: 3.8701, hz: 3.5701, ax: 0.997564, az: -0.069756, bx: -0.069756, bz: -0.997564 },
  { id: 'coffee', x: -15.019, z: -8, hx: 3.92, hz: 3.5201, ax: 0.906308, az: -0.422618, bx: -0.422618, bz: -0.906308 },
  { id: 'pizza', x: 18.081, z: -4, hx: 3.9204, hz: 3.7201, ax: 0.529919, az: 0.848048, bx: 0.848048, bz: -0.529919 },
  { id: 'cake', x: 18.6811, z: 4.5, hx: 3.7202, hz: 3.5199, ax: 0.669131, az: 0.743145, bx: 0.743145, bz: -0.669131 },
  { id: 'fruit', x: -20.0191, z: 1.4999, hx: 3.8201, hz: 3.5201, ax: 0.766044, az: -0.642788, bx: -0.642788, bz: -0.766044 },
];

// depth is the clear pad in front of the wall face; entrance is its center.
export const SHOP_APPROACH = {
  chapel: { door: [15.189, -10.42], entrance: [15.099, -9.143], depth: 1.9, halfW: 1.375 },
  market: { door: [-2.204, -11.005], entrance: [-2.252, -10.096], depth: 1.8, halfW: 1.05 },
  bakery: { door: [3.526, -11.729], entrance: [3.589, -10.821], depth: 1.8, halfW: 1.05 },
  coffee: { door: [-13.586, -4.928], entrance: [-13.201, -4.103], depth: 1.8, halfW: 1.05 },
  pizza: { door: [15.037, -2.098], entrance: [14.265, -1.615], depth: 1.8, halfW: 1.05 },
  cake: { door: [17.5, 8.255], entrance: [16.824, 8.863], depth: 1.8, halfW: 1.05 },
  fruit: { door: [-19.295, 5.318], entrance: [-18.711, 6.015], depth: 1.8, halfW: 1.05 },
};

// Benches and the fruit stall use their real footprints (about 1.86×0.66 and 2.92×1.09).
const walkSolids = [
  { x: 10.3089, z: -3.8107, hx: 0.9306, hz: 0.3305, ax: 0.355227, az: 0.93478, bx: -0.93478, bz: 0.355227 },
  { x: -10.2482, z: -3.0084, hx: 0.9306, hz: 0.33, ax: 0.274702, az: -0.961529, bx: 0.961529, bz: 0.274702 },
  { x: 6.6998, z: 8.0234, hx: 0.9306, hz: 0.3303, ax: 0.780864, az: -0.624702, bx: 0.624702, bz: 0.780864 },
  { x: -5.536, z: 8.6249, hx: 0.9306, hz: 0.3308, ax: 0.829079, az: 0.559132, bx: -0.559132, bz: 0.829079 },
  { x: -11.3879, z: 11.4245, hx: 1.4601, hz: 0.545, ax: 0.408091, az: -0.912941, bx: 0.912941, bz: 0.408091 },
];

const walkRounds = [
  { x: -8.919, z: 7.2, r: 0.38 },
  { x: 9.681, z: 6.5, r: 0.38 },
  { x: -7.519, z: -8.6, r: 0.38 },
  { x: 8.481, z: -9.2, r: 0.38 },
  { x: -14.319, z: 1, r: 0.38 },
  { x: 14.281, z: 1.5, r: 0.38 },
  { x: -10.919, z: 4.6, r: 0.42 },
  { x: 13.281, z: 3, r: 0.58 },
];

const FRUIT_DOOR = SHOP_APPROACH.fruit.door;
const FRUIT_ANG = Math.atan2(FRUIT_DOOR[1], FRUIT_DOOR[0]);
const TREE_X = 0.281;

export function outerLimit(x, z) {
  const ang = Math.atan2(z, x);
  let d = Math.abs(ang - FRUIT_ANG);
  if (d > Math.PI) d = Math.PI * 2 - d;
  const t = Math.max(0, 1 - d / 0.78);
  const smooth = t * t * (3 - 2 * t);
  return WALK_MAX_R + 1.2 * smooth;
}

function pushRound(pos, o, extra) {
  const dx = pos.x - o.x;
  const dz = pos.z - o.z;
  const dist = Math.hypot(dx, dz);
  const lim = o.r + extra;
  if (dist >= lim) return;
  const nx = dist > 1e-6 ? dx / dist : 1;
  const nz = dist > 1e-6 ? dz / dist : 0;
  pos.x = o.x + nx * lim;
  pos.z = o.z + nz * lim;
}

function pushBox(pos, box, extra) {
  const dx = pos.x - box.x;
  const dz = pos.z - box.z;
  let lx = dx * box.ax + dz * box.az;
  let lz = dx * box.bx + dz * box.bz;
  const hx = box.hx + extra;
  const hz = box.hz + extra;
  if (Math.abs(lx) >= hx || Math.abs(lz) >= hz) return false;
  const px = hx - Math.abs(lx);
  const pz = hz - Math.abs(lz);
  if (px < pz) lx = Math.sign(lx || 1) * hx;
  else lz = Math.sign(lz || -1) * hz;
  pos.x = box.x + lx * box.ax + lz * box.bx;
  pos.z = box.z + lx * box.az + lz * box.bz;
  return true;
}

function clampRings(pos) {
  let r = Math.hypot(pos.x, pos.z);
  if (r > 1e-6 && r < WALK_MIN_R) {
    const s = WALK_MIN_R / r;
    pos.x *= s;
    pos.z *= s;
  }
  r = Math.hypot(pos.x, pos.z);
  const maxR = outerLimit(pos.x, pos.z);
  if (r > maxR) {
    const s = maxR / r;
    pos.x *= s;
    pos.z *= s;
  }
}

export function clampWalkPosition(pos) {
  for (let i = 0; i < 4; i++) {
    clampRings(pos);
    for (const o of walkRounds) pushRound(pos, o, PLAYER_R);
    for (const box of walkSolids) pushBox(pos, box, PLAYER_R);
    for (const box of walkBoxes) pushBox(pos, box, PLAYER_R);
    clampRings(pos);
  }
  return pos;
}

function insideBox(x, z, box, extra) {
  const dx = x - box.x;
  const dz = z - box.z;
  const lx = dx * box.ax + dz * box.az;
  const lz = dx * box.bx + dz * box.bz;
  return Math.abs(lx) < box.hx + extra && Math.abs(lz) < box.hz + extra;
}

function rayBox(ox, oz, dx, dz, box, extra) {
  const lx = (ox - box.x) * box.ax + (oz - box.z) * box.az;
  const lz = (ox - box.x) * box.bx + (oz - box.z) * box.bz;
  const dlx = dx * box.ax + dz * box.az;
  const dlz = dx * box.bx + dz * box.bz;
  const hx = box.hx + extra;
  const hz = box.hz + extra;
  let tmin = -Infinity;
  let tmax = Infinity;
  const slabs = [[lx, dlx, hx], [lz, dlz, hz]];
  for (let i = 0; i < slabs.length; i++) {
    const p = slabs[i][0];
    const d = slabs[i][1];
    const h = slabs[i][2];
    if (Math.abs(d) < 1e-8) {
      if (p < -h || p > h) return null;
    } else {
      let t1 = (-h - p) / d;
      let t2 = (h - p) / d;
      if (t1 > t2) {
        const s = t1;
        t1 = t2;
        t2 = s;
      }
      if (t1 > tmin) tmin = t1;
      if (t2 < tmax) tmax = t2;
      if (tmin > tmax) return null;
    }
  }
  return [tmin, tmax];
}

function prismHit(ox, oy, oz, dx, dy, dz, box, extra, y0, y1) {
  const slab = rayBox(ox, oz, dx, dz, box, extra);
  if (!slab) return null;
  let tmin = slab[0];
  let tmax = slab[1];
  if (Math.abs(dy) < 1e-8) {
    if (oy < y0 || oy > y1) return null;
  } else {
    let a = (y0 - oy) / dy;
    let b = (y1 - oy) / dy;
    if (a > b) {
      const s = a;
      a = b;
      b = s;
    }
    if (a > tmin) tmin = a;
    if (b < tmax) tmax = b;
  }
  if (tmin > tmax || tmax < 0 || tmin > 1) return null;
  return Math.max(0, tmin);
}

function treeRadius(y, groundY) {
  const yBase = groundY + 0.15;
  const yTop = groundY + 14.5;
  if (y < yBase || y > yTop) return 0;
  const t = (y - yBase) / (yTop - yBase);
  return (4.75 + CAMERA_R) * Math.pow(1 - t, 0.82) + 0.12;
}

function insideTree(x, y, z, groundY) {
  const radial = Math.hypot(x - TREE_X, z);
  return radial < treeRadius(y, groundY);
}

function coneHits(ox, oy, oz, dx, dy, dz, groundY) {
  const yBase = groundY + 0.15;
  const yTop = groundY + 14.5;
  const H = yTop - yBase;
  const Rb = 4.75 + CAMERA_R;
  const tip = 0.12;
  const kx = ox - TREE_X;
  const kz = oz;
  const slope = (Rb - tip) / H;
  const S = slope * dy;
  const C = tip + slope * (yTop - oy);
  const A = dx * dx + dz * dz - S * S;
  const B = 2 * (kx * dx + kz * dz + C * S);
  const Cq = kx * kx + kz * kz - C * C;
  const roots = [];
  if (Math.abs(A) < 1e-8) {
    if (Math.abs(B) > 1e-8) roots.push(-Cq / B);
  } else {
    const disc = B * B - 4 * A * Cq;
    if (disc < 0) return null;
    const s = Math.sqrt(disc);
    roots.push((-B - s) / (2 * A), (-B + s) / (2 * A));
  }
  let best = null;
  for (const t of roots) {
    if (t < 0 || t > 1) continue;
    const y = oy + t * dy;
    if (y < yBase - 0.05 || y > yTop + 0.05) continue;
    if (best === null || t < best) best = t;
  }
  return best;
}

// Earliest t in (0, 1] where the camera sphere would enter a wall, roof, or the tree.
export function cameraHitT(pivot, desired, groundY = 1.885) {
  const dx = desired.x - pivot.x;
  const dy = desired.y - pivot.y;
  const dz = desired.z - pivot.z;
  const dist = Math.hypot(dx, dy, dz);
  if (dist < 1e-4) return 1;
  let best = 1;
  const yStreet0 = groundY - 0.2;
  const yEave = groundY + 6.5;
  const yRoof = groundY + 13.2;
  for (const box of walkBoxes) {
    const wall = prismHit(pivot.x, pivot.y, pivot.z, dx, dy, dz, box, CAMERA_R, yStreet0, yRoof);
    if (wall !== null && wall < best) best = wall;
    const roof = prismHit(pivot.x, pivot.y, pivot.z, dx, dy, dz, box, CAMERA_R + 0.48, yEave, yRoof);
    if (roof !== null && roof < best) best = roof;
  }
  const tree = coneHits(pivot.x, pivot.y, pivot.z, dx, dy, dz, groundY);
  if (tree !== null && tree < best) best = tree;
  if (insideTree(pivot.x, pivot.y, pivot.z, groundY)) return 0;
  for (const box of walkBoxes) {
    if (insideBox(pivot.x, pivot.z, box, CAMERA_R) && pivot.y < yRoof) return 0;
  }
  return best;
}

export function pullCamera(pivot, desired, groundY = 1.885) {
  const dx = desired.x - pivot.x;
  const dy = desired.y - pivot.y;
  const dz = desired.z - pivot.z;
  const dist = Math.hypot(dx, dy, dz);
  if (dist < 1e-4) return { x: desired.x, y: desired.y, z: desired.z };
  let t = cameraHitT(pivot, desired, groundY);
  if (t < 1) t = Math.max(0, t - 0.02 / dist);
  return {
    x: pivot.x + dx * t,
    y: pivot.y + dy * t,
    z: pivot.z + dz * t,
  };
}

// Snap closed immediately. Ease back open so a graze recovers inside half a second.
export function easeCameraDistance(shown, resolved, desired, dt) {
  const target = Math.min(resolved, desired);
  if (shown == null || !Number.isFinite(shown) || target < shown - 1e-3) return target;
  const k = 1 - Math.exp(-Math.max(0, dt) / 0.12);
  return shown + (target - shown) * k;
}
