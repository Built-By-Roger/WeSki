# What no skier can reach (aerial, 2026-12-24)

Read-only check of all 1,346 live maps (copies of 2026-12-24, about 00:00 UTC; none had changed when compared again before writing this) with main's own
directions at 7b3ff718, normal uphill, no closures. Nothing was joined, rebuilt or uploaded. No resort map was opened.

**Reached** means: from any lift station in use or car park, by runs within the limit, with at most 300 m on foot and 25 m of climb since the last
lift. Ratings used: double black runs are tested for an expert, everything up to black with a black limit, green runs a second time with a green limit.
**Gap** figures are straight lines on the terrain: distance, height (minus = the run starts lower, so one can ski there), steepest part. Nobody has
checked that the ground is open.

## Counts

| Question | Runs | Maps | Note |
| --- | --- | --- | --- |
| Shown runs in all | 68,239 | 1,346 | 26,697 of them green |
| Not reached, black limit | 1,204 (1,124 named) | 200 | 645 km; 466 have no way at all, 738 only over more than 300 m on foot or 25 m of climb |
| of these: black or easier, reached only over a double black | 221 named | 96 | 153 black, 41 blue, 27 green: a fact, not a gap |
| Green runs not reached with a green limit | 1,549 (1,001 named) | 574 | 822 km; 1,329 are reached as soon as blue is allowed |
| Shown lifts with nothing leading to the foot | 59 | – | of 13,200; 47 are already marked isolated; 24 are 300 m or longer |

### Black limit, sorted

Runs that hang together count as one place. The 221 above are left out, and so are places without a name.

| Verdict | Places | Runs | km | Already in an older note |
| --- | --- | --- | --- | --- |
| Real: a hike, a cat area, a separate hill | 136 | 503 | 275 | 79 |
| Gap in our map | 50 | 158 | 73 | 39 |
| Something hidden, closed or private cuts it off | 23 | 58 | 31 | 12 |
| Unclear | 70 | 160 | 84 | 35 |

How sure this is: the gaps and most larger places were looked at in drawings. 105 places were first set aside by a rule (the nearest reached ground lies
more than 25 m below the start, or the way is steeper than 60 %) and only the best known were looked at one by one, so a few gaps may still hide among the
"real" ones (settled later the same day, place by place: `not-reached-set-aside.md`; 17 of the 105 were gaps, 16 are unclear). "Unclear" mostly means that nothing reached lies within 400 m, or only something 150 to 400 m away.
"Already in an older note" means a file in `tools/bulk/` names the run, not always that it was judged.

### Green limit, sorted (756 places)

| | Places |
| --- | --- |
| Reached with blue, no green run or lift top within 150 m of the start: the resort's own layout | 511 |
| Reached with blue, a green run or lift top within 150 m | 127 |
| Not even with blue, nothing near | 96 |
| Not even with blue, a green run or lift top within 150 m | 22 |

The 149 near ones were sorted by script; the 36 strongest were looked at. Many of those simply start on a blue run just below the lift (Les Arcs Plan-Vert,
Vars Côte Belle, Trysil 55, Sjusjøen Skogløypa, Vemdalen Slingan): facts, not errors.

### Lifts

The 24 long ones are mostly valley lifts whose foot no run reaches: real (Courmayeur Skyway, Venosc, Acherkogelbahn, Hannig, Jakobshorn Bünda). A gap:
Nordlysheisen at Narvikfjellet (row 408). Worth a look because it is 1,019 m long and not marked isolated: Nörderjoch I at the Kaunertal glacier (44800654).

## Two causes behind many of them

