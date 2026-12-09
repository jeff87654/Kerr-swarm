// Parts of the net loft: the drop frame with its square of net, the bag and the hoist, the long tables with a panel
// laid across them in folds, the day beds behind their curtain, the splicing benches, the urn, panels hung to air.
// Everything is drawn in the lot's (p, q) through the market kit's `local`.
import { KW } from './lots_special_kit.js';
import { shadeHex, mixHex } from '../../core/util.js';

// The unit sag of the test square at (u, v) in [0, 1]: 1 in the middle, 0 at the rim. A bag dropped in the middle pulls
// the net into a shallow tent; the mover scales this by the sag in metres.
export function sagShape(u, v) { const a = Math.abs(2 * u - 1), b = Math.abs(2 * v - 1); return Math.pow((1 - a) * (1 - b), 0.85); }

// The square of net in the frame, drawn into a mover's helper H with its pivot at the rim's middle (pf, yN, qf): every
// cord at y = yN - sagShape (one metre deep), so the mover's y scale is the sag in metres. A is the side, step the mesh.
export function testNet(H, pf, yN, qf, A, step) {
  const G = H.G, h = A / 2, n = Math.round(A / step), w = 0.016;
  G.mat('weave', KW.cord, { rough: 0.3 });
  const y = (u, v) => yN - sagShape(u, v);
  for (let i = 0; i <= n; i++) {
    const u = i / n, p = pf - h + A * u;
    for (let j = 0; j < n; j++) {
      const v0 = j / n, v1 = (j + 1) / n, q0 = qf - h + A * v0, q1 = qf - h + A * v1;
      G.quad(H.at(p - w, y(u, v0), q0), H.at(p + w, y(u, v0), q0), H.at(p + w, y(u, v1), q1), H.at(p - w, y(u, v1), q1), { double: true });
    }
  }
  for (let j = 0; j <= n; j++) {
    const v = j / n, q = qf - h + A * v;
    for (let i = 0; i < n; i++) {
      const u0 = i / n, u1 = (i + 1) / n, p0 = pf - h + A * u0, p1 = pf - h + A * u1;
      G.quad(H.at(p0, y(u0, v), q - w), H.at(p1, y(u1, v), q - w), H.at(p1, y(u1, v), q + w), H.at(p0, y(u0, v), q + w), { double: true });
    }
  }
  // a border rope a little thicker, lashed to the rim
  G.mat('weave', mixHex(KW.cord, KW.red, 0.35));
  const c = [[pf - h, qf - h], [pf + h, qf - h], [pf + h, qf + h], [pf - h, qf + h], [pf - h, qf - h]];
  for (let i = 0; i < 4; i++) G.tube([H.at(c[i][0], yN, c[i][1]), H.at(c[i + 1][0], yN, c[i + 1][1])], 0.03, { segs: 5, caps: false });
}

