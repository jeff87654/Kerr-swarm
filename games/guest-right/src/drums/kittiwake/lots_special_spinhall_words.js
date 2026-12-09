// The spinball hall's words (content/drums/kittiwake.md, section 5, `spinhall`; League quarters in section 3).

export const SPIN_NAMES = {
  league: [['SPINBALL', 'the heavy stand · home side spinward'], ['THE HALL', 'axis flies true · spin sinks'], ['SPINBALL HALL', 'training Tuesday and Thursday'], ['THE PITCH', 'bring a scarf']],
  common: [['SPINBALL', 'schools by day · clubs after six'], ['THE HALL', 'break-time games · balls lent'], ['SPINBALL HALL', 'parents on the heavy side'], ['THE PITCH', 'under-twelves first']],
  shed: [['SPINBALL', 'the Long Shed Eleven trains here'], ['THE HALL', 'at the changes · scarves on'], ['SPINBALL HALL', 'we make it, they fly it, we play'], ['THE PITCH', 'boots, not sleeves']],
};

// the block's eleven: a name and two colours
export const ELEVENS = {
  league: ['Heavyside', 'Breakside', 'Dive Row', 'Throwline', 'Anti End', 'Truefield', 'Pitchside', 'Captain\'s Row', 'Whistle Row', 'Sinkside', 'Floatside'],
  common: ['Middlefield', 'School End', 'Laundry Row', 'Odd Numbers', 'Even Numbers', 'Coatpeg', 'Halfdeck', 'Peg Row'],
  shed: ['Long Shed Eleven', 'Spool Row', 'Pirnfield', 'Warp End', 'Tackle Row', 'Clatter'],
};
export const RIVALS = ['Heavyside', 'Long Shed Eleven', 'Breakside', 'Spool Row', 'Dive Row', 'the Day Shift'];

export const RULE = ['AXIS FLIES TRUE · SPIN SINKS · ANTI FLOATS', 'That is the whole rule.', 'The rest is practice.'];
export const STANDS = ['HOME: HEAVY SIDE', 'AWAY: ANTI', 'NEUTRALS: STAND AT THE END', 'AND SAY NOTHING'];

// the Low Decks League after round 22, with the block's own eleven put in where it belongs
export function tableLines(home, seed) {
  const base = [['Heavyside', 41], ['Long Shed Eleven', 38], ['Breakside', 36], ['Spool Row', 33], ['Dive Row', 30], ['the Day Shift', 12]];
  if (!base.find((e) => e[0] === home)) { base.splice(2 + (seed % 3), 0, [home, 31 + (seed % 7)]); base.sort((a, b) => b[1] - a[1]); base.length = 6; if (!base.find((e) => e[0] === home)) base[5] = [home, 12 + (seed % 9)]; }
  return base.map((e) => e[0] + '|' + e[1]);
}

// the throw, worked out for this deck: V the floor's speed, u the throw, g
export function throwLines(V, u, g, d) {
  const hv = Math.pow(1 + u / V, 2), lt = Math.pow(1 - u / V, 2), t = d / u, dy = 0.5 * g * (hv - 1) * t * t;
  return [
    'Along the axis: in. Spinward: it dives under. Anti: it sails over. The coach writes something on her slate.',
    'Here the floor goes round at ' + Math.round(V) + ' m/s. Thrown spinward at ' + u + ' m/s the ball weighs ' + hv.toFixed(2) + ' of itself; thrown anti, ' + lt.toFixed(2) + '. Over ' + d + ' m that is ' + Math.round(dy * 100) + ' cm low, or high.',
  ];
}
export const COACH = {
  league: ['"Lob it anti. Anti. You\'re throwing like it\'s the axis."', '"Long throws down the pitch, short ones across. The across ones break, and you want them to."', '"In my day we threw along the axis and were grateful," says an old man on the bench, to nobody.', '"Heavy side, louder. You\'re home."'],
  common: ['"Break-time rules: everyone throws, nobody keeps score." Two children are keeping score.', '"Across the pitch it breaks. Down the pitch it doesn\'t. That\'s the lesson. Now go and get the ball."', '"Parents on the heavy side, please. Grandparents on the light side, for their knees."', '"Under-twelves, ten more minutes. Then the Middlefield mothers have the hall."'],
  shed: ['"Same as a shuttle," says the captain, who is a tackler. "Along the axis it goes where you send it."', '"Spinward and it drops two hands. Anti and it lifts two. You\'ve all watched a loom; act like it."', '"Change at four. Then the night shift has the hall, and they throw harder."', '"Long Shed Eleven, final Sunday. Practise the anti lob or don\'t come crying."'],
};
export const KIT = [
  'A card on the kit room door: "Balls stitched Tuesdays. Bring the ball, not the bits."',
  'Inside: balls in string nets on pegs, a stitching bench with a last shaped like a ball, and boots in pairs with tags tied on.',
  'A card on the shelf: "Lent: 31 balls. Back: 29. One is in the court netting. One is in somebody\'s cupboard and they know."',
  'The kit room smells of polish. A chalked list of who took which bib, crossed out when it comes back.',
];
export const OLD_MEN = [
  'Two old men at the end of the stand, keeping score of nothing. "Fourteen," says one. "Fifteen," says the other. Neither says of what.',
  'An old man at the end of the stand: "Neutrals stand at the end and say nothing." He has said this four times.',
  'Two old men on the end bench. "Heavyside by three, I\'d say." "You\'d say that at any score."',
  'At the end of the stand, an old woman with a slate: she has kept every score in this hall for forty years, she says, in a box under her bed.',
];
export const RALLY_END = [
  'Through the hoop. The heavy stand stands up and sits down again.',
  'Off the rim and out. The anti stand makes a noise like a kettle.',
  'In, from across the pitch, on the anti lob. The coach writes it down twice.',
  'Short and under, spinward, the way it always goes for this eleven.',
];
export const CLOSED = [
  'The hall is dark but for the exit lamps. The balls are in their nets and the score from the last game is still chalked up.',
  'Shut. A sweeper\'s cart is parked in the middle of the pitch, square on the centre spot.',
  'Nobody here at this hour. The hoops are still; the stands smell of polish.',
  'Closed. A notice on the kit room: "Lamps up at half six. So are we."',
];
