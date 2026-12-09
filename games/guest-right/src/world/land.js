// The land of a drum's Hollow: one function says what is where on the whole floor (9.4 km round, 3.75 km long), and
// everything else is derived from it: the ground you walk on, where trees stand, the water, the paths, and the picture of
// the far bank that hangs overhead. x is metres spinward along the floor (it wraps), z is the drum's own z (0 front, 3750 back).
//
// What is on the floor comes from the drum's profile (PROFILE.hollow; every field is in src/drums/README.md, "The Hollow").
// What a profile leaves out is Chervil's: a lake with an island, a festival green, woods at the ends, orchards, lawns and
// meadows in a slow patchwork, and a loose 170 m grid of gravel walks. With no `hollow` at all the land is Chervil's exactly.
import { noise2, clamp, smoothstep, lerp, hash2i, mod } from '../core/util.js';
import { DRUM } from '../core/drum.js';
import { PROFILE } from '../core/profile.js';
import { CALENDAR } from '../core/state.js';
import { BIOME as BIOME0, KIND_DEFAULTS, TREE_DEFAULTS, TEX_AVG, bytesOf, linOf, linRGB } from './land_kinds.js';

export const LAND = {
  R: DRUM.HOLLOW_R, C: 2 * Math.PI * DRUM.HOLLOW_R, L: DRUM.L,
  WATER: -0.35,                         // water surface, metres relative to the floor datum
  PAVILION: 170,                        // lift pavilions stand on a grid about this far apart
  PAV_Z0: 50,                           // ... with a row of them at z = 50 + 170 k
};
export const BIOME = BIOME0;
const C = LAND.C;
const HP = PROFILE.hollow || null;
// true when the drum gives no Hollow of its own: the land, water and lights are Chervil's, drawn as they always were
export const LEGACY = !HP;
const P0 = HP || {};
const S = P0.seed | 0;
const RELIEF = P0.relief !== undefined ? +P0.relief : 1;
const has = (k) => P0[k] !== undefined;
const warn = (m) => console.warn('[hollow] ' + PROFILE.id + ': ' + m);

export function wrapX(x) { return x - C * Math.floor(x / C + 0.5); }
// periodic noise in x (period C) so the land joins up round the drum
function pn(x, z, s, seed) { const u = (x / C + 0.5); const k = Math.round(C / s); const fx = u * k, xi = Math.floor(fx), t = fx - xi; const a = noise2(mod(xi, k), z / s, seed), b = noise2(mod(xi + 1, k), z / s, seed); const w = t * t * (3 - 2 * t); return a + (b - a) * w; }

// ---- kinds of ground (src/world/land_kinds.js), with the profile's changes and additions
const SURF_OF_TEX = { grass: 'grass', soil: 'grass', sand: 'sand', gravel: 'gravel', bark: 'gravel', stone: 'stone', concrete: 'stone', terrazzo: 'stone', tile: 'stone', mosaic: 'stone', planks: 'wood' };
const KN = {};                         // name -> kind
for (const n in KIND_DEFAULTS) KN[n] = Object.assign({ name: n }, KIND_DEFAULTS[n]);
{
  let next = 32;
  const PK = P0.kinds || {};
  for (const n in PK) {
    const src = PK[n] || {}, like = src.like ? KN[src.like] : null;
    if (src.like && !like) warn('kind ' + n + ' is like "' + src.like + '", which is not a kind');
    const base = KN[n] || Object.assign({ tex: 'grass', tint: [255, 255, 255] }, like || {}, { id: next++ });
    const k = Object.assign({}, base, src, { name: n, id: base.id });
    if (src.trees && !src.canopy) delete k.canopy;
    if (src.tints && !src.tint) delete k.tint; else if (src.tint && !src.tints) delete k.tints;
    KN[n] = k;
  }
}
// the walks are a kind too: their texture and tint come from PROFILE.hollow.paths
const PATHS0 = { step: 170, wander: 90, wscale: 260, skip: 0.38, width: 1.6, cover: 2.6, tex: 'gravel', tint: [235, 222, 200], lamps: 0.3, axis: true, round: true, z0: 50, edge: null };
const PP = P0.paths === false || P0.paths === null ? null : Object.assign({}, PATHS0, P0.paths || {});
if (PP) {
  if (P0.paths && P0.paths.width !== undefined && P0.paths.cover === undefined) PP.cover = PP.width * 1.625;
  KN.path = Object.assign({}, KN.path, { tex: PP.tex, tint: bytesOf(PP.tint, [235, 222, 200]) });
  if (P0.paths && P0.paths.surf) KN.path.surf = P0.paths.surf; else if (P0.paths && P0.paths.tex) KN.path.surf = SURF_OF_TEX[PP.tex] || 'gravel';
}
const KB = [];                          // id -> kind
for (const n in KN) {
  const k = KN[n];
  k.tint = bytesOf(k.tint, [255, 255, 255]);
  if (k.tints) k.tints = k.tints.map((t) => bytesOf(t, [255, 255, 255]));
  if (k.strips) k.strips = Object.assign({ w: 14, along: 'x', len: 60, gap: 0, gapTint: [150, 120, 95] }, k.strips, k.strips.patch ? { w: k.strips.patch, len: k.strips.patch } : {});
  if (k.strips) k.strips.gapTint = bytesOf(k.strips.gapTint, [150, 120, 95]);
  if (!k.size) k.size = [0.9, 0.7];
  if (k.cover === undefined) k.cover = 0.8;
  if (!k.surf) k.surf = SURF_OF_TEX[k.tex] || 'grass';
  KB[k.id] = k;
}
const kindOf = (name, fallback) => { if (name && KN[name]) return KN[name]; if (name) warn('no kind of ground called "' + name + '"'); return KN[fallback || 'lawn']; };
const treeOf = (k, n2) => { const t = k.tree; if (t === undefined) return 0; if (typeof t === 'number') return k.clump && n2 > k.clump[0] ? k.clump[1] : t; return t[0] + t[1] * n2; };