// The frame round the square: four posts to the top, a beam frame, a cross beam with the hoist block, the rim at yN,
// a ladder, wardens' red lamps on the front posts, a rope barrier round it at 1 m. Returns the barrier's box.
export function dropFrame(L, pf, qf, A, yN, top, o = {}) {
  const s = L.s, g = L.g, h = A / 2, R = h + 1.5;
  s.structure(() => {
    g.mat('cast', KW.wingtip, { rough: -0.15 });
    for (const [dp, dq] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) L.box(pf + dp * h - 0.09, 0, qf + dq * h - 0.09, pf + dp * h + 0.09, top, qf + dq * h + 0.09, { bevel: 0.01 });
    L.box(pf - h - 0.1, top - 0.2, qf - h - 0.1, pf + h + 0.1, top, qf - h + 0.1); L.box(pf - h - 0.1, top - 0.2, qf + h - 0.1, pf + h + 0.1, top, qf + h + 0.1);
    L.box(pf - h - 0.1, top - 0.2, qf - h, pf - h + 0.1, top, qf + h); L.box(pf + h - 0.1, top - 0.2, qf - h, pf + h + 0.1, top, qf + h);
    L.box(pf - h, top - 0.26, qf - 0.08, pf + h, top - 0.06, qf + 0.08);
    // the rim the net is laced to, and diagonal stays from the posts to the rim's corners
    g.mat('cast', '#7d8894', { rough: -0.3 });
    L.box(pf - h, yN - 0.05, qf - h - 0.05, pf + h, yN + 0.05, qf - h + 0.05); L.box(pf - h, yN - 0.05, qf + h - 0.05, pf + h, yN + 0.05, qf + h + 0.05);
    L.box(pf - h - 0.05, yN - 0.05, qf - h, pf - h + 0.05, yN + 0.05, qf + h); L.box(pf + h - 0.05, yN - 0.05, qf - h, pf + h + 0.05, yN + 0.05, qf + h);
    // the hoist: a block under the cross beam, a winch on the front left post with its handle
    g.mat('cast', KW.slate); L.box(pf - 0.16, top - 0.62, qf - 0.12, pf + 0.16, top - 0.26, qf + 0.12, { bevel: 0.03 });
    g.mat('paint', KW.robin); L.box(pf - h - 0.32, 1.0, qf - h - 0.25, pf - h - 0.1, 1.42, qf - h + 0.05, { bevel: 0.02 });
    g.mat('cast', KW.wingtip); L.cyl(pf - h - 0.21, 1.42, qf - h - 0.1, 0.13, 0.04, { segs: 12 });
    L.box(pf - h - 0.24, 1.2, qf - h - 0.4, pf - h - 0.18, 1.24, qf - h - 0.25);
  });
  s.furniture(() => {
    // the ladder up the back right post, to the hoist
    g.mat('cast', KW.slate, { rough: -0.1 });
    const lp = pf + h + 0.35, lq = qf + h - 0.3;
    L.box(lp - 0.02, 0, lq - 0.24, lp + 0.02, top - 0.3, lq - 0.2); L.box(lp - 0.02, 0, lq + 0.2, lp + 0.02, top - 0.3, lq + 0.24);
    for (let y = 0.3; y < top - 0.4; y += 0.3) L.box(lp - 0.02, y, lq - 0.2, lp + 0.02, y + 0.03, lq + 0.2);
    // the rope barrier on stanchions, with a gap at the front for the crew
    g.mat('cast', KW.wingtip);
    const st = [[-R, -R], [-R * 0.3, -R], [R * 0.3, -R], [R, -R], [R, 0], [R, R], [0, R], [-R, R], [-R, 0]];
    for (const [dp, dq] of st) { L.cyl(pf + dp, 0, qf + dq, 0.03, 1.0, { segs: 6 }); L.cyl(pf + dp, 0, qf + dq, 0.14, 0.04, { segs: 10 }); }
    g.mat('weave', KW.red);
    const ring = [[R * 0.3, -R], [R, -R], [R, R], [-R, R], [-R, -R], [-R * 0.3, -R]];
    for (let i = 1; i < ring.length; i++) L.tube([[pf + ring[i - 1][0], 0.95, qf + ring[i - 1][1]], [pf + ring[i][0], 0.95, qf + ring[i][1]]], 0.016, { segs: 4 });
  });
  // wardens' red lamps clipped to the front posts, lit when the loft is working
  s.detail(() => {
    for (const dp of [-1, 1]) {
      g.mat('cast', KW.wingtip); L.box(pf + dp * h - 0.06, 2.2, qf - h - 0.16, pf + dp * h + 0.06, 2.36, qf - h - 0.09);
      g.mat('diffuser', KW.red, o.lit ? { emissive: 3.0, lamp: true } : {}); L.box(pf + dp * h - 0.05, 2.21, qf - h - 0.2, pf + dp * h + 0.05, 2.35, qf - h - 0.16);
    }
  });
  for (const [dp, dq] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) L.solid(pf + dp * h - 0.12, 0, qf + dq * h - 0.12, pf + dp * h + 0.12, top, qf + dq * h + 0.12);
  L.solid(pf - h, 0, qf - h, pf + h, yN + 0.1, qf + h);
  return { R };
}

