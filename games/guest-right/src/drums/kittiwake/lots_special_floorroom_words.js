// The Floor Room's words (content/drums/kittiwake.md, section 5, `floorroom`: the Walking Club; the regions in section 3;
// the custom "The Walking Club" and the discovery `home-lighter` in section 10). Numbers that depend on the deck (its
// round, the floor's speed, how much a walker gains or loses) are passed in, so every line is true where it is read.

// the fascia: [name, sub], by region
export const NAMES = {
  common: [['WALKING CLUB', 'we walk · on the floor'], ['THE FLOOR ROOM', 'walks on Sunday · tea after'], ['WALKING CLUB', 'right round the deck · prams welcome'], ['FLOOR ROOM', 'walking club · kilometres kept']],
  shed: [['WALKING CLUB', 'we walk · on the floor'], ['FLOOR ROOM', 'walks at the change'], ['WALKING CLUB', 'the shed walks · tea after'], ['THE FLOOR ROOM', 'kilometres kept since the founding']],
  league: [['WALKING CLUB', 'away walks · scarves welcome'], ['FLOOR ROOM', 'walking for the legs'], ['WALKING CLUB', 'the long way to the match'], ['THE FLOOR ROOM', 'kilometres, never goals']],
  loft: [['WALKING CLUB', 'for those who prefer the floor'], ['FLOOR ROOM', 'no sleeves past the peg'], ['THE FLOOR ROOM', 'we walk · they fly · tea for both'], ['WALKING CLUB', 'kept on the floor since the founding']],
  night: [['WALKING CLUB', 'night walks · the deck to ourselves'], ['FLOOR ROOM', 'walks at lamp-night · whisper'], ['WALKING CLUB', 'open 16:00 to 08:00'], ['THE FLOOR ROOM', 'the crews\' club · quiet by day']],
  terrace: [['WALKING CLUB', 'slow walks · canes welcome'], ['FLOOR ROOM', 'a short round · tea after'], ['THE FLOOR ROOM', 'walking since before the urn'], ['WALKING CLUB', 'half a g · twice the walk']],
};

// the club's own routes, taped on the map, by region (a room tapes four to six of them)
export const ROUTES = {
  common: ['the Washline round', 'School End and back', 'the Laundry loop', 'Coatpeg to the lifts', 'the Sunday round', 'the pram walk', 'Second Left and home', 'the Hundred Doors'],
  shed: ['the Spool Row round', 'the change walk', 'Pirnfield and back', 'the long way to the shed', 'the Warp End loop', 'the Doffings', 'the night-shift round', 'Beltside and home'],
  league: ['the away walk', 'the Heavyside loop', 'the warm-up round', 'Throwline and back', 'the long way to the ground', 'the Fixture Row round', 'the cool-down', 'the Half Time loop'],
  loft: ['the ground round', 'Netside on foot', 'the under-the-nets walk', 'Cordside and home', 'the floor round', 'the Sock End loop', 'the long way to the lifts', 'Plumbline and back'],
  night: ['the lamp-night round', 'the empty deck', 'Shutters and home', 'the quiet loop', 'Netdown to the lifts', 'the late breakfast round', 'Dim Row and back', 'the deck to ourselves'],
  terrace: ['the slow round', 'bench to bench', 'the Tea Rail loop', 'Old Wings and home', 'the short round', 'Gentle Rise and back', 'the urn walk', 'the Light Step loop'],
};

// the slate: the first line is always the same; the reply under it, in another hand, by region
export const SLATE_TOP = 'SOME OF US LIKE THE FLOOR.';
export const SLATE_REPLY = {
  common: ['All of us, here.', 'Some of us like the floor and a cup of tea.', 'All of us, and the prams.', 'Most of us like the floor on Sundays.'],
  shed: ['Some of us like the ceiling. Most of us like tea.', 'All of us, here.', 'We make it. They fly it. We walk.', 'All of us, after the change.'],
  league: ['All of us, here. Especially the heavy side.', 'The floor never lost a match.', 'All of us, and the legs agree.', 'Some of us like the pitch. Same thing.'],
  loft: ['All of us, here. Even in Netside.', 'Some of us like both. Leave the sleeves on the peg.', 'All of us, and our mothers.', 'The floor has been very good to us.'],
  night: ['All of us, here. Quietly.', 'Some of us like the floor at four in the morning.', 'All of us. We have seen enough flying.', 'On our nights off we walk very flat.'],
  terrace: ['All of us, here. We have tried the other.', 'All of us, slowly.', 'Eighty years up. Now the floor.', 'The floor and a bench every thirty metres.'],
};