// ---- the plan
const BASE = kindOf(P0.base || 'lawn');
const ENDS = (has('ends') ? (P0.ends || []) : [{ kind: 'wood', depth: 700, wobble: 160 }]).map((e) => ({ k: kindOf(e.kind, 'wood'), depth: e.depth || 0, wobble: e.wobble || 0, at: e.at === 'front' ? -1 : e.at === 'back' ? 1 : 0 }));
const PATCH0 = { scale: 600, detail: 150, mix: 0.25, kinds: [{ kind: 'orchard', above: 0.58 }, { kind: 'meadow', below: 0.36 }] };
const PATCH = P0.patchwork === null || P0.patchwork === false ? null : Object.assign({}, PATCH0, P0.patchwork || {});
if (PATCH) PATCH.kinds = PATCH.kinds.map((p) => ({ k: kindOf(p.kind), above: p.above, below: p.below }));
const GREENS0 = [{ x: 10, z: 1790, rx: 150, rz: 230, kind: 'green', flatten: 2.2, margin: 0.25 }];
const GREENS = (has('greens') ? (P0.greens || []) : GREENS0).map((g) => ({
  x: g.x, z: g.z, rx: g.rx || g.r || 60, rz: g.rz || g.r || 60, rect: g.shape === 'rect', k: kindOf(g.kind || 'green'),
  flatten: g.flatten !== undefined ? g.flatten : 2.2, margin: g.margin !== undefined ? g.margin : 0.25, name: g.name || null, place: g.place || null, edge: kindOf(g.edge || (BASE.rows ? 'lawn' : BASE.name)) }));
const WALL = P0.wall === null || P0.wall === false ? null : Object.assign({ kind: 'plaza', depth: 26 }, P0.wall || {});
if (WALL) WALL.k = kindOf(WALL.kind, 'plaza');

// areas: shapes of one kind laid over the patchwork, in order (later ones win). A feature that names a `ground` adds one.
function areaOf(a) {
  const o = { k: kindOf(a.kind), tree: a.tree, wobble: a.wobble || 0, ws: a.wscale || 90, flatten: a.flatten || 0, ex: 0, ez: 0, t: 0, cx: 0, cz: LAND.L / 2, hx: Infinity, hz: Infinity, r: 0, rx: 1, rz: 1 };
  if (a.disc) { o.t = 1; o.cx = a.disc[0]; o.cz = a.disc[1]; o.r = a.disc[2]; }
  else if (a.ellipse) { o.t = 2; o.cx = a.ellipse[0]; o.cz = a.ellipse[1]; o.rx = a.ellipse[2]; o.rz = a.ellipse[3]; }
  else {
    if (a.x) { o.cx = (a.x[0] + a.x[1]) / 2; o.hx = Math.abs(a.x[1] - a.x[0]) / 2; }
    if (a.z) { o.cz = (a.z[0] + a.z[1]) / 2; o.hz = Math.abs(a.z[1] - a.z[0]) / 2; }
  }
  if (a.every) { o.ex = a.every[0] || 0; o.ez = a.every[1] || 0; }
  return o;
}
const AREAS = (P0.areas || []).map(areaOf);
for (const ft of P0.features || []) {
  if (!ft || !ft.ground) continue;
  const r = ft.groundR || ft.r || 20;
  AREAS.push(areaOf(ft.rect ? { kind: ft.ground, x: [ft.rect[0], ft.rect[2]], z: [ft.rect[1], ft.rect[3]], tree: 0, flatten: ft.flatten || 0 } : { kind: ft.ground, disc: [ft.x, ft.z, r], tree: 0, flatten: ft.flatten !== undefined ? ft.flatten : 1.5 }));
}
// how far inside an area (x, z) is: 0 at its edge, 1 at its middle; -1 outside
function inArea(a, x, z) {
  let dx = wrapX(x - a.cx), dz = z - a.cz;
  if (a.ex) dx -= a.ex * Math.round(dx / a.ex);
  if (a.ez) dz -= a.ez * Math.round(dz / a.ez);
  // far outside an area the edge's wobble cannot matter: do not work the noise out for it (it is most of the cost)
  if (a.wobble) {
    const m = 0.55 * Math.abs(a.wobble);
    if (a.t === 1) { const R = a.r + m; if (dx * dx + dz * dz > R * R) return -1; }
    else if (a.t === 2) { const R = 1 + m / Math.min(a.rx, a.rz), ux = dx / a.rx, uz = dz / a.rz; if (ux * ux + uz * uz > R * R) return -1; }
    else if (a.hx - Math.abs(dx) + m <= 0 || a.hz - Math.abs(dz) + m <= 0) return -1;
  }
  const w = a.wobble ? (pn(x, z, a.ws, 77 + S) - 0.5) * a.wobble : 0;
  if (a.t === 1) { const d = Math.sqrt(dx * dx + dz * dz), R = a.r + w; return d < R ? 1 - d / R : -1; }
  if (a.t === 2) { const R = 1 + w / Math.min(a.rx, a.rz), d = Math.sqrt((dx / a.rx) * (dx / a.rx) + (dz / a.rz) * (dz / a.rz)); return d < R ? 1 - d / R : -1; }
  const ix = a.hx - Math.abs(dx) + w, iz = a.hz - Math.abs(dz) + w;
  if (!(ix > 0 && iz > 0)) return -1;
  return Math.min(a.hx === Infinity ? 1 : ix / a.hx, a.hz === Infinity ? 1 : iz / a.hz);
}

