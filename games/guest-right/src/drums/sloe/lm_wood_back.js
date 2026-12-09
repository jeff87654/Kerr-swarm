// The silent wood at the back wall: the Sap House and the Picking Sheds (lm_wood_ends.js). A region of its own,
// 1.8 km from the lake glade.
import { tick } from './lm_wood_parts.js';
import { buildSapHouse, buildSheds } from './lm_wood_ends.js';
import { magnets } from './lm_horns_kit.js';

export const place = {
  id: 'sloe-lm-wood-back', name: 'The Sap House', order: 10,
  region: 'sloe-wood-back',
  near: { frame: 'hollow', x: 790, z: 3655, r: 320 },
  stops: [{ id: 'sloe-wood-back', name: 'The Sap House', sub: 'the Hollow · the silent wood · the Picking Sheds', group: 'The Hollow', spawn: 'sloe-wood-back', deck: 376, zd: 3655 }],
  async build(game) {
    const t0 = performance.now(), W = game.world, f = W.frame('hollow', 1500, 0, 0), zones = [];
    const s = W.scope('sloe-wood-back', f);
    const r = buildSapHouse(game, s, zones);
    await tick();
    buildSheds(game, s, zones);
    magnets(game, s, [{ day: 0, from: 8, to: 18, place: 'sloe-wood-sheds', k: 0.4 }, { day: 0, from: 9, to: 20, place: 'sloe-wood-saphouse', k: 0.25 }]);
    let dead = false; s.onDispose(() => { dead = true; });
    const follow = () => { const lz = game.hollow && game.hollow.zone; if (!lz || dead) return; for (const z of zones) z.ambience = lz.ambience; };
    game.events.on('prerender', follow); s.onDispose(() => game.events.off('prerender', follow));
    let left = s.finish(48); while (left) { await tick(); left = s.finish(48); }
    game.spawns['sloe-wood-back'] = { frame: f, x: r.spawn.x, y: r.spawn.y, z: r.spawn.z, yaw: r.spawn.yaw };
    console.log('[sloe-lm-wood-back] built in ' + (performance.now() - t0).toFixed(0) + ' ms');
  },
};
