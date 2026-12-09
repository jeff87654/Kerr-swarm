// The silent wood (content/drums/sloe.md section 6), on Sloe's Hollow floor: the landmark, and the largest.
//
// You arrive at the lift pavilion on the lake glade, an island of meadow where the axial ride at x = 785 crosses the
// long lake on its causeway. Ten paces off the plinth and the view opens anti along the water: the lake curving up
// and away, the yew island black in it, the middle round ride climbing beyond until it stands on end overhead.
// Smaller places: the lake glade and its talk hut (lm_wood_glade.js, lm_wood_huts.js); Aud's yews, the oldest stand,
// 430 m along the ride (lm_wood_yews.js); the sloe hedges at the front glade (lm_wood_walk.js); the residents' shore,
// seen from the causeway. Set pieces: Listen (sloe.listen), the echo (sloe.echo), the talk hut (sloe.hut), and walk it
// silent (sloe-wood_silent). The Front Lodge and the Sap House are at the two walls, regions of their own
// (lm_wood_ends.js).
//
// Frame 'hollow': x metres spinward round the floor, z the drum's z, y up.
import { REGION, ENV, tick } from './lm_wood_parts.js';
import { SPAWN, buildPavilion, buildCauseway, buildShore, buildYewIsland, buildGladeBits } from './lm_wood_glade.js';
import { buildYews } from './lm_wood_yews.js';
import { buildWalk } from './lm_wood_walk.js';
import { magnets } from './lm_horns_kit.js';

export const place = {
  id: 'sloe-lm-wood', name: 'The silent wood', order: 10,
  region: REGION,
  near: { frame: 'hollow', x: 785, z: 1875, r: 900 },
  stops: [
    { id: 'sloe-wood', name: 'The silent wood', sub: 'the Hollow · the lake glade · walk it silent', group: 'The Hollow', spawn: 'sloe-wood', deck: 376, zd: 1875 },
  ],
  async build(game) {
    const t0 = performance.now(), ms = [];
    const lap = () => { ms.push(Math.round(performance.now() - t0)); };
    const W = game.world;
    const f = W.frame('hollow', 1500, 0, 0);
    const hz = game.hollow && game.hollow.zone;
    const env = hz && hz.env ? hz.env : Object.assign({}, ENV);
    const zones = [];
    const scopes = [];
    const mk = (id) => { const s = W.scope(id, f); scopes.push(s); return s; };
    const ctx = { game, f, s: null, zones, env, dead: false };

    // the lake glade: pavilion, berth, talk hut, causeway and its rail, the echo, the shore, the yew island's mass
    ctx.s = mk('sloe-wood-glade');
    ctx.s.onDispose(() => { ctx.dead = true; });
    const pav = buildPavilion(ctx); ctx.pavSlate = pav.slate;
    buildGladeBits(ctx); lap();
    await tick();
    ctx.s = mk('sloe-wood-causeway'); buildCauseway(ctx); buildShore(ctx); buildYewIsland(ctx); lap();
    await tick();
    // Aud's yews
    ctx.s = mk('sloe-wood-yews'); buildYews(ctx); lap();
    await tick();
    // the ride, the front glade, the hedge, the silent walk
    ctx.s = mk('sloe-wood-ride'); buildWalk(ctx); lap();

    // walkers on the ride and the causeway all day, silent; the shore at its turns; the wardens raking in the yews
    magnets(game, scopes[0], [
      { day: 0, from: 7, to: 23, place: 'sloe-wood', k: 0.35 },
      { day: 0, from: 7, to: 23, place: 'sloe-wood-shore', k: 0.6 },
      { day: 0, from: 6, to: 18, place: 'sloe-wood-yews', k: 0.35 },
      { day: 0, from: 8, to: 21, place: 'sloe-wood-glade', k: 0.25 },
      { day: 0, from: 9, to: 18, place: 'sloe-wood-hedges', k: 0.2 },
    ]);
    // every zone follows the Hollow's day, dusk and night bed
    const zs = zones.filter((z) => z.ambience && z.ambience.indexOf('hollow') === 0);
    const follow = () => { const lz = game.hollow && game.hollow.zone; if (!lz || ctx.dead) return; for (const z of zs) z.ambience = lz.ambience; };
    game.events.on('prerender', follow);
    scopes[0].onDispose(() => { if (game.events.off) game.events.off('prerender', follow); });

    for (const s of scopes) { let left = s.finish(48); while (left) { await tick(); left = s.finish(48); } }
    game.spawns['sloe-wood'] = { frame: f, x: SPAWN.x, y: pav.Y + 0.02, z: SPAWN.z, yaw: SPAWN.yaw };
    lap();
    console.log('[sloe-lm-wood] built in ' + (performance.now() - t0).toFixed(0) + ' ms (glade ' + ms[0] + ', causeway ' + ms[1] + ', yews ' + ms[2] + ', ride ' + ms[3] + ', finish ' + ms[4] + ')');
  },
};
