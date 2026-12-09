# Sorrel: the keys

Every id a later builder of Sorrel needs, with the design section it comes from (`content/drums/sorrel.md`). Where the
design and the canon (`docs/sorrel.md`) disagree, the canon wins and the line says so.
The profile is `profile.js`; regions and their mixes are in `regions.js`, looks in `looks.js`, the station, Hollow,
people and sound in `setting.js`, word lists in `content_city.js` (family and given names in `content_names.js`),
places in `content_world.js`, discoveries, customs, items and tips in `content_finds.js`, overheard lines in
`content_chatter.js`.

## Addresses

A cell is `[layer, round, along]`. Round 0 is the home meridian, which this drum takes as the middle of Heron (theta
45; Station Ring Two is in Heron in docs/sorrel.md). Hours are 30-degree wedges counted spinward from Hare (Hare 0 to
30, Heron 30 to 60, Owl, Bee, Fox, Otter, Stag, Swift, Badger, Moth, Wolf, Lark). Round i of a layer of N blocks is at
theta 45 + 360 i / N. Ring is along / 2 + 1. The Hollow uses the same meridian: x = (theta - 45) x 26.18 m, wrapped at
about 4712 (`TH()` in `setting.js`).

## Regions (section 3)

`cell` is the block `nearestOfRegion(id, { L: 1, i: 0, j: 3 })` returns (go there with `game.city.go({L, i, j})`).

| id | name | share low / middle / high | tags | cell | design |
|---|---|---|---|---|---|
| `arcades` | the Arcades | 20 / 38 / 10 | ordinary, washing | `cell=4:6:3` | 3.1 |
| `bonedecks` | the Bone Decks | 34 / 6 / 0 | children, school | `cell=1:6:3` | 3.2 |
| `doorsteps` | the Doorsteps | 20 / 6 / 0 | strangers, glide | `cell=1:0:3` | 3.3 |
| `crewrows` | the Crew Rows | 14 / 12 / 6 | crews, sixes | `cell=1:75:3` | 3.4 |
| `benches` | the Benches | 6 / 20 / 4 | makers, menders | `cell=1:23:7` | 3.5 |
| `hazels` | the Hazels | 6 / 18 / 16 | dim, quiet | `cell=1:12:3` | 3.6 |
| `ups` | the Ups | 0 / 0 / 64 | elders, allotted | `cell=49:0:3` | 3.7 |

The design's tilts by Ring and Hour (Doorsteps twice as thick in even Rings, Crew Rows in Wolf, Hazels in Ring One,
Heron and Badger, and so on) are not given: a region's share is by band only.

### Pinned quarters (sections 6, 8, 9)

| cell | region | quarter | why |
|---|---|---|---|
| `0:0:3` | doorsteps | the Tables | Tide Steps, the home block (named: Tally Ringway, Gin Snicket, Tide Steps Mill Hall, regular Tamsin Ardley, middle `tables`). Section 8 puts it in Chalk Stair, Ring Seven; home is Ring Two in every drum, and Ring Two's canon name is the Tables |
| `0:81:12` | doorsteps | Chalk Stair | the Chalk Stair Inn, deck 18, Ring Seven, Hare (canon) |
| `9:14:5` | arcades | Ashgrove | the Court at Ashgrove, decks 73 to 78, Ring Three, Bee |
| `2:0:8` | bonedecks | Bone Day | the Barrel, decks 31 and 32, Ring Five, Heron; Sabeen and Danko Tavy live at deck 33 nearby (`3:0:8`) |
| `34:42:12` | benches | Flute Row | the Moth Organ, decks 225 to 229, Ring Seven, Moth; Frauke Ferro, deck 228 |
| `55:16:8` | ups | Robe Hook | Emeric Laird's block, deck 361, Ring Five, Otter (section 9, step 7) |

## New lot kinds (section 5)

Most important first. Nobody has built these yet; until they are registered each falls back to the plain lot of its
kind, and the sweep lists them.

