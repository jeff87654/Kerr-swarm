// Regions and quarters: how one drum comes to hold different kinds of place.
//
// A drum of two hundred million is a country, and no country is one thing. The grid of blocks (src/core/layout.js) is
// cut into QUARTERS of a few dozen blocks: three layers deep, about six blocks round the drum and four along it. Each
// quarter is one of the drum's REGIONS (its kinds of neighbourhood, from the profile: PROFILE.regions), chosen by the
// quarter's address and the share each region has of that band of decks. A walker crosses into another quarter about
// every kilometre, and a stair climbs out of one every third flight.
//
// A region (see src/drums/README.md):
//   { id, name, blurb, share: { low, middle, high }, quarters: [names], look: {...}, names: { any of the city's lists },
//     lamps: [{ from, to, level }],
//     mix: { rooms, xl, l, trades, court, centre, xlChance }, plan: { courtHalf, courtBack, decks }, people: {...}, tags: [...] }
// A drum with no regions is all one (Chervil, as first built).
import { PROFILE } from '../core/profile.js';
import { LAYERS, wrapI, cellKey, ringOfCell } from '../core/layout.js';
import { hash2i } from '../core/util.js';

const QL = 3, QROUND = 6;
const ROWS = [[1, 4], [5, 8], [9, 12], [13, 17]];           // j of each quarter row along the axis
const BASE_LOOK = PROFILE.look || null;

const mergeLook = (a, b) => {
  if (!a) return b || null; if (!b) return a;
  const o = Object.assign({}, a, b);
  o.street = Object.assign({}, a.street, b.street); o.lamp = Object.assign({}, a.lamp, b.lamp);
  return o;
};
export const REGIONS = (PROFILE.regions || []).map((r, k) => Object.assign({ index: k, share: { low: 1, middle: 1, high: 1 }, quarters: [], names: {}, mix: {}, plan: {}, people: {}, tags: [] }, r,
  { fullLook: mergeLook(BASE_LOOK, r.look) }));
const NONE = { id: '', index: -1, name: '', blurb: '', share: { low: 1, middle: 1, high: 1 }, quarters: [], names: {}, mix: {}, plan: {}, people: {}, tags: [], look: null, fullLook: BASE_LOOK };
export function regionById(id) { for (const r of REGIONS) if (r.id === id) return r; return null; }

const qRound = (qL) => Math.max(4, Math.round(LAYERS[Math.min(LAYERS.length - 1, qL * QL)].N / QROUND));
function rowOf(j) { for (let k = 0; k < ROWS.length; k++) if (j <= ROWS[k][1]) return k; return ROWS.length - 1; }
// the quarter a block is in: { qL, qi, qj }
export function quarterAddr(L, i, j) {
  const qL = Math.floor(L / QL), n = qRound(qL), N = LAYERS[L].N;
  return { qL, qi: ((Math.floor(wrapI(L, i) / N * n + 0.5) % n) + n) % n, qj: rowOf(j) };
}
function allowed(r, a) {
  const o = r.only; if (!o) return true;
  if (o.rings) { let ok = false; for (let j = ROWS[a.qj][0]; j <= ROWS[a.qj][1] && !ok; j++) if (o.rings.indexOf(ringOfCell(j)) >= 0) ok = true; if (!ok) return false; }
  if (o.decks) { const L0 = Math.min(LAYERS.length - 1, a.qL * QL), L1 = Math.min(LAYERS.length - 1, a.qL * QL + QL - 1); if (LAYERS[L1].d1 < o.decks[0] || LAYERS[L0].d0 > o.decks[1]) return false; }
  return true;
}
const pins = new Map();
for (const p of PROFILE.pinned || []) { const a = quarterAddr(p.at[0], p.at[1], p.at[2]); pins.set(a.qL + ':' + a.qi + ':' + a.qj, p); }