// The bag: 72 kg of shot in a canvas sack with a webbing cradle and a lifting ring, bottom middle at (p, y, q).
export function bag(H, p, y, q) {
  const G = H.G;
  G.mat('weave', '#8c7a5c', { rough: 0.2 }); H.cyl(p, y + 0.04, q, 0.22, 0.42, { segs: 12 });
  H.ball(p, y + 0.06, q, 0.22, 0.07, 0.22, { segs: 12, rings: 4 }); H.ball(p, y + 0.46, q, 0.2, 0.1, 0.2, { segs: 12, rings: 5 });
  G.mat('weave', KW.robin); H.box(p - 0.235, y + 0.2, q - 0.04, p + 0.235, y + 0.26, q + 0.04); H.box(p - 0.04, y + 0.2, q - 0.235, p + 0.04, y + 0.26, q + 0.235);
  G.mat('weave', KW.cord); for (const d of [-1, 1]) { H.tube([[p + d * 0.2, y + 0.24, q], [p + d * 0.06, y + 0.6, q], [p, y + 0.66, q]], 0.014, { segs: 4 }); H.tube([[p, y + 0.24, q + d * 0.2], [p, y + 0.6, q + d * 0.06], [p, y + 0.66, q]], 0.014, { segs: 4 }); }
  G.mat('cast', '#9aa6b2', { rough: -0.3 }); { const pts = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; pts.push([p + 0.06 * Math.cos(a), y + 0.72 + 0.06 * Math.sin(a), q]); } H.tube(pts, 0.012, { segs: 4 }); }
}
// The hoist rope, one metre long down from the block (the mover scales it), and the hook at its end (its own mover).
export function rope(H, p, y, q) { H.G.mat('weave', KW.cord, { rough: 0.2 }); H.tube([[p, y, q], [p, y - 1, q]], 0.013, { segs: 5, caps: false }); }
export function hook(H, p, y, q) {
  const G = H.G; G.mat('cast', KW.wingtip, { rough: -0.2 }); H.box(p - 0.04, y - 0.12, q - 0.03, p + 0.04, y, q + 0.03);
  G.mat('paint', KW.goldfinch); const pts = []; for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + i / 8 * Math.PI * 1.4; pts.push([p + 0.06 * Math.sin(a), y - 0.2 - 0.06 * Math.cos(a), q]); } H.tube(pts, 0.014, { segs: 4 });
}