// ---- water. Each body gives a field: > 0 inside the water, in its own units, with its shore band, beach band and depth
// in the same units. The body with the largest field (in shore bands) decides a point.
const WATER0 = [{ kind: 'lake', x: 760, z: 1850, rx: 640, rz: 560, islands: [{ x: 620, z: 1760, rx: 70, rz: 110 }], sheet: [20, 1560, 1150, 2560, 78, 70] }];
const NAMES = { lake: 'the lake', pond: 'the pond', canal: 'the canal', river: 'the river', sea: 'the water', pool: 'the water', mirror: 'the water mirror' };
function edgeOf(e, b) {
  if (e === 'quay' || e === 'stone') { b.beach = b.shore; b.beachK = KN.quay.id; b.bank = e === 'stone' ? 0.3 : 0.55; }
  else if (e === 'grass' || e === 'bank') { b.beach = -1; b.beachK = -1; }
  else if (e === 'beach') { b.beachK = KN.beach.id; }
}
function waterOf(w, i) {
  const kind = w.kind || 'lake';
  const b = { kind, i, name: w.name || NAMES[kind] || 'the water', edge: w.edge, sheet: w.sheet || null, shore: 0.12, beach: 0.05, depthK: 9, maxDepth: 2.0, bank: 0.25, beachK: KN.beach.id, f: null, spec: w };
  const s1 = (w.seed !== undefined ? w.seed : 11 + S + i * 7);
  if (kind === 'lake' || kind === 'pond') {
    const pond = kind === 'pond', cx = w.x || 0, cz = w.z !== undefined ? w.z : LAND.L / 2, rx = w.rx || w.r || (pond ? 60 : 400), rz = w.rz || w.r || (pond ? 60 : 300);
    const wob = w.wobble !== undefined ? w.wobble : (pond ? 0.3 : 0.55), fine = w.fine !== undefined ? w.fine : 0.14, ns = w.wscale || (pond ? Math.max(40, rx) : 260), ns2 = pond ? 30 : 70;
    const isl = (w.islands || []).map((q) => ({ x: q.x, z: q.z, rx: q.rx || q.r || 40, rz: q.rz || q.r || 40, k: q.k !== undefined ? q.k : 0.9 }));
    b.f = (x, z) => {
      const dx = wrapX(x - cx) / rx, dz = (z - cz) / rz;
      let d = 1 - Math.sqrt(dx * dx + dz * dz);
      d += (pn(x, z, ns, s1) - 0.5) * wob + (pn(x, z, ns2, s1 + 1) - 0.5) * fine;
      for (let j = 0; j < isl.length; j++) { const q = isl[j], ix = wrapX(x - q.x) / q.rx, iz = (z - q.z) / q.rz; d -= Math.max(0, 1 - Math.sqrt(ix * ix + iz * iz)) * q.k; }
      return d;
    };
    b.bbox = [cx - rx * 1.6, cz - rz * 1.6, cx + rx * 1.6, cz + rz * 1.6];
    if (w.edge) edgeOf(w.edge, b);
  } else if (kind === 'canal' || kind === 'river') {
    // metres: f is the distance inside the bank. A canal is straight: from/to, or x (the whole length), or z (right round).
    const river = kind === 'river', hw0 = (w.width || (river ? 36 : 14)) / 2, wander = river ? (w.wander !== undefined ? w.wander : 110) : 0, sc = w.wscale || 700;
    const z0 = w.z0 !== undefined ? w.z0 : 120, z1 = w.z1 !== undefined ? w.z1 : LAND.L - 120;
    b.shore = river ? 7 : 2.5; b.beach = river ? 2 : 2.5; b.depthK = river ? 0.12 : 0.5; b.maxDepth = river ? 2.2 : 1.4; b.bank = river ? 0.25 : 0.55; b.beachK = river ? KN.beach.id : KN.quay.id;
    if (w.edge) edgeOf(w.edge, b);
    if (w.from && w.to) {
      const ax = w.from[0], az = w.from[1], ex = wrapX(w.to[0] - ax), ez = w.to[1] - az, l2 = ex * ex + ez * ez || 1;
      b.f = (x, z) => { const px = wrapX(x - ax), pz = z - az; const t = clamp((px * ex + pz * ez) / l2, 0, 1); const qx = px - ex * t, qz = pz - ez * t; return hw0 - Math.sqrt(qx * qx + qz * qz); };
      b.bbox = [Math.min(ax, ax + ex) - hw0 - 20, Math.min(az, az + ez) - hw0 - 20, Math.max(ax, ax + ex) + hw0 + 20, Math.max(az, az + ez) + hw0 + 20];
    } else if (w.z !== undefined && w.x === undefined) {
      const cz = w.z;
      // its course and width, tabulated once a metre right round (the noise is costly and the bake asks half a million times)
      const NT = Math.ceil(C), OFF = new Float32Array(NT + 1), HW = new Float32Array(NT + 1);
      for (let i = 0; i <= NT; i++) { const x = -C / 2 + i * C / NT; OFF[i] = wander ? (pn(x, 0, sc, s1) - 0.5) * 2 * wander : 0; HW[i] = river ? hw0 * (0.75 + 0.5 * pn(x, 0, sc * 0.6, s1 + 1)) : hw0; }
      b.f = (x, z) => { const u = (wrapX(x) / C + 0.5) * NT, i = Math.min(NT - 1, Math.max(0, Math.floor(u))), a = u - i; const off = OFF[i] + (OFF[i + 1] - OFF[i]) * a, hw = HW[i] + (HW[i + 1] - HW[i]) * a; return hw - Math.abs(z - cz - off); };
      b.bbox = [-C / 2, cz - wander - hw0 * 2 - 20, C / 2, cz + wander + hw0 * 2 + 20];
    } else {
      const cx = w.x || 0;
      const NT = Math.ceil(LAND.L), OFF = new Float32Array(NT + 1), HW = new Float32Array(NT + 1);
      for (let i = 0; i <= NT; i++) { const z = i * LAND.L / NT; OFF[i] = wander ? (noise2(s1 * 3.1, z / sc, s1) - 0.5) * 2 * wander : 0; HW[i] = river ? hw0 * (0.75 + 0.5 * noise2(s1 * 1.7, z / (sc * 0.6), s1 + 1)) : hw0; }
      b.f = (x, z) => {
        const u = clamp(z / LAND.L, 0, 1) * NT, i = Math.min(NT - 1, Math.floor(u)), a = u - i, off = OFF[i] + (OFF[i + 1] - OFF[i]) * a, hw = HW[i] + (HW[i + 1] - HW[i]) * a;
        return Math.min(hw - Math.abs(wrapX(x - cx - off)), z - z0, z1 - z);
      };
      b.bbox = [cx - wander - hw0 * 2 - 20, z0 - 20, cx + wander + hw0 * 2 + 20, z1 + 20];
    }
  } else if (kind === 'pool' || kind === 'mirror') {
    // metres: a basin with straight sides (rect: [x0, z0, x1, z1], corner: radius) or round (disc: [x, z, r])
    const mirror = kind === 'mirror';
    b.shore = 2; b.beach = 2; b.depthK = 0.4; b.maxDepth = mirror ? 0.35 : 1.2; b.bank = mirror ? 0.3 : 0.4; b.beachK = KN.quay.id;
    if (w.edge) edgeOf(w.edge, b);
    if (w.disc) { const cx = w.disc[0], cz = w.disc[1], r = w.disc[2]; b.f = (x, z) => { const dx = wrapX(x - cx), dz = z - cz; return r - Math.sqrt(dx * dx + dz * dz); }; b.bbox = [cx - r - 20, cz - r - 20, cx + r + 20, cz + r + 20]; }
    else {
      const R = w.rect || [-50, 1800, 50, 1950], cx = (R[0] + R[2]) / 2, cz = (R[1] + R[3]) / 2, hx = Math.abs(R[2] - R[0]) / 2, hz = Math.abs(R[3] - R[1]) / 2, rr = Math.min(w.corner || 0, hx, hz);
      b.f = (x, z) => { const qx = Math.abs(wrapX(x - cx)) - (hx - rr), qz = Math.abs(z - cz) - (hz - rr); const ox = Math.max(qx, 0), oz = Math.max(qz, 0); return -(Math.sqrt(ox * ox + oz * oz) + Math.min(Math.max(qx, qz), 0) - rr); };
      b.bbox = [cx - hx - 20, cz - hz - 20, cx + hx + 20, cz + hz + 20];
    }
  } else if (kind === 'sea') {
    // most of the floor is water: a slow noise above a level chosen so that `cover` of the floor (between z0 and z1) is wet
    const sc = w.scale || 1100, z0 = w.z0 !== undefined ? w.z0 : 160, z1 = w.z1 !== undefined ? w.z1 : LAND.L - 160, cover = w.cover !== undefined ? w.cover : 0.7;
    const isl = (w.islands || []).map((q) => ({ x: q.x, z: q.z, r: q.r || 120, k: q.k !== undefined ? q.k : 0.5 }));
    const raw = (x, z) => pn(x, z, sc, s1) * 0.72 + pn(x, z, sc / 3.3, s1 + 1) * 0.2 + pn(x, z, sc / 11, s1 + 2) * 0.08;
    const v = []; for (let i2 = 0; i2 < 2400; i2++) v.push(raw((hash2i(i2, 1, 5) - 0.5) * C, z0 + hash2i(i2, 2, 5) * (z1 - z0)));
    v.sort((a, c) => a - c); const lev = v[Math.min(v.length - 1, Math.floor((1 - cover) * v.length))];
    b.shore = 0.03; b.beach = 0.012; b.depthK = 40; b.maxDepth = 4; b.bank = 0.3;
    if (w.edge) edgeOf(w.edge, b);
    b.f = (x, z) => {
      let d = raw(x, z) - lev;
      if (z < z0) d -= (z0 - z) * 0.004; else if (z > z1) d -= (z - z1) * 0.004;
      for (let j = 0; j < isl.length; j++) { const q = isl[j], dx = wrapX(x - q.x), dz = z - q.z; d -= Math.max(0, 1 - Math.sqrt(dx * dx + dz * dz) / q.r) * q.k; }
      return d;
    };
    b.bbox = [-C / 2, z0 - 200, C / 2, z1 + 200];
  } else { warn('no kind of water called "' + kind + '"'); return null; }
  return b;
}
const WATERS = (has('water') ? (P0.water || []) : WATER0).map(waterOf).filter(Boolean);
const NW = WATERS.length;
for (const b of WATERS) { const q = b.bbox || [-C / 2, 0, C / 2, LAND.L]; b.cb = [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2, Math.min(C, (q[2] - q[0]) / 2 + 140), (q[3] - q[1]) / 2 + 140]; }
// metres to one unit of each body's field (roughly), for keeping the dry ground round water above the water's surface
for (let i = 0; i < NW; i++) { const b = WATERS[i], w = b.spec; b.i = i; b.m = b.kind === 'lake' || b.kind === 'pond' ? Math.min(w.rx || w.r || 400, w.rz || w.r || 300) : b.kind === 'sea' ? (w.scale || 1100) / 1.5 : 1; }

