// Chervil, Herb Row: the drum the game was first made in. Its content is the game's original content
// (src/content/*.js) and its hand-built places are the ones in places.json beside this file. Everything here is data.
import { BLOCK_FIRST, BLOCK_LAST, BLOCK_WHOLE, AVENUE_LAST, STREET_LAST, STREET_FIRST, FAMILY, GIVEN, TRADES, HALL_DISHES, BLOCK_PRIDE, NOTICES, BAND_LINES, STAIR_LINES, COURT_CARDS } from '../../content/city.js';
import { CAST } from '../../content/cast.js';
import { PLACES } from '../../content/places.js';
import { CHATTER } from '../../content/chatter.js';
import { DISCOVERIES } from '../../content/discoveries.js';
import { CUSTOMS } from '../../content/customs.js';
import { ITEMS } from '../../content/items.js';
import { SIGNS } from '../../content/signs.js';
import { MENUS } from '../../content/menus.js';
import { TIPS } from '../../content/tips.js';

export const profile = {
  id: 'chervil', name: 'Chervil', row: 'Herb Row', kind: 'an open hall drum', motto: 'Nobody eats alone after six.',
  title: { kicker: 'An open drum on Herb Row', sub: 'Three nights in Chervil' },
  handBuilt: true,                      // Candlewick, Station Ring 2 and the story are built by hand (places.json)
  // The home block is built by hand, and so are the names of its neighbours.
  named: [
    { at: [0, 0, 3], name: 'Candlewick', avenue: 'Ladle Row', street: 'Thread Street', hall: "Marit Vell's Hall", cook: 'Marit Vell',
      dish: ['Thursday ramen', 'Hand-pulled noodles under a lid, the broth held on the loop since Tuesday.'], built: true, arches: { spin: 105, anti: -105, back: 104 } },
    { at: [0, 1, 3], name: 'Ropewalk', avenue: 'Ladle Row' }, { at: [0, -1, 3], name: 'Pennyfold', avenue: 'Ladle Row' },
    { at: [0, 0, 2], name: 'Lindenhall' }, { at: [0, 0, 4], name: 'Saffron Yard', street: 'Thread Street' },
    { at: [1, 0, 3], name: 'Hassock' }, { at: [1, 1, 3], name: 'Copperdown' }, { at: [0, 2, 3], name: 'Marrowfield' }, { at: [0, -2, 3], name: 'Tessera' },
  ],
  clock: { days: ['Thursday', 'the Quiet', 'Booking Day', 'the fourth morning'], after: 'another day', festive: 3, quiet: 2, start: [1, 9.667] },
  content: {
    BLOCK_FIRST, BLOCK_LAST, BLOCK_WHOLE, AVENUE_LAST, STREET_LAST, STREET_FIRST, FAMILY, GIVEN, TRADES, HALL_DISHES, BLOCK_PRIDE, NOTICES, BAND_LINES, STAIR_LINES, COURT_CARDS,
    CAST, PLACES, CHATTER, DISCOVERIES, CUSTOMS, ITEMS, SIGNS, MENUS, TIPS,
  },
};