// A long table along p or q with a panel laid across it in folds and hanging over one edge. Box [p0, q0, p1, q1].
export function netTable(L, p0, q0, p1, q1, along, o = {}) {
  const s = L.s, g = L.g, ht = 0.84, alongP = along === 'p', len = alongP ? p1 - p0 : q1 - q0;
  const at = (u, v) => (alongP ? [p0 + u, q0 + v] : [p0 + v, q0 + u]), wid = alongP ? q1 - q0 : p1 - p0;
  const bx = (u0, y0, v0, u1, y1, v1, opt) => { const a = at(u0, v0), b = at(u1, v1); L.box(Math.min(a[0], b[0]), y0, Math.min(a[1], b[1]), Math.max(a[0], b[0]), y1, Math.max(a[1], b[1]), opt); };
  s.furniture(() => {
    g.mat('wood', KW.ash, { rough: -0.05 });
    const n = Math.max(1, Math.round(len / 4));
    for (let i = 0; i < n; i++) bx(len * i / n + 0.02, ht - 0.05, 0, len * (i + 1) / n - 0.02, ht, wid, { bevel: 0.01 });
    g.mat('cast', KW.wingtip);
    for (let i = 0; i <= n; i++) { const u = Math.min(len - 0.2, Math.max(0.2, len * i / n)); bx(u - 0.04, 0, 0.12, u + 0.04, ht - 0.05, 0.2); bx(u - 0.04, 0, wid - 0.2, u + 0.04, ht - 0.05, wid - 0.12); bx(u - 0.03, 0.18, 0.12, u + 0.03, 0.24, wid - 0.12); }
  });
  // the panel: a flat layer, three folds along the table, and the edge over the side in mesh you can see through
  s.deco(() => {
    const c = o.cord || KW.cord, e = o.edge === 1 ? wid : 0, de = o.edge === 1 ? 1 : -1;
    const P3 = (u, yy, v) => { const a = at(u, v); return [a[0], yy, a[1]]; };
    g.mat('grille', c);
    L.quad(P3(0.3, ht + 0.006, 0.06), P3(len - 0.3, ht + 0.006, 0.06), P3(len - 0.3, ht + 0.006, wid - 0.06), P3(0.3, ht + 0.006, wid - 0.06), { double: true });
    // the folds: ridges of mesh along the table, each a little higher or lower as it goes
    const nS = Math.max(2, Math.round(len / 2.6));
    for (const [k, v] of [[0, 0.4], [1, 0.85], [2, 1.3]]) {
      if (v > wid - 0.25) continue;
      for (let i = 0; i < nS; i++) {
        const u0 = 0.9 + (len - 1.8) * i / nS, u1 = 0.9 + (len - 1.8) * (i + 1) / nS, y0 = ht + 0.08 + ((i * 7 + k * 3) % 5) * 0.025, y1 = ht + 0.08 + (((i + 1) * 7 + k * 3) % 5) * 0.025;
        L.quad(P3(u0, ht + 0.01, v - 0.2), P3(u1, ht + 0.01, v - 0.2), P3(u1, y1, v), P3(u0, y0, v), { double: true });
        L.quad(P3(u0, y0, v), P3(u1, y1, v), P3(u1, ht + 0.01, v + 0.2), P3(u0, ht + 0.01, v + 0.2), { double: true });
      }
    }
    // the folded end of the panel: a bolster of net lying across the table, and its cord ties
    g.mat('weave', shadeHex(c, 0.9), { rough: 0.4 }); L.tube([P3(0.55, ht + 0.2, 0.1), P3(0.55, ht + 0.2, wid - 0.1)], 0.2, { segs: 10 });
    g.mat('weave', KW.red); for (const v of [0.4, wid - 0.4]) L.tube([P3(0.55, ht + 0.2, v - 0.03), P3(0.55, ht + 0.2, v + 0.03)], 0.21, { segs: 10 });
    g.mat('grille', c);
    const a = at(0.6, e), b = at(len - 0.6, e), dv = alongP ? [0, de * 0.18] : [de * 0.18, 0];
    L.quad([a[0], ht + 0.02, a[1]], [b[0], ht + 0.02, b[1]], [b[0] + dv[0], 0.18, b[1] + dv[1]], [a[0] + dv[0], 0.18, a[1] + dv[1]], { double: true });
    // tags tied along the panel where it was mended: robin card, cord tie
    for (let u = 2.0; u < len - 1; u += o.tagEvery || 5.3) { const t = at(u, wid * 0.5); g.mat('paper', KW.robin); L.box(t[0] - 0.05, ht + 0.15, t[1] - 0.04, t[0] + 0.05, ht + 0.152, t[1] + 0.04, { faces: 'Y' }); }
  });
  L.solid(p0, 0, q0, p1, ht + 0.1, q1);
  return { ht };
}

// Panels hung up to air on a rail along a wall at p or q = c (dir: which way the room is), swags of mesh between hooks.
export function airRail(L, along, c, a0, a1, dir, tint) {
  const s = L.s, g = L.g, y = 5.4;
  const P = (u, yy, off) => (along === 'p' ? [u, yy, c + dir * off] : [c + dir * off, yy, u]);
  s.structure(() => { g.mat('cast', KW.wingtip); const a = P(a0, y, 0.25), b = P(a1, y, 0.25); L.tube([a, b], 0.035, { segs: 6 }); });
  s.deco(() => {
    const n = Math.max(1, Math.round((a1 - a0) / 3.2));
    for (let i = 0; i < n; i++) {
      const u0 = a0 + (a1 - a0) * i / n + 0.15, u1 = a0 + (a1 - a0) * (i + 1) / n - 0.15, drop = 2.6 + (i % 3) * 0.6;
      g.mat('grille', i % 4 === 3 ? mixHex(tint, KW.red, 0.25) : tint);
      L.quad(P(u0, y, 0.28), P(u1, y, 0.28), P(u1 - 0.3, y - drop, 0.45), P(u0 + 0.3, y - drop, 0.45), { double: true });
      g.mat('weave', tint); L.tube([P(u0 + 0.3, y - drop, 0.45), P(u1 - 0.3, y - drop, 0.45)], 0.04, { segs: 5 });
    }
  });
}