// ---- the walks: a loose grid (step metres apart, wandering, with some stretches left as grass)
const PSX = PP ? (Array.isArray(PP.step) ? PP.step[0] : PP.step) : 170, PSZ = PP ? (Array.isArray(PP.step) ? PP.step[1] : PP.step) : 170;
const PHX = PSX / 2, PHZ = PSZ / 2, PW = PP ? PP.width : 1.6, PFADE = PW === 1.6 ? 4.5 : PW + 2.9;
const PATH_IDS = []; for (const k of KB) if (k && k.noPath) PATH_IDS[k.id] = 1;

// ---- light and air over the floor
const L0 = P0.light || {};
const num = (v, d) => (v !== undefined && v !== null ? +v : d);
const vec3 = (v, d) => (Array.isArray(v) && v.length === 3 && typeof v[0] === 'number' && v[0] <= 4 ? v : typeof v === 'string' ? linRGB(v) : d);
const mulOf = (v) => { if (!v) return [1, 1, 1]; if (Array.isArray(v) && v[0] <= 4) return v; const b = bytesOf(v, [255, 255, 255]); return [linOf(b[0]), linOf(b[1]), linOf(b[2])]; };
export const LIGHT = {
  power: num(L0.power, 34 * num(CALENDAR.sun, 1)),     // the sunline's full strength (Chervil's is 34; the clock's `sun` scales it)
  kNoon: num(L0.kNoon, 5600), kLow: num(L0.kLow, 2600), // its colour temperature at noon, and at the ends of the day
  tint: mulOf(L0.tint),                                // and a tint laid over that
  glowSky: vec3(L0.glowSky, [0.5, 0.56, 0.42]), glowGround: vec3(L0.glowGround, [0.3, 0.36, 0.22]),      // the open sky's bounce light
  bounce: vec3(L0.bounce, [0.085, 0.095, 0.07]), night: vec3(L0.night, [0.012, 0.013, 0.014]),          // the far bank's own glow by day, by night
  haze: L0.haze ? { color: vec3(L0.haze.color, [0.5, 0.55, 0.6]), dist: num(L0.haze.dist, 1800), amount: num(L0.haze.amount, 0.7), lift: num(L0.haze.lift, 0.15) } : null,
  far: L0.far ? { tint: vec3(L0.far.tint, [0.4, 0.45, 0.5]), mix: num(L0.far.mix, 0.25) } : null,
  env: L0.env || null,
};
// the far bank's colour from afar is the bake's; a far tint is laid over it (the sky tint of the far side seen overhead)
const FARTINT = LIGHT.far;