1. **An older build picked the nearest point, not the level one (24 named runs).** The start of such a run hangs loose, and the live map joins it by a walk
   that climbs more than 25 m. Directions avoid that and use it only when there is no other way: the skier gets a way, but climbs 26 to 87 m. A level or
   falling start lies a little farther up, mostly on the same run. Marked **B** below. Corrected later the same day: `join_cut_off` in `tools/build_data.py`
   has preferred a start on skis since 2026-12-15, so a rebuild would already settle about 20 of the 24. New since 2026-12-24 (`tools/loose_start.py`):
   the way must start on no harder run, climb at most 25 m, be at most 18 degrees steep over 30 m and cross no lift station that the old choice does not
   cross; among those the shortest, and only without one the old choice. `tools/rejoin_starts.py` does the same on a live map without a rebuild.
2. **One green run, broken by a short piece (20 mountains within 150 m, 25 within 250 m).** The upper and the lower part have the same name and are both
   green; between them the line runs along a blue or black run, or is missing. In 10 of the 20 a harder run fills the hole, so this is partly a question of
   rating: does the shared piece keep the easier level, as in the rule for shared stretches? No level was changed. Marked **N** below.

## The 30 most useful gaps

"Behind it" is the length of run the skier gets back. Steepness is the steepest part of the straight line.