// The day beds along the back wall in [b0, b1], q from qc (the curtain's line) to the wall at D: cots with folded
// blankets, a shelf, red lamps hung on hooks, a rail for the curtain. Returns the beds' middles.
export function dayBeds(L, b0, b1, qc, D, n, cols) {
  const s = L.s, g = L.g, step = (b1 - b0) / n, mids = [];
  for (let i = 0; i < n; i++) mids.push(b0 + step * (i + 0.5));
  s.furniture(() => {
    for (let i = 0; i < n; i++) {
      const p = mids[i], q0 = D - 2.25, q1 = D - 0.25;
      g.mat('cast', KW.wingtip); for (const [dp, dq] of [[-0.38, q0], [0.38, q0], [-0.38, q1], [0.38, q1]]) L.box(p + dp - 0.025, 0, dq - 0.025, p + dp + 0.025, 0.42, dq + 0.025);
      L.box(p - 0.4, 0.36, q0, p + 0.4, 0.4, q1);
      g.mat('weave', KW.cord); L.box(p - 0.37, 0.4, q0 + 0.02, p + 0.37, 0.48, q1 - 0.02, { bevel: 0.03 });
      g.mat('knit', cols[i % cols.length]); L.box(p - 0.38, 0.48, q0 + 0.05, p + 0.38, 0.56, q0 + 0.75, { bevel: 0.03 });
      g.mat('weave', KW.under); L.box(p - 0.28, 0.48, q1 - 0.5, p + 0.28, 0.6, q1 - 0.08, { bevel: 0.05 });
    }
    g.mat('wood', KW.ash); L.box(b0 + 0.1, 1.5, D - 0.42, b1 - 0.1, 1.54, D - 0.14);
    g.mat('cast', KW.wingtip); L.box(b0, 2.5, qc - 0.03, b1, 2.54, qc + 0.03);
    L.box(b0 - 0.02, 0, qc - 0.03, b0 + 0.04, 2.54, qc + 0.03); L.box(b1 - 0.04, 0, qc - 0.03, b1 + 0.02, 2.54, qc + 0.03);
  });
  s.detail(() => {
    for (let i = 0; i < n; i++) {
      const p = mids[i];
      g.mat('cast', KW.wingtip); L.box(p - 0.03, 1.2, D - 0.17, p + 0.03, 1.36, D - 0.13);
      g.mat('diffuser', KW.red); L.box(p - 0.045, 1.05, D - 0.22, p + 0.045, 1.2, D - 0.14);
      g.mat('cane', KW.chalk); L.cyl(p + 0.3, 1.54, D - 0.3, 0.04, 0.11, { segs: 8 }); g.mat('paint', KW.rose); L.cyl(p + 0.3, 1.65, D - 0.3, 0.043, 0.02, { segs: 8 });
    }
  });
  for (let i = 0; i < n; i++) L.solid(mids[i] - 0.42, 0, D - 2.3, mids[i] + 0.42, 0.56, D - 0.2);
  return mids;
}

