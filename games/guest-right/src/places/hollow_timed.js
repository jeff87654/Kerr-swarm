// Ground that is laid only at some hours: an area or green of PROFILE.hollow with at: { from, to, days } (the cloth put
// out on a green from nine to three, a fair's boards on fair nights). It is not part of the land (the far bank, the trees
// and the walks do not change with the hour): it is a thin overlay drawn on the ground while it holds, with a straight
// edge (its alpha is the distance to its edge, cut at one half, as the ground rings draw straight-edged shapes).
import * as THREE from 'three';
import { LAND, HOLLOW, heightAt, wrapX, shapeEdge, tintOf, texOf } from '../world/land.js';
import { makeWorldMaterial } from '../render/worldmat.js';
import { matLayer, matTile } from '../world/meshbuilder.js';
import { clamp } from '../core/util.js';

const MAX_COPIES = 240, MAX_CELLS = 60000;

// does the span hold at this hour and day? from/to are hours on the drum's clock (a span may run past midnight); days a list of day numbers
export function timedHolds(at, day, hour) {
  if (at.days && at.days.indexOf(day) < 0) return false;
  const a = at.from !== undefined ? at.from : 0, b = at.to !== undefined ? at.to : 24;
  return a <= b ? hour >= a && hour < b : hour >= a || hour < b;
}

// the middles of a shape's copies (one, or the repeats its every / count / x0..z1 allow), at most MAX_COPIES
function copiesOf(t) {
  const out = [];
  const kx0 = t.ex ? Math.max(t.kx0, Math.ceil((-LAND.C / 2 - t.cx) / t.ex)) : 0, kx1 = t.ex ? Math.min(t.kx1, Math.floor((LAND.C / 2 - t.cx) / t.ex)) : 0;
  const kz0 = t.ez ? Math.max(t.kz0, Math.ceil((0 - t.cz) / t.ez)) : 0, kz1 = t.ez ? Math.min(t.kz1, Math.floor((LAND.L - t.cz) / t.ez)) : 0;
  for (let kz = kz0; kz <= kz1; kz++) for (let kx = kx0; kx <= kx1; kx++) { if (out.length >= MAX_COPIES) return out; out.push([t.cx + kx * (t.ex || 0), t.cz + kz * (t.ez || 0)]); }
  return out;
}

export function buildTimedGround(game, f) {
  const list = HOLLOW.timed || []; if (!list.length) return null;
  const W = game.world, mat = makeWorldMaterial({ VERT_ALPHA: 1 }, {});
  mat.polygonOffset = true; mat.polygonOffsetFactor = -2; mat.polygonOffsetUnits = -4;
  const items = [];
  for (const t of list) {
    const k = t.k, tex = texOf(k.id, 0), tn = tintOf(k.id, 0), layer = matLayer(tex), tile = matTile(tex);
    // half sizes of one copy (a band right round the drum is cut to the floor)
    const hx = t.t === 1 ? t.r : t.t === 2 ? t.rx : Math.min(t.hx, LAND.C / 2), hz = t.t === 1 ? t.r : t.t === 2 ? t.rz : Math.min(t.hz, LAND.L / 2);
    const cell = Math.max(1.5, Math.sqrt((4 * hx * hz) / 20000));
    const meshes = [];
    for (const [mx, mz] of copiesOf(t)) {
      const nx = Math.min(4000, Math.ceil((2 * hx + 2 * cell) / cell)), nz = Math.min(Math.floor(MAX_CELLS / nx), Math.ceil((2 * hz + 2 * cell) / cell));
      const sx = (2 * hx + 2 * cell) / nx, sz = (2 * hz + 2 * cell) / nz, kA = 127 / (Math.max(sx, sz) * 1.5);
      const nv = (nx + 1) * (nz + 1), pos = new Float32Array(nv * 3), nrm = new Int8Array(nv * 4), uv = new Float32Array(nv * 2), col = new Uint8Array(nv * 4), mt = new Uint8Array(nv * 4);
      const idx = new Uint32Array(nx * nz * 6);
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
        const v = j * (nx + 1) + i, lx = -hx - cell + i * sx, lz = -hz - cell + j * sz, x = wrapX(mx + lx), z = clamp(mz + lz, 0.5, LAND.L - 0.5);
        pos[v * 3] = lx; pos[v * 3 + 1] = heightAt(x, z) + 0.05; pos[v * 3 + 2] = lz;
        nrm[v * 4 + 1] = 127;
        uv[v * 2] = x / tile; uv[v * 2 + 1] = z / tile;
        col[v * 4] = tn[0]; col[v * 4 + 1] = tn[1]; col[v * 4 + 2] = tn[2]; col[v * 4 + 3] = clamp(128 + shapeEdge(t, x, z) * kA, 0, 255);
        mt[v * 4] = layer; mt[v * 4 + 3] = 128;
      }
      let q = 0;
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx[q++] = a; idx[q++] = c; idx[q++] = b; idx[q++] = b; idx[q++] = c; idx[q++] = d; }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      g.setAttribute('aColor', new THREE.BufferAttribute(col, 4, true)); g.setAttribute('aMat', new THREE.BufferAttribute(mt, 4, false)); g.setIndex(new THREE.BufferAttribute(idx, 1));
      const mesh = new THREE.Mesh(g, mat);
      W.addRenderable(mesh, { frame: f, origin: [mx, 0, mz], center: [0, 0, 0], radius: Math.hypot(hx, hz) + cell * 2, far: 1600, caster: false });
      mesh.userData.hidden = true; meshes.push(mesh);
    }
    items.push({ t, meshes, on: false });
  }
  // shown while their hours hold (checked twice a second, and at once when the clock is set)
  const check = () => {
    const day = game.clock.day, hour = game.clock.hours;
    for (const it of items) { const on = timedHolds(it.t.at, day, hour); if (on !== it.on) { it.on = on; for (const m of it.meshes) m.userData.hidden = !on; } }
  };
  let acc = 1;
  game.events.on('update', (dt) => { acc += dt; if (acc >= 0.5) { acc = 0; check(); } });
  game.events.on('clock:jump', check);
  check();
  return { items, check };
}
