// Reachability and camera checks for the outdoor walk rig.
// Run: node scripts/walk_check.mjs
import {
  PLAYER_R, CAMERA_R, WALK_MIN_R, SHOP_APPROACH, walkBoxes,
  clampWalkPosition, outerLimit, pullCamera, easeCameraDistance, cameraHitT, treeRadius,
} from '../web/walk.js';

const GROUND_Y = 1.885;
const failures = [];
function check(name, ok, detail = '') {
  if (ok) console.log('ok  ', name);
  else {
    console.log('FAIL', name, detail);
    failures.push(name + (detail ? ' ' + detail : ''));
  }
}

function resting(x, z) {
  const p = clampWalkPosition({ x, z });
  return Math.hypot(p.x - x, p.z - z) < 0.05 ? p : null;
}

function boxCorners(s) {
  const out = [];
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    out.push([
      s.x + sx * s.hx * s.ax + sz * s.hz * s.bx,
      s.z + sx * s.hx * s.az + sz * s.hz * s.bz,
    ]);
  }
  return out;
}
function segPoint(p, q, r) {
  const vx = q[0] - p[0], vz = q[1] - p[1];
  const L2 = vx * vx + vz * vz || 1;
  let t = ((r[0] - p[0]) * vx + (r[1] - p[1]) * vz) / L2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(r[0] - (p[0] + t * vx), r[1] - (p[1] + t * vz));
}
function polyDist(a, b) {
  const ca = boxCorners(a), cb = boxCorners(b);
  let best = Infinity;
  for (let i = 0; i < 4; i++) {
    for (const p of cb) best = Math.min(best, segPoint(ca[i], ca[(i + 1) % 4], p));
    for (const p of ca) best = Math.min(best, segPoint(cb[i], cb[(i + 1) % 4], p));
  }
  return best;
}

const ids = Object.keys(SHOP_APPROACH);
console.log('player radius', PLAYER_R, 'camera radius', CAMERA_R);

let minGap = Infinity, minPair = '';
for (let i = 0; i < walkBoxes.length; i++) {
  for (let j = i + 1; j < walkBoxes.length; j++) {
    const g = polyDist(walkBoxes[i], walkBoxes[j]);
    if (g < minGap) { minGap = g; minPair = walkBoxes[i].id + '/' + walkBoxes[j].id; }
    if (g < 4) console.log('  gap', walkBoxes[i].id, walkBoxes[j].id, g.toFixed(2));
  }
}
check('building boxes do not overlap', minGap > 0.05, minPair + ' ' + minGap.toFixed(3));

for (const id of ids) {
  const shop = SHOP_APPROACH[id];
  const box = walkBoxes.find((b) => b.id === id);
  const [ex, ez] = shop.entrance;
  const [dx, dz] = shop.door;
  check(id + ' entrance is a resting pose', !!resting(ex, ez));
  const again = clampWalkPosition(clampWalkPosition({ x: ex, z: ez }));
  const once = clampWalkPosition({ x: ex, z: ez });
  check(id + ' resolve is stable', Math.hypot(again.x - once.x, again.z - once.z) < 0.01);

  const lx = (ex - box.x) * box.bx + (ez - box.z) * box.bz;
  const face = -box.hz;
  const fromFace = face - lx;
  check(id + ' porch depth 1.5–2.0 and entrance centered', shop.depth >= 1.5 && shop.depth <= 2.0 && fromFace > 0.6 && fromFace < 1.2, 'fromFace ' + fromFace.toFixed(2));
  check(id + ' porch at least 1.5 wide', shop.halfW * 2 >= 1.5, String(shop.halfW * 2));

  let diskBad = 0;
  for (let a = 0; a < 12; a++) {
    const ang = a / 12 * Math.PI * 2;
    if (!resting(ex + Math.cos(ang) * 0.32, ez + Math.sin(ang) * 0.32)) diskBad++;
  }
  check(id + ' can stand and turn on the porch', diskBad === 0, 'bad ' + diskBad);

  const outx = -box.bx, outz = -box.bz;
  let porchBad = 0, porchN = 0;
  for (let u = -shop.halfW + 0.2; u <= shop.halfW - 0.2; u += 0.35) {
    for (let v = -0.25; v <= shop.depth * 0.45; v += 0.35) {
      porchN++;
      const x = ex + box.ax * u + outx * v;
      const z = ez + box.az * u + outz * v;
      if (!resting(x, z)) porchBad++;
    }
  }
  check(id + ' porch pad is walkable', porchBad === 0, porchBad + '/' + porchN);

  for (const other of walkBoxes) {
    if (other.id === id) continue;
    const p = clampWalkPosition({ x: ex, z: ez });
    const ox = p.x - other.x, oz = p.z - other.z;
    const olx = Math.abs(ox * other.ax + oz * other.az);
    const olz = Math.abs(ox * other.bx + oz * other.bz);
    const inside = olx < other.hx + PLAYER_R - 0.05 && olz < other.hz + PLAYER_R - 0.05;
    if (inside) check(id + ' entrance outside ' + other.id, false);
  }

  const doorR = Math.hypot(dx, dz);
  const doorLim = outerLimit(dx, dz);
  check(id + ' door inside the walk ring', doorR <= doorLim + 0.02, 'r ' + doorR.toFixed(2) + ' lim ' + doorLim.toFixed(2));

  // Step into the door. The correction must stay on the porch, not the far side of the shop.
  const step = clampWalkPosition({ x: ex + box.bx * 0.8, z: ez + box.bz * 0.8 });
  const moved = Math.hypot(step.x - (ex + box.bx * 0.8), step.z - (ez + box.bz * 0.8));
  const stillNear = Math.hypot(step.x - ex, step.z - ez) < 1.4;
  check(id + ' wall push does not teleport', moved < 1.2 && stillNear, 'moved ' + moved.toFixed(2));
}