| key | what | where it appears | design |
|---|---|---|---|
| **`centre.lidhall`** | the free Mill hall: long tables along the axis, the hatch, the lid racks with an anti lip. Six forms by region (see places) | every block | 5, `lidhall` |
| **`room.hourboard`** | the turn board: NEXT TURN, SWAPS, GIVEN | every region | 5, `hourboard` |
| **`shop.hourdish`** | the block's Hour's dish (the Hour from the block's angle) | every region, twice in the Doorsteps | 5, `hourdish` |
| **`shop.gincellar`** | gin near cost; jook at the fifth glass | every region | 5, `gincellar` |
| `shop.lidsmith` | lids mended, numbered and lent | every region | 5, `lidsmith` |
| `special.guestinn` | a guest inn with the chalk stair (XL); also the home block's inn, the Tables Inn | doorsteps (3) | 5, `guestinn` |
| `special.ballhall` | the block's spinball hall (XL) | bonedecks (3), arcades, doorsteps | 5, `ballhall` |
| `special.warmfloor` | the Warm Floor nursery (L) | bonedecks (8), arcades, doorsteps | 5, `warmfloor` |
| `room.knotlarder` | fifty-five days of larder, the roll | all, most in arcades, hazels, ups | 5, `knotlarder` |
| `room.wheelroom` | valve wheels, the drill board | crewrows, benches (twice), arcades, doorsteps | 5, `wheelroom` |
| `special.remakeyard` | the remaking yard (XL) | benches (5), crewrows, arcades, doorsteps | 5, `remakeyard` |
| `special.clubroom` | the Hour's club for the Round (L) | arcades, ups, crewrows, bonedecks, doorsteps | 5, `clubroom` |

Court middles (`registerMiddle` in `src/city/court.js`):

| key | where | design |
|---|---|---|
| `pearwall` | arcades (5 in 9), ups | 5, `pearwall` |
| `spinpitch` | bonedecks (6 in 9), doorsteps | 5, `spinpitch` |
| `dimwood` | hazels (every court). `special.dimwood` is the shared L lot; the court middle of the same name is new | 5, `dimwood` |

Shared kinds the mixes also use (all built): school, baths, playhall, reading, market, workshops, stillroom, studio,
square, naming, cradle, theatre, garden, dancehall, lamprow, dimwood (special); middles fountain, bandstand, garden,
market, games, tables.

Their places records are in `PLACES`: `sorrel-lidhall` (and the forms `sorrel-lidhall-day`, `-doorsteps`, `-crew`,
`-canteen`, `-quiet`, `-tea`), `sorrel-hourboard`, `sorrel-hourdish`, `sorrel-gincellar`, `sorrel-lidsmith`,
`sorrel-guestinn`, `sorrel-ballhall`, `sorrel-warmfloor`, `sorrel-knotlarder`, `sorrel-wheelroom`,
`sorrel-remakeyard`, `sorrel-clubroom`, `sorrel-pearwall`, `sorrel-spinpitch`, `sorrel-dimwood`.
Region dish lists for the Mill hall forms: `DISHES_BONEDECKS`, `DISHES_DOORSTEPS`, `DISHES_CREWROWS`,
`DISHES_BENCHES`, `DISHES_HAZELS`, `DISHES_UPS` in `content_city.js`.

## Landmarks (section 6)

| place id | what | where | design |
|---|---|---|---|
| `sorrel-sleepers` | the Sleepers, 10,120 cab berths; half past four | line deck 138, Ring Nine, Otter | 6.1 |
| `sorrel-ashgrove` | the Court at Ashgrove, the pears and the vote | decks 73 to 78, Ring Three, Bee (`9:14:5`) | 6.2 |
| `sorrel-organ` | the Moth Organ, nine o'clock | decks 225 to 229, Ring Seven, Moth (`34:42:12`) | 6.3 |
| `sorrel-barrel` | the Barrel, the twelve Hours' spinball hall | decks 31 and 32, Ring Five, Heron (`2:0:8`) | 6.4 |
| `sorrel-lake` | the lake at lamp-dawn: Bench Island, the Elders' Bench, the Last Stair | the Hollow; Bench Island at x 3430, z 1720 (theta 176) | 6.5 |
| `sorrel-frontwall` | the Dawn Rail, the Quarter, the Third, the Sill | the front wall, Ring One | 6.6 |

Also in `PLACES`: `sorrel-robehouse` (the Hollow, x 3691, z 1232), `sorrel-chalkstair` (the Chalk Stair Inn, canon),
`sorrel-tablesinn` (the home block's inn), `sorrel-tidesteps-hall` (the home Mill hall), and at the station
`station`, `sorrel-turnsboard`, `sorrel-counter`, `sorrel-inndesk`; `hollow`.

In the Hollow, Bench Island stands: a round stone plinth 60 m across at `ISLAND` (`TH(176)` = x 3430, z 1720), 0.8 m
above the water, laid as a causeway of no length on the lake (a `pool`, the design's rounded rectangle; a lake's
islands would need an elliptical lake with a beach, and the design's pavilion stands up through the lake bed). The
jetty is a 4 m causeway from it to `JETTY` (x 3482, z 1623), 80 m past the plinth toward the Robe House. Nine benches
of the Elders' Bench stand along its back-wall side and five lamps down the jetty. `reserve` still keeps the grid's
pavilions off the island (r 70) and the Robe House (`TH(186)`, z 1232, r 90): the round pavilion, the Last Stair, the
dive stand at the jetty's end and the Robe House are the `sorrel-lake` landmark's to build. The pavilions' grid is the
design's (every 170 m from theta 0, z 85); the end walls have Sorrel's look (`walls` in `setting.js`).

## Cast (section 9)

| id | who | where |
|---|---|---|
| `sabeen-tavy` | 9, Heron under-tens, carries Sabeen Laird's name | Bone Decks, deck 33, Ring Five, Heron; the Barrel |
| `danko-tavy` | 41, brace-fitter, Heron's volunteer coach | the Bone Clinic, Ring Four; the Barrel |
| `runa-tavy` | 38, night keeper at the Sleepers | the Sleepers 23:00 to 06:00 |
| `emeric-laird` | 104, fourth from the anti end of the Elders' Bench | the Ups, deck 361, Ring Five, Otter (`55:16:8`) |
| `frauke-ferro` | 100, tunes the Moth Organ | the Benches, deck 228, Ring Seven, Moth (`34:42:12`) |
| `haeun-mlinar` | 52, innkeeper, from Lovage on a swap | the Tables Inn, Tide Steps (the design's Chalk Stair Inn: see the report) |
| `leire-ferro` | Frauke's granddaughter, the bride | the front wall's Third, day three |
| `rohan-sund` | the groom | the front wall's Third, day three |

## Discoveries (section 10)

`lid-lip`, `four-times`, `pipe-length`, `terrace-knob`, `basket-place`, `half-four-wave`, `loop-speeds`, `berths`,
`anti-lob`, `slow-dive`, `lake-tonnes`, `third-leap`, `quarter-stop`, `round-tenth`, `free-floor`, `gin-cost`,
`remade-sofa`, `wood-court`, `up-down`, `walk-three`, `last-line`, `one-in-twenty`, `wheels`, `fifty-five`.

## Customs (section 10)

The journal's terms (by `term`): Lids on; Gone up, gone down; Swapped or given, never sold; Hours to whoever stayed
late; The pears' first two; The overhead banner; The yearly note by hand; The apple crosswise; Lid on the step; The
fifth glass; Cake for the refuge desk; Stopping first; then the shared ones in Sorrel's words: Guest-right, The Mill
hall, Hollow turns, Fixed goods by age, The price of an hour, Up is in, down is out, The Nine, Spinball, The hand
rule, Knotnight. `PROFILE.customs` is `['lids']` only.

## Items (sections 8 and 9)

`lidded-cup`, `so-riceball`, `so-inn-chit`, `so-chalk`, `so-cab-list`, `so-four-words`, `so-frauke-slip`,
`so-emeric-slip`, `so-apple-slice`, `so-robe`, `so-lake-broth`, `so-hall-lid`.

## People's hours and lamps by region

| region | people | lamps | why |
|---|---|---|---|
| `hazels` | `shift: 2, shiftShare: 0.7` | 55% from 20:00 to 23:00 | "quiet, shady, early to bed" |
| `doorsteps` | `shift: -2, shiftShare: 0.4` | 70% all night | commuters on the last glides; lit all night near the platforms |
| `crewrows` | `shift: 8, shiftShare: 0.3` | 45% all night; cups and doors in the sound 00:00 to 05:00 | "nobody keeps ordinary hours for long" (the eight hours are a guess) |

## For whoever comes next: engine options on their way

The engine is gaining these; Sorrel's design wants each of them.
- **A region's `weight: (q) => number`** (with `q.hour` 1..12 and the ring) to tilt its share. The design's tilts
  (section 3): bonedecks x1.3 in Hare and Lark; doorsteps x2 in even Rings (most on the Low decks) and x1.5 in Fox;
  crewrows x2 in Wolf; benches x1.5 in Ring Seven, Moth and Lark; hazels x1.5 in Ring One, Heron and Badger. Mind the
  meridian: this drum's round 0 is the middle of Heron, so `q.hour` must be counted the same way (see Addresses).
- **`PROFILE.blockLook: (info) => look`** for the Hours' colours block by block (`info.hour`): rails, bands, banners
  and the clubroom's two banners. The twelve Hours' pairs are in `setting.js` (`HOURS`, first colour of each) and in
  Round the Clock's `content/hours.json`.
- **Region-aware NOTICES, STAIR_LINES and COURT_CARDS**: the regions' own notices are in design section 3 (eight
  each). The drum-wide lists in `content_city.js` mix them for now.
- **Islands in the Hollow's lakes**: done (see Landmarks: Bench Island is a plinth in the pool).

Not used: a weighted `centre` list (every region's centre is `lidhall`; its six forms are by region), lamp spans with
`days` (the Moth Organ's Thursday lamps-down belongs to its landmark, Knotnight to a later builder), and
`customs: ['longFlight']` (Sorrel has no Long Flight; the docs' "Length" is for a later lot or landmark).

## Calendar (section 9)

Days Wednesday, Thursday, Friday; arrival day 1 at 08:12 (`start: [1, 8.2]`). The Turns Board text for each day is in
section 8; day one's is in `setting.js` (`TURNS_BOARD`).
