# Second look at the maps changed on 2026-12-23

Four sessions changed joins, walks, ratings or lifts on about 110 maps in one day. Every trip from a lift top to a lift base was
compared between the live build of the morning and that of the evening, for green, blue, black and expert skiers: 576,828 trips on
215 maps. **None is gone.** 412 on 24 maps take more than 15 minutes longer or more than twice as long. A second reader judged
the 20 worst without seeing our verdicts (for nine of them the reader had seen notes on sources in the map file).

| map | trips flagged | over 15 min | worst, min longer | verdict |
| --- | --- | --- | --- | --- |
| `engelberg-titlis` | 208 | 165 | 47 | right: cable car Gerschnialp to Trübsee and chair Trübsee to Rindertitlis are on neither resort source |
| `peyragudes` | 59 | 40 | 23 | right: the link climbed 74 m at up to 43° |
| `stevens-pass` | 22 | 22 | 16 | right: 47°, green trips only |
| `ishiuchi-maruyama` | 22 | 0 | 5 | right: Kokutai Course is hidden; at the rebuild draw 23 ハツカ石バイパス, now a walk of 336 m |
| `les-7-laux` | 17 | 15 | 18 | right: the link climbed 46 m at 41° |
| `kranjska-gora` | 12 | 0 | 7 | right: 1169192057 is black (68 %) |
| `san-pellegrino-falcade` | 9 | 0 | 7 | right: 617939425 is red |
| `hakuba-iwatake` | 9 | 2 | 17 | right: Sunny Valley is red, marked as a guess |
| `kiroro` | 8 | 2 | 20 | right: Asari No 1 is not shown by the resort |
| `les-contamines` | 7 | 5 | 22 | open: 813176061 is red; the ground is 30 to 42° for about 60 m, or the line lies beside its track; stays red, note for the rebuild in row 603 |
| `mt-baldy` | 6 | 0 | 9 | right: "Bifurcate" is the black Sugarpine; blue skiers ride Chair 1 down |
| `silvretta-arena-ischgl-samnaun` | 5 | 2 | 35 | right: the walk climbed 53 m at 40°, no path found |
| `sahoro` | 5 | 0 | 9 | right: steep line, raised by our rule |
| `ankogel-mallnitz` | 4 | 4 | 19 | right: 37°; the red 243439610 joins there, green goes round |
| `zermatt` | 3 | 3 | 61 | **ours was wrong**: Hohtälli to White Hare is a red piste, not black (row 602, goes into ne1's copy) |
| `aspen-mountain` | 3 | 0 | 6 | right: 32 to 34°, black |
| `smugglers-notch` | 2 | 0 | 8 | right: lower Midway is blue on the map |
| `serfaus-fiss-ladis` | 2 | 0 | 4 | right: 37°; the marked run 33630099 connects |
| `snow-ridge` | 2 | 0 | 5 | right: South Park; the cut for the rebuild is in row 419 |
| `artesina` | 2 | 0 | 10 | right: rating of 1234241789 |
| `hakuba-cortina` | 1 | 1 | 22 | right: a climb on 39° |
| `palisades-tahoe` | 1 | 1 | 15 | right: 53° |
| `stoos`, `nax-mont-noble`, `kolasin-1450` | 3 | 0 | 3 | right: run 48368940 connects; ratings in row 275 and of 775733473 |

## Joins with a level over a long or gentle stretch

All 75 joins with a level on 34 live maps were measured. The app counts such a join as skied and its climbs as nothing. Nine were up to
seven and a half minutes too fast and are cut into parts (rows 593 to 601). At Bridger Bowl, Jackson Hole, Mountain High, Wildcat, Mt. Bachelor,
Revelstoke and Snowbasin the join is steep nearly all along, or at most about 15 s too fast: left. Wolf Creek, Powder Mountain and
Mount Washington Alpine are ne1's (at Mount Washington up to 19 min).

## Compared later, or not covered

- `yuzawa-kogen` (125 m join out): no session has a copy of the morning. Compared with today's live map with the join put back in by its recorded ends:
  no trip gone, at most 3 min longer (193 s). Three trips, all to the foot of the small lift "Lift", take more than twice as long (about 104 s, now 280 s): the join
  crossed ground of 39°; now they ride that lift down or walk 189 m along a mapped path, nearly level.
- `liftanlagen-oberwilhams` (103 m join) was compared later, with ne2's copy of 02:20 UTC: no trip gone, none much longer. The only change from lift to lift is
  113 s to 129 s; trips to two unnamed blue runs now warn green and blue skiers, since they go over a red run.
- `meraker-alpinsenter`, `strandafjellet-skisenter`, `sunnmrsalpane-skiarena-fjellseter`, `togari-onsen`, `yuzawa-park`: the same, but
  their lists of runs and lifts differ only by one or two unnamed runs raised one level.
- `beijing-huaibei-international`, `kashimayari-snow`, `zao-onsen`: compared with the evening's ratings in both, the morning's are missing.
- Changes made between 02:00 and 07:30 UTC were already in the morning's copy.
- Lifts no longer shown are explained in `lifts-not-listed.md`; the rest in the ratings files or the lift's own name: Nordic Valley's Crocket is
  neither on the resort's list nor on its map of September 2026; Bormio's "(progetto)" is a planned chair, not built; the chair at
  `resort-heilongjiang-c1de4b` says in its name that it is for training only.
- All of this is measured on the maps and in the directions, not on a real phone or on the mountain.