// Flood fill, then walk the path at a run with the same resolver the game uses.
const RES = 0.3;
const MIN = -21.6, MAX = 21.6;
const N = Math.ceil((MAX - MIN) / RES);
const grid = new Uint8Array(N * N);
const at = (ix, iz) => [MIN + (ix + 0.5) * RES, MIN + (iz + 0.5) * RES];
const cellOf = (x, z) => [Math.floor((x - MIN) / RES), Math.floor((z - MIN) / RES)];
for (let iz = 0; iz < N; iz++) {
  for (let ix = 0; ix < N; ix++) {
    const [x, z] = at(ix, iz);
    if (resting(x, z)) grid[iz * N + ix] = 1;
  }
}
const spawn = cellOf(0, 12);
check('spawn is walkable', grid[spawn[1] * N + spawn[0]] === 1);
const parent = new Int32Array(N * N).fill(-1);
const q = [spawn[1] * N + spawn[0]];
parent[q[0]] = q[0];
const neigh = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
for (let qi = 0; qi < q.length; qi++) {
  const id = q[qi];
  const ix = id % N, iz = (id / N) | 0;
  for (const [dx, dz] of neigh) {
    const jx = ix + dx, jz = iz + dz;
    if (jx < 0 || jz < 0 || jx >= N || jz >= N) continue;
    const j = jz * N + jx;
    if (parent[j] !== -1 || !grid[j]) continue;
    parent[j] = id;
    q.push(j);
  }
}
console.log('reachable cells', q.length);

function pathTo(x, z) {
  const [ix, iz] = cellOf(x, z);
  let id = iz * N + ix;
  if (parent[id] === -1) {
    // search a nearby reachable cell
    let best = null, bd = 1.2;
    for (let dz = -4; dz <= 4; dz++) for (let dx = -4; dx <= 4; dx++) {
      const jx = ix + dx, jz = iz + dz;
      if (jx < 0 || jz < 0 || jx >= N || jz >= N) continue;
      const j = jz * N + jx;
      if (parent[j] === -1) continue;
      const [cx, cz] = at(jx, jz);
      const d = Math.hypot(cx - x, cz - z);
      if (d < bd) { bd = d; best = j; }
    }
    if (best == null) return null;
    id = best;
  }
  const pts = [];
  const seen = new Set();
  while (!seen.has(id)) {
    seen.add(id);
    const ix2 = id % N, iz2 = (id / N) | 0;
    pts.push(at(ix2, iz2));
    if (parent[id] === id) break;
    id = parent[id];
  }
  pts.reverse();
  return pts;
}

function simulate(points) {
  let x = points[0][0], z = points[0][1];
  let worst = 0;
  let wi = 1;
  let guard = 0;
  while (wi < points.length && guard < 12000) {
    guard++;
    const tx = points[wi][0], tz = points[wi][1];
    const dx = tx - x, dz = tz - z;
    const d = Math.hypot(dx, dz);
    if (d < 0.42) { wi++; continue; }
    const step = Math.min(5.4 * 0.05, d);
    const nx = x + (dx / d) * step, nz = z + (dz / d) * step;
    const p = clampWalkPosition({ x: nx, z: nz });
    worst = Math.max(worst, Math.hypot(p.x - nx, p.z - nz));
    if (Math.hypot(p.x - x, p.z - z) < 0.015) {
      return { ok: false, worst, left: d, stuck: true, x, z };
    }
    x = p.x;
    z = p.z;
  }
  const goal = points[points.length - 1];
  const left = Math.hypot(x - goal[0], z - goal[1]);
  return { ok: wi >= points.length && left < 0.8, worst, left, x, z };
}