// ---- trees: the kinds the land actually uses, in the order of TREE_DEFAULTS then the profile's own
const TN = {};
for (const n in TREE_DEFAULTS) TN[n] = Object.assign({ name: n }, TREE_DEFAULTS[n]);
for (const n in P0.trees || {}) {
  const src = P0.trees[n] || {}, like = src.like ? TN[src.like] : null;
  const t = Object.assign({ name: n }, TN[n] || like || TN.park, src, { name: n });
  if ((src.crown || src.like) && !src.canopy && (src.crown || (like && !like.canopy))) delete t.canopy;
  TN[n] = t;
}
const usedKinds = new Set([BASE, ...ENDS.map((e) => e.k), ...(PATCH ? PATCH.kinds.map((p) => p.k) : []), ...AREAS.map((a) => a.k), ...GREENS.map((g) => g.k), ...GREENS.map((g) => g.edge), WALL ? WALL.k : null].filter(Boolean));
// (a tree that lands in a row kind off its row, or in a kind that names no trees, is one of the base kind's)
const usedTrees = new Set();
const addTrees = (k) => { for (const t of k.trees || []) { if (TN[t[0]]) usedTrees.add(t[0]); else warn('kind ' + k.name + ' grows "' + t[0] + '", which is not a tree'); } };
for (const k of usedKinds) {
  if (!k.tree && !AREAS.some((a) => a.k === k && a.tree)) continue;
  addTrees(k); if (k.rows || !(k.trees && k.trees.length)) addTrees(BASE);
}
if ([...usedKinds].some((k) => k.rows)) for (const g of GREENS) if (g.margin > 0) { addTrees(g.edge); if (!(g.edge.trees && g.edge.trees.length)) addTrees(BASE); }
export const SPECIES = Object.keys(TN).filter((n) => usedTrees.has(n)).map((n) => TN[n]);
const SPI = {}; SPECIES.forEach((t, i) => { SPI[t.name] = i; });
const canopyOfTree = (t) => t.canopy || (() => { const c = linRGB(t.crown || '#a9c890'); return [TEX_AVG.grass[0] * c[0] * 1.2, TEX_AVG.grass[1] * c[1] * 1.2, TEX_AVG.grass[2] * c[2] * 1.2]; })();
for (const t of SPECIES) t.canopyLin = canopyOfTree(t);
// per kind: cumulative weights of its trees (as indices into SPECIES), and its canopy from afar
for (const k of KB) {
  if (!k) continue;
  const list = (k.trees || []).filter((t) => SPI[t[0]] !== undefined); let sum = 0; for (const t of list) sum += t[1];
  k.cum = []; let acc = 0; for (const t of list) { acc += t[1] / (sum || 1); k.cum.push([acc, SPI[t[0]]]); }
  if (k.cum.length) k.cum[k.cum.length - 1][0] = 2;
  if (!k.canopy) { const c = [0, 0, 0]; for (const t of list) { const cl = TN[t[0]].canopyLin; for (let q = 0; q < 3; q++) c[q] += cl[q] * t[1] / (sum || 1); } k.canopy = list.length ? c : [0.045, 0.125, 0.028]; }
}

// ---- everything else a drum's Hollow says about itself, for src/places/hollow_land.js, pavilions.js and drum modules
export const HOLLOW = {
  legacy: LEGACY, kinds: KN, base: BASE.name, water: WATERS, greens: GREENS, paths: PP, light: LIGHT, wall: WALL,
  zone: Object.assign({ name: 'The Hollow', sub: null, place: null }, P0.zone || {}),
  spawn: P0.spawn || null,                              // { x, z, yaw } or null: by a pavilion near the middle, facing a view
  reserve: P0.reserve || null,                          // [{ x, z, r, name }]: no pavilion stands inside these
  pavilion: Object.assign({ tints: ['#2f6f73', '#8a2f3c', '#33407a', '#6b7a3a', '#5b3a6e', '#a8412b'], stone: '#c9bda6', roof: '#efe5d1', columns: '#2f3a36', lantern: '#ffe9c0' }, P0.pavilion || {}),
  features: P0.features || [],
  waterLook: Object.assign({ body: [0.012, 0.045, 0.05], shallow: [0.1, 0.26, 0.27], deep: [0.012, 0.06, 0.12], bedShallow: [210, 205, 180], bedDeep: [70, 110, 110] }, P0.waterLook || {}),
  textures: [],
};
{
  const tex = new Set(['grass', 'sand', 'gravel', 'stone', 'soil']); for (const k of KB) if (k) { tex.add(k.tex); for (const t of k.texs || []) tex.add(t); }
  HOLLOW.textures = [...tex];
}

// Paths: a loose grid of walks, wandering a little.
function pathDist(x, z) {
  const w1 = PP.wander ? (pn(x, z, PP.wscale, 21 + S) - 0.5) * PP.wander : 0, w2 = PP.wander ? (pn(x, z, PP.wscale, 22 + S) - 0.5) * PP.wander : 0;
  const ax = x + w1 + PHX - (PP.x0 || 0), az = z + w2 + PHZ - PP.z0;
  let gx = Math.abs(mod(ax, PSX) - PHX), gz = Math.abs(mod(az, PSZ) - PHZ);
  // not every stretch of the grid is a path: some are left as grass, so the walks read as walks, not graph paper
  const ix = Math.floor(ax / PSX), iz = Math.floor(az / PSZ);
  if (!PP.axis || hash2i(Math.round(ax / PSX), iz, 31 + S) < PP.skip) gx = 99;
  if (!PP.round || hash2i(ix, Math.round(az / PSZ), 32 + S) < PP.skip) gz = 99;
  return Math.min(gx, gz);
}
// which of a kind's tints a point takes (strips of a field, plots of a garden); 255 is the bare gap between strips
function variantOf(k, x, z) {
  const s = k.strips, n = k.tints.length;
  if (!s) return (hash2i(Math.floor(x / 40), Math.floor(z / 40), 91 + S) * n) | 0;
  const a = s.along === 'z' ? x : z, b = s.along === 'z' ? z : x;         // a runs across the strips, b along them
  const ia = Math.floor(a / s.w), ib = Math.floor(b / s.len);
  if (s.gap && (a - ia * s.w < s.gap || b - ib * s.len < s.gap * 0.6)) return 255;
  return (hash2i(ia, ib, 91 + S) * n) | 0;
}