| No. | Mountain | What should join | Distance | Height | Steepest | Behind it | Remark |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | La Parva (`la-parva`) | top of lift 4 Tórtolas → Tórtolas 696787056 | 232 m | −60 m | 46 % | 7 runs, 1.6 km | the lift's own blue runs hang on a 336 m join from a black run; row 372 covers another piece |
| 2 | Crystal Mountain (`crystal-mountain`) | Northway 386368931 → Upper Northway 1373900054 | 137 m | −18 m | 41 % | 7 runs, 1.8 km | B |
| 3 | Mount Timothy (`mount-timothy`) | Gold Pan 372280236 → Ubatundae 372280254 | 111 m | +6 m | 9 % | 8 runs, 2.9 km | gentle |
| 4 | Whitewater (`whitewater`) | Ymir Ski Way 1213727503 → Goat's Corner 1213727505 | 111 m | +2 m | 8 % | 2 runs, 0.6 km | gentle |
| 5 | Crested Butte (`crested-butte-mountain`) | The High Lift 139943658 → Midway Highlift 547151030 | on the lift's line | – | – | 19 runs, 5.8 km | probably a place to get off partway, like row 404: needs the resort's word. Otherwise Sunny Glade → Big Chute, 92 m, +5 m, 23 % |
| 6 | Mammoth (`mammoth`) | top of Broadway Express → Glades 87096656 | 154 m | −24 m | 33 % | 5 runs, 1.2 km | with Rusty's, B |
| 7 | Marmot Basin (`marmot-basin`) | top of Knob Quad → Knob Traverse 1341209789 | 10 m | +5 m | 51 % | 15 runs, 2.3 km | row 407 has it |
| 8 | Marmot Basin (`marmot-basin`) | top of Paradise Quad → Tres Hombres 1341209787 | 120 m | −22 m | 46 % | 2 runs, 0.6 km | |
| 9 | Kicking Horse (`kicking-horse`) | Blaster 48836247 → Race Place 143769274 | 220 m | −18 m | 37 % | 1 run, 1.3 km | B |
| 10 | Saalbach (`saalbach`) | 1551695828 → Skiroute Leogang 105066246 | 76 m | +4 m | 9 % | 1 run, 2.0 km | B, a ski route |
| 11 | Breckenridge (`breckenridge`) | Euphoria 685758976 → 685758974, Whiskey River | 162 m | −5 m | 17 % | 5 runs, 3.8 km | |
| 12 | Breckenridge (`breckenridge`) | 1389436190 → Easy Street 128952695, 9 Lives | 77 m | −7 m | 20 % | 2 runs, 0.5 km | double black |
| 13 | Winter Park (`winter-park`) | G-Face 1455906527 → Go-Joe 1455906528 | 199 m | −24 m | 28 % | 5 runs, 1.9 km | B |
| 14 | Kirkwood (`kirkwood-mountain`) | Lost Cabin 130100777 → Cliff Chute 249136279 | 231 m | −26 m | 32 % | 7 runs, 3.0 km | |
| 15 | Sugar Bowl (`sugar-bowl`) | Gold Rush 880756449 → Railroad Run 1474521098 | 172 m | +12 m | 18 % | 5 runs, 2.9 km | climbs, a walk |
| 16 | Heavenly (`heavenly`) | Nevada Woods 1386306551 → The Burn 1386306552 | 226 m | −18 m | 28 % | 1 run, 0.6 km | B |
| 17 | Fernie (`fernie-alpine`) | Siberia Ridge 371433553 → Mars 1356288221 | 148 m | +5 m | 17 % | 1 run, 0.4 km | B |
| 18 | Palisades Tahoe (`palisades-tahoe`) | Wolverine 909851417 → Wolverine Bowl 9000000023 | 148 m | −16 m | 42 % | 1 run, 0.4 km | B |
| 19 | La Molina (`la-molina`) | top of Telecabina Cadí-Moixeró → Dues Estacions 1482300562 | 215 m | −11 m | 14 % | 1 run, 0.2 km | B, green |
| 20 | Whistler (`whistler-blackcomb`) | Upper Kadenwood Trail 1236006087 → Kadenwood 1087035020 | 213 m | −5 m | 12 % | 1 run, 0.4 km | B, blue |
| 21 | Galibier-Thabor (`galibier-thabor`) | Selles 902333914 → Selles 666534823 | 75 m | −7 m | 10 % | 3.7 km | N, green; runs along the black Mérégers; not reached with blue either |
| 22 | Grand Massif (`le-grand-massif`) | end of the short green piece 1429041528 beside the beginner lifts → Doina 198765183 | 134 m | −3 m | 6 % | 1.7 km | green |
| 23 | Alta (`alta-snowbird`) | Crooked Mile 1304917769 → Patsey Marley 564199054 and Crooked Mile 564199055 | 120 m | −9 m | 13 % | 2 runs, 2.0 km | N, green; not reached with blue either; ne2 worked on this map |
| 24 | Courmayeur (`courmayeur`) | Pra Neyron 23269385 → Diagonale Peindent 510812180 | 62 m | −12 m | 35 % | 1.2 km | green; starts on the black Diretta; not reached with blue either |
| 25 | Kasprowy Wierch (`kasprowy-wierch`) | top of the Goryczkowa chair → Nartostrada Goryczkowa 263222827 | 98 m | −25 m | 32 % | 5 runs, 2.3 km | green, today only over a black loop; steep for green, check the rating too |
| 26 | Alpe d'Huez (`alpe-d-huez-grand-domaine`) | Champ Clotury 23257268 → Chevreuils 184501636 | 72 m | −16 m | 30 % | 1.0 km | green, along the blue L'Alpette |
| 27 | Vail (`vail`) | Gitalong Road 1562631256 → Gitalong Road 17047626 | 45 m | −4 m | 14 % | 0.4 km | N, green; between two black runs, a mapped path covers it |
| 28 | Courchevel-Méribel (`courchevel-meribel`) | Chardonneret 1435609116 → Chardonneret 1435609118 | 40 m | −7 m | 23 % | 0.3 km | N, green, nothing drawn between |
| 29 | SilverStar (`silver-star-mountain`) | Main Street Skiway 101143423 → Main Street Skiway 101143394 | 100 m | −3 m | 10 % | 0.4 km | N, green, nothing drawn between |
| 30 | 4 Vallées (`4-vallees-verbier-la-tzoumaz-nendaz-veys`) | Trabanta 544535247 → 544535243, and 164815003 → 49914607 | 57 and 78 m | −6 and −19 m | 14 and 27 % | 0.7 km | N, green, along two blue runs |