for (const id of ids) {
  const [ex, ez] = SHOP_APPROACH[id].entrance;
  const path = pathTo(ex, ez);
  check(id + ' reachable from spawn', !!path);
  if (!path) continue;
  // Thin the path so steering has room, but keep the ends.
  const sparse = [path[0]];
  for (let i = 2; i < path.length; i += 2) sparse.push(path[i]);
  sparse.push([ex, ez]);
  const run = simulate(sparse, id);
  check(id + ' run does not get stuck or teleport', run.ok && run.worst < 0.75,
    'ok ' + run.ok + ' worst ' + run.worst.toFixed(2) + ' left ' + (run.left || 0).toFixed(2));
  // Leave and come back: the porch pose is still valid, then a neighbor is reachable from here.
  check(id + ' re-enter pose stays on the porch', !!resting(ex, ez));
}

const ring = ['market', 'bakery', 'chapel', 'pizza', 'cake', 'fruit', 'coffee', 'market'];
for (let i = 0; i < ring.length - 1; i++) {
  const a = SHOP_APPROACH[ring[i]].entrance;
  const b = SHOP_APPROACH[ring[i + 1]].entrance;
  const path = pathTo(b[0], b[1]);
  // pathTo is from spawn. Build a path by walking spawn-free: connect via the flood parents of both, meeting at spawn.
  const pa = pathTo(a[0], a[1]);
  const pb = pathTo(b[0], b[1]);
  if (!pa || !pb) {
    check(ring[i] + ' to ' + ring[i + 1], false, 'no path');
    continue;
  }
  const joined = pa.slice().reverse().concat(pb.slice(1));
  const sparse = [joined[0]];
  for (let k = 2; k < joined.length; k += 2) sparse.push(joined[k]);
  sparse.push(joined[joined.length - 1]);
  const run = simulate(sparse);
  check(ring[i] + ' to ' + ring[i + 1] + ' without getting stuck', run.ok && run.worst < 0.85,
    'ok ' + run.ok + ' worst ' + (run.worst || 0).toFixed(2) + ' left ' + (run.left || 0).toFixed(2));
}

// Camera: into the tree, into each door, and a clear plaza view.
const treePivot = { x: 0.2, y: GROUND_Y + 1.2, z: 8.2 };
const treeDesired = { x: 0.2, y: GROUND_Y + 2.4, z: 8.2 - 8.4 };
const treeCam = pullCamera(treePivot, treeDesired, GROUND_Y);
const treeR = Math.hypot(treeCam.x - 0.281, treeCam.z);
const treeSurface = treeRadius(treeCam.y, GROUND_Y);
check('camera stays outside the tapered tree surface', treeR >= treeSurface - 0.02,
  'r ' + treeR.toFixed(3) + ' surface ' + treeSurface.toFixed(3) + ' z ' + treeCam.z.toFixed(2));
check('tree occlusion pulls the camera in', Math.hypot(treeCam.x - treeDesired.x, treeCam.z - treeDesired.z) > 1);

function insideBuilding(x, z, extra = 0) {
  for (const box of walkBoxes) {
    const dx = x - box.x, dz = z - box.z;
    if (Math.abs(dx * box.ax + dz * box.az) < box.hx + extra && Math.abs(dx * box.bx + dz * box.bz) < box.hz + extra) return box.id;
  }
  return null;
}