const out = { biome: 0, h: 0, shade: 0, tree: 0, wet: 0, pd: 99, vr: 0, body: -1 };
// What is at (x, z): fills and returns a shared object { biome, h (height in m), shade (0..1 variation), tree (tree density 0..1),
// wet (1 in water), pd (distance to the nearest walk's middle), vr (which tint of a striped kind), body (index of the water body
// whose water or shore this is, else -1) }. The object is reused by the next call: copy what you need.
export function landAt(x, z) {
  x = wrapX(x);
  const o = out; o.wet = 0; o.vr = 0; o.body = -1;
  const n1 = pn(x, z, 420, 1 + S), n2 = pn(x, z, 130, 2 + S), n3 = pn(x, z, 37, 3 + S);
  let h = (n1 - 0.5) * 5.0 + (n2 - 0.5) * 1.6 + (n3 - 0.5) * 0.35;
  if (RELIEF !== 1) h *= RELIEF;
  o.shade = n3;
  const dEnd = Math.min(z, LAND.L - z);                       // distance to the nearer end wall
  let biome = BASE.id, tree = 0, set = false;
  // the bands under the end walls (Chervil's dim woods), then the big patchwork by a slow noise, then the base kind
  for (let i = 0; i < ENDS.length; i++) {
    const e = ENDS[i]; if (e.at !== 0 && (e.at < 0) !== (z < LAND.L / 2)) continue;
    if (dEnd < e.depth + (n2 - 0.5) * e.wobble) { biome = e.k.id; tree = treeOf(e.k, n2); set = true; break; }
  }
  if (!set && PATCH) {
    const patch = pn(x, z, PATCH.scale, 5 + S) + (pn(x, z, PATCH.detail, 6 + S) - 0.5) * PATCH.mix;
    for (let i = 0; i < PATCH.kinds.length; i++) { const p = PATCH.kinds[i]; if (p.above !== undefined ? patch > p.above : patch < p.below) { biome = p.k.id; tree = treeOf(p.k, n2); set = true; break; } }
  }
  if (!set) { biome = BASE.id; tree = treeOf(BASE, n2); }
  // the profile's areas, in order
  for (let i = 0; i < AREAS.length; i++) {
    const a = AREAS[i], e = inArea(a, x, z); if (e < 0) continue;
    biome = a.k.id; tree = a.tree !== undefined ? a.tree : treeOf(a.k, n2);
    if (a.flatten) h *= clamp(1 - e * a.flatten, 0, 1);
  }
  const steps = KB[biome].steps; if (steps) h = Math.round(h / steps) * steps;
  // the greens: open ground, levelled toward the middle; orchard rows stand back from their edge
  for (let i = 0; i < GREENS.length; i++) {
    const g = GREENS[i], gx = wrapX(x - g.x) / g.rx, gz = (z - g.z) / g.rz;
    const green = g.rect ? 1 - Math.max(Math.abs(gx), Math.abs(gz)) : 1 - Math.sqrt(gx * gx + gz * gz);
    if (green > 0) { biome = g.k.id; tree = 0; h *= clamp(1 - green * g.flatten, 0, 1); }
    else if (green > -g.margin && KB[biome].rows) { biome = g.edge.id; tree = 0.02; }
  }
  // the foot of each end wall: a paved band
  if (WALL && dEnd < WALL.depth) { biome = WALL.k.id; tree = 0; h *= dEnd / WALL.depth; }
  // the water
  if (NW) {
    let wb = null, lk = -Infinity;
    for (let i = 0; i < NW; i++) { const b = WATERS[i]; if (!LEGACY && (Math.abs(z - b.cb[1]) > b.cb[3] || Math.abs(wrapX(x - b.cb[0])) > b.cb[2])) continue; const f = b.f(x, z); if (!wb || f / b.shore > lk / wb.shore) { wb = b; lk = f; } }
    if (wb && lk > -wb.shore) {
      o.body = wb.i;
      if (lk > 0) { biome = BIOME.LAKE; tree = 0; h = LAND.WATER - 0.15 - Math.min(wb.maxDepth, lk * wb.depthK); o.wet = 1; }
      else { const t = (lk + wb.shore) / wb.shore; if (lk > -wb.beach) { biome = wb.beachK; tree = 0; } h = lerp(h, LAND.WATER + wb.bank, smoothstep(0, 1, t)); if (biome !== wb.beachK) tree *= 1 - t; }
    }
    // dry ground near water stays above it, so the water's sheet never shows through a dip in a field
    if (wb && !LEGACY && lk <= 0) { const dm = -lk * wb.m; if (dm < 130) { const fl = LAND.WATER + 0.3 - Math.max(0, dm - 55) * 0.045; if (h < fl) h = fl; } }
  }
  // paths cut through everything but water and paving
  o.pd = 99;
  if (PP && !PATH_IDS[biome]) {
    const pd = pathDist(x, z); o.pd = pd;
    if (pd < PW) { biome = BIOME.PATH; tree = 0; }
    else if (pd < PFADE) tree *= (pd - PW) / 2.9;
  }
  if (KB[biome].tints) o.vr = variantOf(KB[biome], x, z);
  o.biome = biome; o.h = h; o.tree = tree;
  return o;
}
export function heightAt(x, z) { return landAt(x, z).h; }
const SURF = []; for (const k of KB) if (k) SURF[k.id] = k.surf;
export function surfAt(x, z) { return SURF[landAt(x, z).biome] || 'grass'; }
// For a drum's own modules: what is the ground at (x, z)? A new object { kind (its name), biome, h, water (true in water),
// shore (true on a beach or quay), path (true on a walk), tree, body (the water body, or null) }.
export function groundAt(x, z) {
  const l = landAt(x, z), k = KB[l.biome];
  return { kind: k.name, biome: l.biome, h: l.h, water: l.wet === 1, shore: l.biome === BIOME.BEACH || l.biome === BIOME.QUAY, path: l.biome === BIOME.PATH, tree: l.tree, body: l.body >= 0 ? WATERS[l.body] : null };
}
export function isWater(x, z) { return landAt(x, z).wet === 1; }
// the water body whose water or shore (x, z) is in, or null: { kind, name ('the lake', or the profile's), ... }
export function waterAt(x, z) { const l = landAt(x, z); return l.body >= 0 ? WATERS[l.body] : null; }
// whether any water body could be near (x, z): within its bounds, widened by 140 m (a cheap test before asking landAt)
export function waterNear(x, z) { for (let i = 0; i < NW; i++) { const b = WATERS[i].cb; if (Math.abs(z - b[1]) <= b[3] && Math.abs(wrapX(x - b[0])) <= b[2]) return true; } return false; }
export function kindAt(x, z) { return KB[landAt(x, z).biome].name; }