Next in line, kind B: Porters Don't Miss 353079529 (313 m, −53), Fellhorn Bierenwangpiste 564225700 (142 m, −36, 40 %), Schweitzer Colburn School 328737061
(213 m, −24) and Phineas Forest 328737132 (331 m, −26), Saas-Almagell Heidbodme 482082755 (235 m, −14), Big Sky Tears 9000000004 (90 m, −11, 49 %), Mt. Hood
Meadows God's Wall 1378188211 (150 m, −40), Sugar Bowl The Palisades 1474498003 (146 m, −16), Hafjell AUDI 1346010600 (273 m, −18), Guzet Picou 1454416141
(236 m, −21), Minowa サニー 257209492 (209 m, −1), Alta Old Same Place 9000000003 (134 m, +6). Mount Hotham CSIR and Kicking Horse Double Header miss
only their first 65 m.

Next in line, kind N: Steamboat Rendezvous Way (54 m), Shiga Kogen 940252353 (58 m), Queyras Drayette (92 m), Nassfeld Bobo-Skiweg Lärchenboden (44 m),
Tandådalen Transportsträcka (138 m), Center Stara Planina Jabučko ravnište (58 m), Les Paccots Borbuintze (106 m, not with blue either), Gorny Vozdukh Запад
(100 m, not with blue either), Torgnon Chantorné-Mongnod (98 m, −30), Tignes Diebold (42 m).

## Left out on purpose

- **Real, seen:** Highland Bowl, Taos West Basin and Highline, Panorama Taynton, Alyeska headwall, Arapahoe East Wall, the Keystone, Loveland and
  Breckenridge bowls, Revelstoke, Lake Louise, Delirium Dive, Big Sky headwaters ("left as it is").