// the keeper (open, walkers back), by region; a dozen numbers are passed in: n = deck, lap = km, laps = times round
export function keeperLines(rg, n) {
  const L = {
    common: [
      '"Sunday is the long one: right round, ' + n.lap + ' km, tea at the halfway. Children walk the first hour and ride the last on whoever is biggest."',
      '"We keep the kilometres on the board and the routes on the wall. Nobody keeps anything else. That is the whole club."',
      '"Sign the book and your route goes on the map in blue. Guests in blue, members in their own colour, and nobody argues about the colours."',
      '"People think a walking club is for people who cannot fly. It is for people who like walking. There is a difference and we know it."',
    ],
    shed: [
      '"We walk. On the floor. The shed\'s own club has said it longest, and we say it too."',
      '"Night shift comes off at four and walks home the long way. Round the deck, ' + n.lap + ' km, and bed. It takes the loom out of your shoulders."',
      '"' + n.laps + ' times round since the founding. Bodil\'s room is ahead of us and she will tell you so."',
      '"Two hundred and twelve of the shed have been up. Every one of the rest has been round. Ask me which I would rather."',
    ],
    league: [
      '"The eleven walks it the day before a match. Keeps the legs honest. The goalkeeper walks it twice, for the nerves."',
      '"This is the heavy end of the drum. You feel the floor here. Walk it every week and your bones say thank you on bones day."',
      '"We have a league of our own: kilometres, by club. We are third. Third has a slate."',
      '"Walk spinward to the ground and you arrive heavy. Walk home anti and you come back lighter. Like the ball, only slower."',
    ],
    loft: [
      '"Yes, a walking club, here, under the nets. Somebody has to keep the floor company."',
      '"Half the street has been up this month. We have been round this deck ' + n.laps + ' times. We are not in competition. We are winning."',
      '"Sleeves on the peg by the door, please. Nobody flies in the clubroom and nobody minds."',
      '"My mother never went up once. She says the floor has been very good to her. This was her chair."',
    ],
    night: [
      '"The deck is empty at four in the morning. Lamps down, streets quiet, and the whole round to ourselves."',
      '"We come off the net at seven, sleep till three, and walk at lamp-night on our nights off. On my nights off I lie very flat, except when I walk."',
      '"Speak low. Half the stair is asleep and the other half is walking."',
      '"' + n.lap + ' km round. At a crew\'s pace that is a night\'s breakfast walked off."',
    ],
    terrace: [
      '"Half a g up here. You walk twice as far on the same knees. That is the whole secret of the terraces."',
      '"The round on this deck is ' + n.lap + ' km. It was further when we were younger and lived lower down."',
      '"We walk at a metre a second and stop at every bench. There is a bench every thirty metres. We do not reach many kilometres."',
      '"I flew eighty years. Then I thought, I know what it looks like. The floor I am still finding out."',
    ],
  };
  return L[rg] || L.common;
}
export const KEEPER_EVENING = [
  '"Walkers back, shoes off, kettle on. This is the best hour of the club and it is not even on the board."',
  '"Everybody is telling everybody how far they went. It was the same distance for all of them. They tell it anyway."',
  '"Tea is on the table. Help yourself and do not sit in the good chair. You will see why."',
  '"Lamps down at eleven. Write your kilometres up before then or they do not count, and they do."',
];
// the walkers are out: the keeper minds the room
export const KEEPER_OUT = [
  '"They are all out on the round. I keep the kettle warm and the map straight."',
  '"Everybody is out. Back about the time on the board, give or take the tea at the halfway."',
  '"I stayed behind to re-tape the old route. The tape lifts where the sleeves brush the wall."',
  '"Out walking, the lot of them. You can follow them on the map if you know where to look. I do."',
];
// shut (outside hours), lamp-night, and the day-sleepers' room by day
export const SHUT = [
  'Shut. The chairs are pushed in, the kettle is cold, and only the beans have their lamp on.',
  'Nobody here. Shoes in pairs on the rack, laces tied together. A card on the book: "Back in the morning. Sign anyway."',
  'The room is shut. The map hangs in the half dark, the tapes gone grey, the pins still standing.',
  'Shut till morning. The tally board has been written up and the chalk lined on its ledge.',
];
export const NIGHT = [
  'Lamp-night. One low lamp by the door, the map dim on the wall, and the tub of beans lit like a window.',
  'After eleven the club keeps the bean lamp and nothing else. That was voted. The beans won.',
  'The lamps are down. The good chair is empty for once, its blanket folded on the arm.',
  'Lamp-night, and the room is dark but for the beans. Somebody has left a cup on the tally ledge.',
];
export const ASLEEP = [
  'A rose ribbon on the handle. The crews are asleep upstairs and the club is shut till 16:00. The beans keep their lamp.',
  'DIM ON PURPOSE, says a card on the book. The members sleep by day. Walks at lamp-night.',
  'Curtains drawn, chairs up, a ribbon on the kettle. Breakfast is at four in the afternoon.',
  'Quiet. The club opens at 16:00, when the crews wake. The map waits in the dark.',
];
