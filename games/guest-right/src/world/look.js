// The look of whatever is being built now.
//
// The generated city was first drawn for Chervil, with Chervil's colours written into its parts: the finishes of
// house fronts (FIN), the palettes of shops and rooms (PALETTES), the courts' (PAL), felt, lanterns, cloth, and the
// street's own ironwork and lamps. Those tables are still where every builder reads them. What has changed is that
// they are filled, per drum and per region of a drum, from the drum's profile: the streamer calls setLook(region's
// look) before each slice of a block's building, and setLook(null) after, which puts back the drum's own base look
// (PROFILE.look) for anything built by hand. A table a profile does not give keeps its first contents (Chervil's).
//
// A look (PROFILE.look, and each region's `look`, which is laid over it):
//   fin:      [{ mat, tint, dado: { h, mat, tint } | null, trim, door, curtain }, ...]   fronts of ordinary houses
//   shop:     [{ wall, dado, floor: [mat, tint], frame, plinth, awning: [a, b], sign: [ground, letters, accent] }, ...]
//   court:    [{ field, band, runner, slab, rail, ceilA, ceilB, sky, ground, stall }, ...]
//   felt, lantern, cloth, flags: [hex, ...]
//   street:   { beam, rivet, ceiling, stringer, border, brass, cord, shade, K, power, range, glowSky, glowGround, glow,
//               field: [hex...], runner: [hex...], band: hex, baffles: bool, cloth: bool | null, bunting: bool | null,
//               festive: bool | null (null: as the calendar says), lanterns: bool | null,
//               floor: the street floor's material (null: 'terrazzo'), runnerMat: the runner's (null: 'pattern'),
//               courtFloor: the court floor's (null: 'terrazzo'), surf: the street's footstep surface (null: 'tile') }
//   lamp:     { K: shift in kelvin added to every kit lamp, power: multiplier }     lamps inside lots
// Tables shorter than Chervil's are repeated to its length, so an index that was good before is good still.
import { PROFILE } from '../core/profile.js';

const STREET0 = {
  beam: '#7d3526', rivet: '#5e2a20', ceiling: '#b5aa92', stringer: '#8e8572', border: '#58625b', brass: '#b8914a', cord: '#d8cdb8', shade: '#2f5146',
  K: 2850, power: 15, range: 7, glowSky: '#ffd9a8', glowGround: '#b88c64', glow: 0.17,
  field: null, runner: null, band: null, baffles: true, cloth: null, bunting: null, festive: null, lanterns: null,
  floor: null, runnerMat: null, courtFloor: null, surf: null,
};
const LAMP0 = { K: 0, power: 1 };
export const LOOK = { street: Object.assign({}, STREET0), lamp: Object.assign({}, LAMP0), region: null };

const tables = new Map();            // name -> { arr, first }
// A module that owns a table of colours registers it here, once, at its top level.
export function lookTable(name, arr) { tables.set(name, { arr, first: arr.slice() }); apply(current); return arr; }

const base = PROFILE.look || {};
let current = null;
function fill(t, src) {
  const a = t.arr, n = t.first.length; a.length = 0;
  if (!src || !src.length) { for (const v of t.first) a.push(v); return; }
  const m = Math.max(n, src.length); for (let i = 0; i < m; i++) a.push(src[i % src.length]);
}
function apply(look) {
  for (const [name, t] of tables) fill(t, (look && look[name]) || base[name]);
  Object.assign(LOOK.street, STREET0, base.street, look ? look.street : null);
  Object.assign(LOOK.lamp, LAMP0, base.lamp, look ? look.lamp : null);
}
// setLook(look): the tables and LOOK take this look (a region's), or the drum's base look when it is null.
export function setLook(look, region) { current = look || null; LOOK.region = region || null; apply(current); }
apply(null);