// The curtain on its rail at q = qc over [b0, b1], drawn into a mover's helper: closed (hanging the whole way, in folds,
// a rose ribbon pinned at each sleeper's bed) or open (bunched at b0).
export function curtain(H, b0, b1, qc, closed, tint, ribbons) {
  const G = H.G;
  if (closed) {
    const n = Math.max(4, Math.round((b1 - b0) / 0.35));
    for (let i = 0; i < n; i++) {
      const u0 = b0 + (b1 - b0) * i / n, u1 = b0 + (b1 - b0) * (i + 1) / n, d0 = i % 2 ? 0.07 : -0.07, d1 = i % 2 ? -0.07 : 0.07;
      G.mat('weave', i % 2 ? tint : shadeHex(tint, 0.86), { rough: 0.2 });
      H.sheet([u0, 2.48, qc + d0], [u1, 2.48, qc + d1], [u1, 0.12, qc + d1], [u0, 0.12, qc + d0], { double: true });
    }
    G.mat('weave', KW.rose);
    for (const p of ribbons) { H.box(p - 0.03, 1.15, qc - 0.12, p + 0.03, 1.55, qc - 0.1); H.box(p - 0.09, 1.5, qc - 0.13, p + 0.09, 1.56, qc - 0.1); }
  } else {
    G.mat('weave', tint, { rough: 0.2 });
    for (let k = 0; k < 4; k++) { const u = b0 + 0.1 + k * 0.12; H.sheet([u, 2.48, qc - 0.1], [u + 0.12, 2.48, qc + 0.1], [u + 0.14, 0.12, qc + 0.12], [u - 0.02, 0.12, qc - 0.12], { double: true }); }
  }
}

// A splicing bench: a short table with fids, spools of cord, a half-spliced corner of mesh, a stool. Centre (p, q).
export function spliceBench(L, p, q, a, cord) {
  L.prop('table', p, 0, q, a, { w: 2.0, d: 0.8, h: 0.82, wood: KW.ash, legs: 'trestle' }, {});
  L.at(p, 0.82, q, a, (G) => {
    G.mat('wood', shadeHex(KW.ash, 0.7)); for (let k = 0; k < 5; k++) G.tube([[-0.8 + k * 0.1, 0.012, -0.25], [-0.78 + k * 0.1, 0.012, -0.05]], [0.012 + k * 0.003, 0.002], { segs: 5 });
    G.mat('cast', KW.wingtip); G.cyl(0.55, 0, -0.2, 0.06, 0.12, { segs: 10 }); G.cyl(0.75, 0, -0.2, 0.06, 0.12, { segs: 10 });
    G.mat('weave', cord); G.cyl(0.55, 0, -0.2, 0.08, 0.1, { segs: 10 }); G.mat('weave', KW.red); G.cyl(0.75, 0, -0.2, 0.08, 0.1, { segs: 10 });
    G.mat('grille', cord); G.quad([-0.5, 0.01, 0.0], [0.4, 0.01, -0.05], [0.45, 0.01, 0.32], [-0.45, 0.01, 0.35], { double: true });
    G.mat('weave', cord); G.tube([[-0.5, 0.02, 0.0], [-0.1, 0.03, 0.12], [0.45, 0.02, 0.32]], 0.012, { segs: 4 });
  });
  const d = [Math.sin(a), Math.cos(a)];
  L.prop('stool', p - d[0] * 0.75, 0, q - d[1] * 0.75, a, { wood: KW.ash }, { noSpots: true });
}

// The tea urn on its own small table, cups upside down on a cloth, a card. Centre (p, q), facing a.
export function urn(L, p, q, a, lit) {
  L.prop('table', p, 0, q, a, { w: 1.2, d: 0.6, h: 0.8, wood: KW.ash }, {});
  L.at(p, 0.8, q, a, (G) => {
    G.mat('weave', KW.chalk); G.box(-0.55, 0, -0.26, 0.55, 0.008, 0.26);
    G.mat('cast', KW.slate, { rough: -0.25 }); G.cyl(-0.25, 0.008, 0, 0.17, 0.5, { segs: 14 });
    G.mat('cast', KW.wingtip); G.cyl(-0.25, 0.5, 0, 0.12, 0.05, { segs: 12 }); G.box(-0.27, 0.1, 0.16, -0.23, 0.14, 0.24);
    G.mat('diffuser', lit ? KW.red : '#5a3a34', lit ? { emissive: 2.0, lamp: true } : {}); G.box(-0.27, 0.3, 0.165, -0.23, 0.33, 0.175);
    for (let k = 0; k < 6; k++) { G.mat('glaze', KW.under); G.cyl(0.08 + (k % 3) * 0.13, 0.008, -0.08 + Math.floor(k / 3) * 0.14, 0.04, 0.08, { segs: 8 }); }
    G.mat('paper', KW.under); G.box(-0.05, 0.008, 0.12, 0.15, 0.13, 0.13);
  });
}