// Pavilions (the tops of lift cores) stand on a 170 m grid: returns the nearest crossing to (x, z).
export function nearestPavilion(x, z, o) {
  const px = Math.round(x / 170) * 170, pz = Math.round((z - 50) / 170) * 170 + 50;
  o.x = px; o.z = pz; return o;
}
// Where no pavilion stands: PROFILE.hollow.reserve, [{ x, z, r, name }] (a drum's hand-built place stands there); in
// Chervil, the lake pavilion. A pavilion stands on dry land, away from the end walls and the seam where x wraps.
const RESERVE = HOLLOW.reserve || (PROFILE.id === 'chervil' || !PROFILE.id ? [{ x: 0, z: 1700, r: 130, name: 'the lake pavilion' }] : []);
export function pavilionStands(x, z) { return pavilionWhyNot(x, z) === null; }
// why no pavilion stands at a crossing: null if one does, else a phrase for a sentence ("the lake", "the canal", "the end wall")
export function pavilionWhyNot(x, z) {
  if (z < 150 || z > 3600) return 'the end wall';
  if (Math.abs(x) > C / 2 - 120) return 'the seam of the floor';
  for (const r of RESERVE) if (Math.hypot(wrapX(x - r.x), z - r.z) < r.r) return r.name || 'a place built there';
  if (LEGACY) { const l = landAt(x, z); return l.biome !== BIOME.LAKE && l.biome !== BIOME.BEACH ? null : (l.body >= 0 ? WATERS[l.body].name : 'the water'); }
  const D = [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]];
  for (const d of D) { const l = landAt(x + d[0], z + d[1]); if (l.wet || l.biome === BIOME.BEACH || l.biome === BIOME.QUAY) return l.body >= 0 ? WATERS[l.body].name : 'the water'; }
  return null;
}
// The walks near (cx, cz), as polylines of [x, z] points about 6 m apart (for people to walk, benches to stand by).
export function walkLines(cx, cz, half) {
  const lines = []; if (!PP) return lines;
  const x0 = PP.x0 || 0, push = (ln) => { if (ln.length >= 3) lines.push(ln); };
  const onWalk = (x, z) => landAt(x, z).biome === BIOME.PATH;
  if (PP.axis) for (let n = Math.floor((cx - half - x0) / PSX); n <= Math.ceil((cx + half - x0) / PSX); n++) {
    let ln = [], x = x0 + n * PSX;
    for (let z = Math.max(30, cz - half); z <= Math.min(LAND.L - 30, cz + half); z += 6) {
      for (let k = 0; k < 10; k++) x = x0 + n * PSX - (PP.wander ? (pn(x, z, PP.wscale, 21 + S) - 0.5) * PP.wander : 0);
      if (Math.abs(wrapX(x - cx)) > half || !onWalk(x, z)) { push(ln); ln = []; continue; }
      ln.push([wrapX(x), z]);
    }
    push(ln);
  }
  if (PP.round) for (let n = Math.floor((cz - half - PP.z0) / PSZ); n <= Math.ceil((cz + half - PP.z0) / PSZ); n++) {
    let ln = [], z = PP.z0 + n * PSZ;
    for (let x = cx - half; x <= cx + half; x += 6) {
      for (let k = 0; k < 10; k++) z = PP.z0 + n * PSZ - (PP.wander ? (pn(x, z, PP.wscale, 22 + S) - 0.5) * PP.wander : 0);
      if (Math.abs(z - cz) > half || z < 30 || z > LAND.L - 30 || !onWalk(x, z)) { push(ln); ln = []; continue; }
      ln.push([wrapX(x), z]);
    }
    push(ln);
  }
  return lines;
}

// Trees: one candidate per cell of a jittered grid; returns species (an index into SPECIES) and size, or null. Deterministic.
// In Chervil the species are 0 apple (orchard rows), 1 park tree (broad), 2 birch (the dim ends), 3 bamboo clump.
const tr = { x: 0, z: 0, sp: 0, s: 1, rot: 0 };
const pickSp = (k, p) => { const c = k.cum; for (let i = 0; i < c.length; i++) if (p < c[i][0]) return c[i][1]; return 0; };
export function treeInCell(ix, iz, cell) {
  const jx = hash2i(ix, iz, 71 + S), jz = hash2i(ix, iz, 72 + S), pick = hash2i(ix, iz, 73 + S);
  let x = (ix + 0.5) * cell, z = (iz + 0.5) * cell;
  const l0 = landAt(x, z);
  if (l0.tree <= 0) return null;
  const k0 = KB[l0.biome], rows = !!k0.rows;
  if (rows) { x += (jx - 0.5) * 0.8; z += (jz - 0.5) * 0.8; }
  else { x += (jx - 0.5) * cell * 0.85; z += (jz - 0.5) * cell * 0.85; }
  const l = landAt(x, z);
  if (l.tree <= 0 || pick > l.tree) return null;
  if (z < 8 || z > LAND.L - 8) return null;
  tr.x = x; tr.z = z; tr.rot = jx * 6.283;
  if (rows) { tr.sp = pickSp(k0, hash2i(ix, iz, 74 + S)); tr.s = k0.size[0] + k0.size[1] * jz; }
  else { let k = KB[l.biome]; if (k.rows || !k.cum.length) k = BASE; tr.sp = pickSp(k, hash2i(ix, iz, 74 + S)); tr.s = k.size[0] + k.size[1] * jz; }
  return tr;
}
export const TREE_CELL = 7;