- **Hidden or closed:** the Whistler Bowl group (closed for 2027), Glacier Bowl and Ruby Bowl (only over runs that are not on the resort's map), Solitude's
  Cathedral Cirque, Black Forest and Middle Slope (permanent closure), Wolf Creek Boundary, Step and Peak Chutes (joins hidden on purpose), Powder Mountain
  (private lifts). To look at: Powder Cache at Grand Targhee 781868066 hangs on a hidden run without a name.
- **Already in the queue:** Park City Blaise's Way (404), Narvikfjellet (408), Werfenweng (410), Sölden (412), Savognin (434), Mt. Rose Cutthroat (470),
  Wolf Creek Rocky Ride (340). Mount Washington, Wolf Creek, Powder Mountain and Bridger Bowl belong to ne1.
- **Too steep to propose:** Palisades Broken Arrow (178 m, −75 m, 79 %), Fernie Lone Fir (62 m, −1 m, but 59 % on the way).

ne1's list of run ends with no way on had not arrived when this was written, so the two are not compared yet.
Nothing here was tried on a phone.

## Easy runs reached only over a double black

Facts for now, but these look odd enough for a second look at the double black in front: Whitewater Backside Ski Out 327315656 (2.5 km), Myrkdalen Landsbybakken
678235513 (green; 126 m, −5 m, 7 % from Bygardsløypo), Mount Snow Second Thoughts 143903021 (94 m, −3 m, 6 % from Jaws), La Parva Escape 696792701, Mount
Timothy Outback 372280240, Taos Honeysuckle 580637626, Hintertux Höllscharte 97871938 and Tignes Traversée du Rogoney 822312421 (both: green on each side of a
short double black piece, 50 and 41 m), Saas-Fee Waldweg 37273694.

## The 24 runs of cause 1, tried on copies of the live maps

`tools/rejoin_starts.py`, 2026-12-24. Climb: what the trip from most lifts to the start of the run costs in all, before and after.
"live": on the live site since 2026-12-24.

| Mountain | Run | Walk before | New way, on skis | Its climb, steepest | Climb of the trip | State |
| --- | --- | --- | --- | --- | --- | --- |
| `minowa` | サニー 257209492 | 136 m | 200 m from F.W | 3 m, 4° | 31 → 0 m | live |
| `crystal-mountain` | Upper Northway 1373900054 | 105 m | 113 m from Northway | 6 m, 4° | 87 → 59 m, at best 34 → 6 m | live |
| `sugar-bowl` | The Palisades 1474498003 | 89 m | 124 m from The 58 | 6 m, 5° | 31 → 6 m | live |
| `la-molina` | Dues Estacions 1482300562 | 144 m | 210 m from its upper part | 8 m, 6° | 26 → 8 m | live |
| `whistler-blackcomb` | Kadenwood 1087035020 | 200 m | 213 m from Upper Kadenwood Trail | 5 m, 6° | 61 → 5 m | live |
| `fernie-alpine` | Mars 1356288221 | 46 m | 161 m from Siberia Ridge | 7 m, 8° | 33 → 9 m | live |
| `schweitzer-mountain` | Colburn School 328737061 | 99 m | 213 m from Little Blue Ridge Run | 0 m, 10° | 47 → 3 m | live |
| `schweitzer-mountain` | Phineas Forest 328737132 | 228 m | 275 m from Springboard | 16 m, 14° | 76 → 39 m | live |
| `kicking-horse` | Race Place 143769274 | 140 m | 180 m from Blaster | 10 m, 12° | 34 → 10 m | live |
| `heavenly` | The Burn 1386306552 | 166 m | 190 m from Nevada Woods | 10 m, 13° | 35 → 10 m | live |
| `big-sky` | Tears 9000000004 | 67 m | 86 m from Rips | 4 m, 14° | 50 → 0 m | live |
| `winter-park` | Go-Joe 1455906528 | 159 m | 167 m from G-Face | 11 m, 14° | 44 → 27 m | live |
| `palisades-tahoe` | Wolverine Bowl 9000000023 | 125 m | 135 m from Wolverine | 11 m, 15° | 30 → 12 m | live |
| `mammoth` | Rusty's 9000000001 | 109 m | 190 m from Silver Tip | 7 m, 15° | 59 → 18 m, but some trips to other runs take up to 35 minutes more, over steeper ground | no |
| `hafjell` | AUDI Ski Run 1346010600 | 183 m | 231 m | 6 m, 6° | 32 → 6 m, but one more lift ride and 8 minutes | no: worse for most |
| `porters` | Don't Miss 353079529 | 214 m | 250 m from Lauries | 16 m, 12° | 76 → 23 m | live |
| `guzet-neige` | Picou 1454416141 | 90 m | 236 m from its upper part | 12 m, 17.9° | 42 → 18 m | live |
| `mt-hood-meadows` | God's Wall 1378188211 | 83 m | 216 m from Lower Outrigger | 5 m, 17.8° | 62 → 4 m | live |
| `alta-snowbird` | Old Same Place 9000000003 | 45 m | 146 m from Rothman Way | 7 m, 6° | 30 → 8 m; with a black limit no longer over 576 m of double black, so some trips take longer | live |
| `kicking-horse`, `mount-hotham` | Double Header 165807657, CSIR 778995541 | – | 193, 260 m | – | – | no: gains about 65 m of run |
| `fellhorn-kanzelwand` | Bierenwangpiste | – | none: 20° | – | – | no |
| `saalbach`, `saas-almagell-furggstalden-heidbodme` | – | – | the live map has no such walk | – | – | no |

## Compared with ne1's list (run ends with no way on to a lift, 2026-12-24)

Compared by way number: no gap is on both lists. ne1 keeps Telluride 1055162330 and 1055162331 → 1240043836, Alta 776839661 → 564199052, Nassfeld (row 488)
and SilverStar (row 441). The runs those lead to are all reached some other way, so they are not on this list. The same hidden pieces show up from both
sides only at Mount Washington (unnamed 1376658296) and at Whistler's Ruby Bowl 461517642; both are left as they are here.