for (const id of ids) {
  const box = walkBoxes.find((b) => b.id === id);
  const [ex, ez] = SHOP_APPROACH[id].entrance;
  const pivot = { x: ex, y: GROUND_Y + 1.15, z: ez };
  const outDesired = {
    x: ex - box.bx * 7.2,
    y: GROUND_Y + 2.6,
    z: ez - box.bz * 7.2,
  };
  const outCam = pullCamera(pivot, outDesired, GROUND_Y);
  const outWall = insideBuilding(outCam.x, outCam.z, -0.02);
  const outDist = Math.hypot(outCam.x - pivot.x, outCam.z - pivot.z);
  check(id + ' outward camera stays out of every wall', !outWall && outDist > 1.05, (outWall || 'dist ' + outDist.toFixed(2)));
  // Camera on the door side of the character, 4 m toward the wall.
  const desired = { x: ex + box.bx * 4, y: GROUND_Y + 2.2, z: ez + box.bz * 4 };
  const cam = pullCamera(pivot, desired, GROUND_Y);
  const hit = insideBuilding(cam.x, cam.z, -0.02);
  check(id + ' camera stays out of the wall', !hit, hit || '');
  const core = Math.hypot(cam.x - 0.281, cam.z);
  check(id + ' door camera stays out of the tree core', core > 1.6, core.toFixed(2));
}

// Full loop: character outside the tree, camera 7 m further from the origin.
let loopBad = null;
for (let i = 0; i < 36; i++) {
  const a = i / 36 * Math.PI * 2;
  const pivot = { x: Math.cos(a) * 8.5, y: GROUND_Y + 1.2, z: Math.sin(a) * 8.5 };
  if (insideBuilding(pivot.x, pivot.z, PLAYER_R)) continue;
  const desired = { x: Math.cos(a) * 15.5, y: GROUND_Y + 3.2, z: Math.sin(a) * 15.5 };
  const cam = pullCamera(pivot, desired, GROUND_Y);
  const wall = insideBuilding(cam.x, cam.z, -0.01);
  const core = Math.hypot(cam.x - 0.281, cam.z);
  if (wall || core < 1.5) { loopBad = wall || ('tree ' + core.toFixed(2)); break; }
}
check('loop around the tree keeps the camera out of walls and the trunk', !loopBad, loopBad || '');

// The camera ray crosses the tree here. It must stop at the real (1-t)^0.82
// crown surface, not at the thinner linear cone the old code used.
let crownBad = null;
for (let i = 0; i < 72 && !crownBad; i++) {
  const a = i / 72 * Math.PI * 2;
  const dx = Math.cos(a), dz = Math.sin(a);
  const pivot = { x: 0.281 + dx * 8.5, y: GROUND_Y + 1.2, z: dz * 8.5 };
  if (insideBuilding(pivot.x, pivot.z, PLAYER_R)) continue;
  for (const rise of [0.6, 2.0, 3.6, 5.2]) {
    const desired = { x: 0.281 - dx * 7.5, y: GROUND_Y + rise, z: -dz * 7.5 };
    const cam = pullCamera(pivot, desired, GROUND_Y);
    const r = Math.hypot(cam.x - 0.281, cam.z);
    const surface = treeRadius(cam.y, GROUND_Y);
    if (surface > 0 && r < surface - 0.02) {
      crownBad = 'angle ' + i + ' rise ' + rise + ' r ' + r.toFixed(3) + ' surface ' + surface.toFixed(3);
      break;
    }
  }
}
check('crown occlusion follows the real taper at all heights', !crownBad, crownBad || '');

// A view that should stay long: from the spawn, looking south, camera behind (further south).
const openPivot = { x: 0, y: GROUND_Y + 1.1, z: 12 };
const openDesired = { x: 0.4, y: GROUND_Y + 2.6, z: 12 + 7.5 };
const openCam = pullCamera(openPivot, openDesired, GROUND_Y);
const openDrop = Math.hypot(openDesired.x - openCam.x, openDesired.y - openCam.y, openDesired.z - openCam.z);
check('open plaza view is not pulled in', openDrop < 0.35, 'drop ' + openDrop.toFixed(2));
check('open view reports no hit', cameraHitT(openPivot, openDesired, GROUND_Y) > 0.98);

// Recovery: a graze snaps in, then eases back within 0.5 s.
let shown = easeCameraDistance(8.4, 3.1, 8.4, 0.016);
check('occlusion snaps in immediately', shown < 3.2, String(shown));
for (let i = 0; i < 10; i++) shown = easeCameraDistance(shown, 8.4, 8.4, 0.05);
check('camera distance recovers within 0.5 s', shown > 7.6, shown.toFixed(2));

// Inner ring still holds the character center.
const inner = clampWalkPosition({ x: 0.2, z: 1.2 });
check('inner ring still keeps the center outside 5 m', Math.hypot(inner.x, inner.z) >= WALK_MIN_R - 0.01, Math.hypot(inner.x, inner.z).toFixed(2));

if (failures.length) {
  console.log('\n' + failures.length + ' failed');
  process.exit(1);
}
console.log('\nall checks passed');