// ---- colours. The ground up close is a texture times a tint; from afar it is the same thing averaged, with the trees on top.
// GROUND[biome] = [texture, tint as sRGB bytes]; the far colour is derived from these so near and far agree. A kind with
// several tints draws them by tintOf(biome, vr).
export const GROUND = {};
for (const k of KB) if (k) GROUND[k.id] = [k.tex, k.tint];
export function texOf(biome, vr) { const k = KB[biome]; return k.texs && vr !== 255 && k.tints ? k.texs[vr % k.texs.length] : vr === 255 ? 'soil' : k.tex; }
export function tintOf(biome, vr) { const k = KB[biome]; if (!k.tints) return k.tint; return vr === 255 ? k.strips.gapTint : k.tints[vr] || k.tint; }
const lin = linOf, enc = (v) => Math.pow(Math.max(0, Math.min(1, v)), 1 / 2.2) * 255;
const farCol = (tex, t) => { const a = TEX_AVG[tex] || TEX_AVG.stone; return [a[0] * lin(t[0]), a[1] * lin(t[1]), a[2] * lin(t[2])]; };
const FAR = {}, FARV = {};
for (const k of KB) {
  if (!k) continue;
  FAR[k.id] = farCol(k.tex, k.tint);
  if (k.tints) { FARV[k.id] = k.tints.map((t, i) => farCol(k.texs ? k.texs[i % k.texs.length] : k.tex, t)); FARV[k.id].gap = farCol('soil', k.strips ? k.strips.gapTint : [150, 120, 95]); }
}
// a kind drawn in strips, seen from far off (the coarse ground ring, whose cells are wider than a strip): its base texture, tinted to the strips' mean
const MEANT = {};
export function meanTintOf(biome) {
  const k = KB[biome]; if (!k.tints) return k.tint; if (MEANT[biome]) return MEANT[biome];
  const v = FARV[k.id], a = TEX_AVG[k.tex] || TEX_AVG.stone, g = k.strips ? (k.strips.gap || 0) / (k.strips.w || 14) : 0, m = [0, 0, 0];
  for (let c = 0; c < 3; c++) { let s = 0; for (const e of v) s += e[c]; s = s / v.length * (1 - g) + v.gap[c] * g; m[c] = Math.min(255, 255 * Math.pow(s / a[c], 1 / 2.2)); }
  return (MEANT[biome] = m);
}
const farOf = (b, vr) => { const v = FARV[b]; if (v) return vr === 255 ? v.gap : v[vr] || FAR[b]; return FAR[b] || FAR[0]; };
const WSH = vec3(HOLLOW.waterLook.shallow, [0.1, 0.26, 0.27]), WDP = vec3(HOLLOW.waterLook.deep, [0.012, 0.06, 0.12]);

// Bake the whole floor into an RGBA image: rgb = colour seen from afar, a = night lights (lamps along paths, pavilions).
// Returns a Uint8Array (w * h * 4), rows from z = 0 to L, columns from x = -C/2 to C/2.
export function bakeLandMap(w, h) {
  const data = new Uint8Array(w * h * 4); const texel = C / w;
  const lamps = PP ? PP.lamps : 0;
  for (let j = 0; j < h; j++) {
    const z = (j + 0.5) / h * LAND.L;
    for (let i = 0; i < w; i++) {
      const x = ((i + 0.5) / w - 0.5) * C;
      const l = landAt(x, z); let b = l.biome, vr = l.vr; const pd = l.pd;
      // a path is narrower than a texel: take the land beside it and lay the path over by how much of the texel it covers
      let pathCover = 0;
      if (pd < texel * 0.5 + PW && b !== BIOME.LAKE && !PATH_IDS[b]) { pathCover = clamp(PP.cover / texel, 0, 1) * clamp(1.4 - pd / (texel * 0.5 + PW), 0, 1); if (b === BIOME.PATH) { const l2 = landAt(x + 6, z + 6); b = l2.biome === BIOME.PATH ? BASE.id : l2.biome; vr = l2.vr; landAt(x, z); } }
      const c = farOf(b, vr);
      const k = 0.86 + 0.28 * l.shade; let r = c[0] * k, g = c[1] * k, bl = c[2] * k;
      if (l.tree > 0.05 && b !== BIOME.PATH) {
        const kb = KB[b], cov = clamp(l.tree * kb.cover, 0, 0.85) * (0.75 + 0.5 * hash2i(i, j, 5)); const cc = kb.canopy;
        r = lerp(r, cc[0], cov); g = lerp(g, cc[1], cov); bl = lerp(bl, cc[2], cov);
      }
      if (b === BIOME.LAKE) { const d = clamp((LAND.WATER - l.h) / 2.2, 0, 1); r = lerp(WSH[0], WDP[0], d); g = lerp(WSH[1], WDP[1], d); bl = lerp(WSH[2], WDP[2], d); }
      if (pathCover > 0) { const pc = FAR[BIOME.PATH]; r = lerp(r, pc[0], pathCover); g = lerp(g, pc[1], pathCover); bl = lerp(bl, pc[2], pathCover); }
      if (FARTINT) { const m = FARTINT.mix, t = FARTINT.tint; r = lerp(r, t[0], m); g = lerp(g, t[1], m); bl = lerp(bl, t[2], m); }
      const q = (j * w + i) * 4;
      data[q] = enc(r); data[q + 1] = enc(g); data[q + 2] = enc(bl);
      // night lights: lamps strung along the paths, brighter at the crossings (pavilions) and along the foot of the walls
      let a = 0;
      if (pathCover > 0 || l.biome === BIOME.PATH) a = hash2i(i, j, 9) < lamps ? 170 : 0;
      const pvx = Math.abs(mod(x + 85, 170) - 85), pvz = Math.abs(mod(z - 50 + 85, 170) - 85);
      if (pvx < texel && pvz < texel && (LEGACY || (l.wet === 0 && l.biome !== BIOME.BEACH && l.biome !== BIOME.QUAY && z > 150 && z < LAND.L - 150))) a = 255;
      const gl = KB[l.biome].glow; if (gl && (i % 2) === 0) a = gl;
      data[q + 3] = a;
    }
  }
  return data;
}
