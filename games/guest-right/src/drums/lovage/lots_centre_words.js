// Lovage's centres: every line read in a Common, a Lot Room or a Garden Hall (content/drums/lovage.md, sections 3, 5,
// 10). {block}, {first} (the keeper), {cook}, {Dish}, {line}, {deck}, {g}, {avenue}, {street} are filled in per block.

// ---- the Common
// What the keeper says when you lift a lid for the first time in a block (after "Today at the Common: ...").
export const LID_FIRST = {
  middling: ['You are a guest. Sit anywhere, that is the rule, and the lit end is the warm end.', 'Spoon in the jar, lid on the rack after. Nobody counts, except me.', 'Free table at eight, one and six. You found it at a good minute.', 'Sit where the noticeboard can see you. It likes a new face.'],
  dims: ['Sit anywhere. The chairs came from home, so mind the third one, it was a grandmother\'s.', 'Free table, same as upstairs. Smaller lamps. Same pot.', 'You\'re a guest, so you sit. Nobody here asks what you paid for anything.', 'Spoon\'s in the jar. If it bends, that is the jar\'s fault.'],
  shift: ['Night table, day table, it is the one pot. Sit where it\'s quiet, half the room has just woken up.', 'Breakfast at any hour here. If it is noon, it is breakfast for somebody.', 'You\'re a guest: sit anywhere. Mind the boots by the door, they belong to people asleep.', 'The jook is better after two. Or it is the hour. Nobody has settled it.'],
  rota: ['Sit anywhere. Your turn to wash is not on the board, you are a guest. Enjoy it, it is the only time.', 'We serve by turns here, oldest first, and tonight the oldest is me.', 'Guests sit anywhere. The rest of us sit where the rota says, and argue about it.', 'Lid on the rack after. The rack has a rota too.'],
};
export const LID_AGAIN = ['Back again. Same pot, warmer.', 'Second bowl. That is allowed. It is in the minutes.', 'Lid on the rack after, please. We counted ninety-nine last birthday.', 'Have some Nine, you look peaky.', 'Help yourself. I will pretend I did not see you take two.'];
export const SHUT = {
  middling: ['The pots are up on the shelf with their lids on, and the pass is shuttered. A card: FREE TABLE FROM SIX. THE LAMPS GO UP FIRST.', 'Shut till six. The noticeboard is still open, if you read in the dark.'],
  dims: ['The shutter is down over the pass, and a card in a child\'s hand: SHUT. BACK AT SIX. THE KETTLE IS HOT IF YOU ARE COLD.', 'Shut till six. Somebody has left a cup of tea on the bench, lidded, for whoever comes.'],
  rota: ['The pass is shut. On the shutter, the rota for opening: tomorrow at six, deck 19. Under it: NOT AGAIN.', 'Shut till six by vote. The board says who voted for six and who voted for half past.'],
};
// Asking the keeper: the design's four, and more in each region's voice.
export const KEEPER = {
  all: ['Free table at eight, one and six. The Friday dish is the rents\'. You\'re a guest: sit anywhere, that\'s the rule.', 'Everything here is lidded, and so is the keeper before her tea.', 'Guest-right in Lovage is a bed and a seat. The Hollow you bid for, like everyone.', 'Mill lager\'s free. Gin\'s at the cellar, and it isn\'t.'],
  middling: ['Nobody under thirty admits to eating here by choice. Look at the queue. Count the under thirties.', 'The lit end is twelve hours of overcast light, free. You can mend a shirt there and see the stitches.', 'Nobody cooks on Fridays. The Friday dish is the whole point of a week, they tell me, every Friday.', 'I have kept this pass {years} years. I have seen four tables wear out and one keeper, which was me.'],
  dims: ['No lit tables down here. We voted the lamps to two hundred and gave the saving to the bench. The children read anyway.', 'Everybody here came off the list, me included. Nobody bid for my flat. I have been grateful to nobody since.', 'It is not dim. It is what light is, if you are not showing off.', 'The chairs are from home. When somebody moves up they leave a chair. It is how we know they were here.'],
  shift: ['I take the pass at ten and hand it back at six. The day keeper and I have never sat down together. We leave notes.', 'Half this room is eating breakfast and half is eating supper, and it is the same jook.', 'Don\'t tell them about your Hollow plot while they eat. They work at noon and fly at night, the ones who fly.', 'The petition table is by the door. Sign it or don\'t, but pass the salt.'],
  rota: ['The Turn Room. Everything here goes by the board: who washes, who serves, who gets the dawn plot. Even me.', 'We bid as one and share it out like grown-ups. The auction can\'t stand it.', 'The court sat three hours on the kettle. We are a very democratic kettle.', 'My mother came from Sorrel. She says this is Sorrel with paperwork. She kept the paperwork.'],
};
// The noticeboard: two notices and a reply in chalk (section 10, and section 3 by region).
export const NOTICES = {
  all: [
    'Laundry: machines six till eleven. Sunday mornings are the Shift Rows\'. Day sleepers thank you.',
    'Lost: a brass spinning top, child\'s, in the court. Last seen going anti.',
    'Book club reads the new one from Spelt\'s press this month. We will not finish it. We will discuss the cover with feeling.',
    'Thank you to whoever mended the court bench. It no longer bites.',
    'Class 6 to the Hollow on Friday, first noon, from the rents. Hats. Water. No running across other people\'s hours.',
    'Even Room, Saturdays. This week\'s scale: 25 kays a kilo. Bring things, take things, weigh both.',
    'Methanol. If it smells sweet and you did not buy it from a cellar, pour it away. Test strips free at the Duty Room.',
    'Hollow hours at auction tonight, the Ring hall. Wedding parties may bid jointly.',
    'Tally: should the court\'s tub tree be a plum. Yes 211 · No 198 · A pear 64.',
    'Night nursery wants a reader for Tuesdays. Read slowly. They pretend to be asleep, and then they are.',
    'Bone checks, results at the clinic desk. Low-deck children: straight as ever.',
    'Answering board rules. Pin your notice. Answer in chalk. No answering an answer more than twice.',
  ],
  middling: ['Clinic: the fitting, for this year\'s fourteens. Third week, mornings. Bring a grown-up and a book.', 'Lost: one blue mitten, child\'s, left hand. It is with the right hand at number 40 and they miss each other.', 'Choir: Wednesdays at seven. We are not good. We are loud, which is nearly the same in this air.', 'School concert, Friday, here. Recorders. Please bring patience and something soft for the ears.', 'Front for sale: 9.5 m on {street}, a baker\'s for 61 years. Ovens stay. Offers to the block office.'],
  dims: ['Mender: soles 2 kays, heels 1. While you wait. Children\'s shoes let out free on a Monday.', 'Court sits Thursday. Item: the washing. Item: who took the ladder. Item: the ladder.', 'Nursery has two places from the new month. Ask for Fenna. Bring a spare everything.', 'Lamps on this street held at 200 lux, by vote, 176 to 40. The forty may borrow a lamp.', 'Thank you to whoever mended the step at number 12. It had been wrong for forty years and now we keep tripping.'],
  shift: ['Day sleepers on this corridor. Lamps low nine till four. Doors shut softly. Boots off at the bend.', 'Night nursery: in at nine, out at six, fed twice, read to once. Bring the star-shaped pillow.', 'Noodle bench open till the first train. Broth after three is the broth from before three, kept hot.', 'Lost at Berth 14: a crew kerchief, vermilion, with a darn shaped like a door. Ask at the counter.', 'Spar crew wanted: sunline fitting, nights. You will not see the noon. You will see the line close up.'],
  rota: ['Rota for Hollow plots, this month. Dawn: decks 120 to 122. First noon: 123 to 125. Swaps at the court.', 'Joint bid tonight for twelve lake plots, Saturday noon. Pledges to the block office by six. Oldest first after.', 'Ladder: sign out, sign in. It has been to deck 140 and back without us. It is not a pilgrim.', 'Swap: my turn descaling the kettle for anybody\'s turn watering the garden. I am a hundred and four and would like to sit down.', 'Thank you, everybody, for the birthday. Ninety-nine lids returned of a hundred. Whose has the hundredth.'],
};
export const REPLIES = ['Chalked under it: "Read faster."', 'Chalked under it: "Sign both. Confuse them."', 'Chalked under it, in a child\'s hand: "It went further than you would think."', 'Chalked under it: "A plum."', 'Chalked under it: "We have read the board. We would like to again."', 'Chalked under it: "Put me down as cross."', 'Chalked under it, then rubbed out, then chalked again: "Lovely."', 'Chalked under it: "Who had the ladder."'];
export const LIT_SIT = ['Twelve hours of overcast light on this table, free. Mend, read or argue.', 'The light falls flat and even, with no shadow under your hand. A woman across the table threads a needle first time and looks pleased with the ceiling.', 'Overcast light, eight till eight, the rents\'. A boy beside you is reading a book about the Gate with his mouth open.', 'You sit in the lit end. It is like a dull afternoon in the Hollow, without the bidding.'];
export const BENCH_SIT = ['The homework bench: long, lit to two hundred lux by vote, and a tutor on it from four to six. Free; the tutor is the rents\'.', 'A row of children, a row of green lamps, and one grandmother checking sums without her glasses.', 'Two hundred lux at the bench. Upstairs they would call it dim. The boy next to you has finished his sums and started yours.', 'You sit at the bench. A girl lends you a pencil and asks what anti is in Spelt.'];
export const PLATE = ['{block} · deck {deck} · {g} g', 'The noon costs each of us 0.22 kays a day. The rents pay it.'];
export const BIRTHDAY = ['A birthday at the far table: a Glasshouse cucumber at every place, cut thick and salted, and nine layers of kuih lapis counted out loud.', 'Somebody\'s birthday. A cucumber each, from the Glasshouse, for a Low-deck child. Sing, everybody, it\'s free.', 'The birthday table: a cucumber at every place and a child at the head of it pretending not to be pleased.', 'A cucumber each and a song that goes on one verse too long. The child counts the layers of the cake out loud and gets ten.'];
export const TAKE = ['A crate by the door marked TAKE: outgrown coats, a pair of shoes let out twice, a satchel. Put a coat in, took out a better coat, somebody says. Don\'t tell the corner.', 'The Take crate: a child\'s coat, size seven, a ladle that bends, a book with tea on every page.', 'TAKE, on the crate, in umber paint. Under it in chalk: AND LEAVE. Under that: OR DON\'T.', 'The crate is nearly empty. A card: THE DIMS SAY THANK YOU FOR THE PRAM.'];
export const PETITION = {
  head: 'A Longer Night. Ten hours of noon, not twelve, and the Spindle open two hours more.',
  lines: ['A long book on the table, open, with a pen on a chain. Under the count somebody has written: I work at noon and fly at night. I want both. Put me down as cross.', 'The table has a second book at its far end, Twelve Hours, with fewer pages turned. Nobody sits at that end.', 'A crew kerchief keeps the page. The last name was signed at four this morning in a hand that had just finished a shift.'],
  signed: ['You sign. The pen is warm from the last hand. The count on the card goes up by one, and the man at the table says thank you without looking up from his broth.', 'You sign under a spar fitter and above a baker. The card says one more.'],
  again: ['Your name is there, between a spar fitter and a baker. It is still one more.'],
};
export const NIGHT_KEEPER = ['The night keeper, at the pass from ten: lids, a ladle, a book face down by the pots.', 'At night the pass is the brightest thing on the deck. The keeper says it saves her a lamp at home.'];
export const ROTA = {
  board: ['The rota board: slates by deck and hour across the head wall. WASH, SERVE, KETTLE, DAWN PLOT, and the chalk names under each, some rubbed out and written back.', 'Slates by deck and hour. Dawn plots this month go to decks {d1} to {d2}, first noon to the next three. Swaps at the court.', 'The board runs oldest first for flats and by turns for plots. Somebody has written DAWN AGAIN under deck {d1} and underlined it twice.'],
  question: 'Allotment Question, last time: allot 34, auction 59, blank 7. Nine years to the next. We are counting.',
  turn: ['You take a turn washing up, chalked under a name that has had it three weeks running. The block thanks you in chalk.', 'You put your name down for the kettle. Somebody adds a line under it: A GUEST. LOVELY.'],
  again: ['Your name is on the board in chalk. Nobody has rubbed it out. That is a kind of welcome.'],
};
export const BOOTS = ['Work boots in a row under the bench by the door, each pair with a kerchief stuffed in a toe. Their owners are asleep upstairs, or at the Gate, or on the spar.', 'Boots, kerchiefs, a folded blackout cloth. A card: TAKE THEM IF THEY ARE YOURS. THEY ARE NOT YOURS.'];