const qcache = new Map();
// Everything about the quarter a block is in: { key, region, name, band, look }.
export function quarterOf(L, i, j) {
  const a = quarterAddr(L, i, j), key = a.qL + ':' + a.qi + ':' + a.qj;
  let q = qcache.get(key); if (q) return q;
  const band = LAYERS[Math.min(LAYERS.length - 1, a.qL * QL)].band;
  let region = NONE, name = '';
  if (REGIONS.length) {
    const pin = pins.get(key);
    if (pin && regionById(pin.region)) region = regionById(pin.region);
    else {
      // a region may be kept to some rings or decks (region.only: { rings: [1, 2, 8, 9], decks: [16, 45] }): elsewhere its share is nothing
      const w = (r) => (allowed(r, a) ? Math.max(0, r.share[band] || 0) : 0);
      let total = 0; for (const r of REGIONS) total += w(r);
      const wt = total > 0 ? w : (r) => Math.max(0, r.share[band] || 0); if (!(total > 0)) for (const r of REGIONS) total += wt(r);
      let x = hash2i(a.qL * 131 + 7, a.qi * 977 + a.qj * 53 + 11) * (total || 1); region = REGIONS[0];
      for (const r of REGIONS) { const k = wt(r); if (k <= 0) continue; x -= k; region = r; if (x <= 0) break; }
    }
    const names = region.quarters;
    name = pin && pin.name ? pin.name : names.length ? names[(((a.qi * 7 + a.qj * 13 + a.qL * 11) % names.length) + names.length) % names.length] : '';
  }
  // a quarter may have a look of its own over its region's (PROFILE.quarterLooks, by the quarter's name), and lamp hours
  const ql = name && PROFILE.quarterLooks ? PROFILE.quarterLooks[name] : null;
  const look = ql ? mergeLook(region.fullLook, ql) : region.fullLook;
  q = { key, qL: a.qL, qi: a.qi, qj: a.qj, band, region, name, look, lamps: ql && ql.lamps ? ql.lamps : region.lamps || null };
  qcache.set(key, q);
  return q;
}
// A block of each kind of region, for the cab's list: the nearest quarter of that kind to a cell, and the block at its middle.
export function nearestOfRegion(regionId, from) {
  const L0 = from ? from.L : 0, j0 = from ? from.j : 3;
  let best = null, bd = 1e9;
  for (let qL = 0; qL * QL < LAYERS.length; qL++) {
    const L = Math.min(LAYERS.length - 1, qL * QL + 1), n = qRound(qL), N = LAYERS[L].N;
    for (let qi = 0; qi < n; qi++) for (let qj = 0; qj < ROWS.length; qj++) {
      const i = Math.round(qi / n * N) % N, j = Math.round((ROWS[qj][0] + ROWS[qj][1]) / 2);
      const q = quarterOf(L, i, j); if (q.region.id !== regionId) continue;
      const si = i > N / 2 ? i - N : i, fi = from ? (from.i > LAYERS[from.L].N / 2 ? from.i - LAYERS[from.L].N : from.i) / LAYERS[from.L].N : 0;
      const d = Math.abs(L - L0) * 3 + Math.abs(j - j0) * 2 + Math.abs(si / N - fi) * 60;
      if (d < bd) { bd = d; best = { L, i, j, quarter: q.name, key: cellKey(L, i, j) }; }
    }
  }
  return best;
}
// One of the block's word lists: its region's own (region.names[name]) where it has one, else the drum's.
// A region may carry any of: BLOCK_FIRST, BLOCK_LAST, BLOCK_WHOLE, AVENUE_LAST, STREET_LAST, STREET_FIRST, FAMILY, GIVEN,
// HALL_DISHES, BLOCK_PRIDE, centreNames (read in city.js), NOTICES (street and court notice pillars) and STAIR_LINES
// (notes pinned to the residents' stair doors).
export function regionList(region, name, fallback) { const v = region && region.names ? region.names[name] : null; return v && v.length ? v : fallback; }
// a list that may be given whole or by band: { low: [...], middle: [...], high: [...] }
export function byBand(v, band) { return v && !Array.isArray(v) && (v.low || v.middle || v.high) ? (v[band] || v.middle || v.low || v.high) : v; }
