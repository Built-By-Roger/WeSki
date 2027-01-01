# What a skier cannot reach: the 158 places looked at (2026-12-23)

This belongs to `reach-aerial.md` (branch `claude/hand-check-aerial`). Its search left 158 places on the script's word alone (`reach-places.txt`, part A: 135 runs, 105 lifts). They were now gone through one by one, and also five mountains of its worst twenty: Taos, Mammoth, Palisades Tahoe, Kirkwood and Heavenly.

**How:** offline, on the live maps as downloaded on 2026-12-23. The 73 places with runs were each looked at on a plan (runs, lifts, buildings, paths, 10 m height lines), the doubtful ones also with a height profile. Of the 85 places with lifts only, those with a longer or unclear lift were looked at on a plan (28 lifts); the rest are judged by length, height and distance to the runs.

**Limits:** no resort map and no OpenStreetMap was opened, so "clear" means clear on our own map and terrain. Every link and every new line still needs a look at the resort's map before the rebuild. Straight lines give the climb, not the real way. A link over steep ground (Crystal Mountain, Broken Arrow, Broadway Express) must carry the level of the runs it leads to, so that nobody is sent over it below that level. Remarks such as "perhaps no longer running" are guesses. No map was changed, and nothing was tried on a phone.

## Result

| | Clear | Fine | Cannot be told | Together |
| --- | --- | --- | --- | --- |
| Places with runs | 17 | 33 | 23 | 73 |
| Places with lifts only | 9 | 66 | 10 | 85 |
| **Together** | **26** | **99** | **33** | **158** |

- **The script's cause was right in 119 of 158 places.** For lifts it is nearly always right (81 of 85), for runs only in 38 of 73. "Starts above the lifts" is the one to distrust most when the start is in fact lower than the lift top (Cardrona, Schweitzer, Crystal Mountain Northway).
- **A new kind of fault: a path through a low point.** Where a path dips, it is drawn as two pieces that both run down to the dip, and then nothing leads out of it. Found at Gerlitzen, Monte Pora and Passo Stelvio. A script can search for it: two pieces ending at the same point, with no run starting there.
- **Nothing too easy on live turned up.** Ratings were not checked against any source; this job only looked for ways in and out. Nineteen of the easier runs have a steep 50 m (over 25 % for the lowest level, over 40 % for the next). Slope alone changes nothing. Three of them stand out for the next rating check: La Rosière Liaison 257135174 (blue, 44 %, not on the resort's list), Røldal 543781516 (blue, no name, 38 %) and Kicking Horse Home Run 316623716 (green, 35 %).

## The five mountains from the worst twenty

| Mountain | Runs | What the plan shows | Verdict | What the rebuild should do |
| --- | --- | --- | --- | --- |
| Taos | 12 lines with no way out: Psycho Path 53769941, Powderhorn 53769969, Powderhorn Bowl 1039923619, Porcupine 53770008, Bambi Glade 1039923618, Powderhorn Gully 1013176899, 807942681, Jean's Glade 1256995761, Lower Inferno 1038018188 and 1348416807, Edelweiss 53770181, Edelweiss Glade 53770183 | they end one after the other along the valley floor, falling evenly to the base: 3,049, 2,992, 2,978, 2,940 m, Lift 1 at 2,875 m. The track along the valley back to the base is missing | **clear** | draw the track from the resort's map (perhaps the lower White Feather). A straight link will not do: from Powderhorn Gully to Lower Inferno it climbs 28 m |
| Taos | West Basin Ridge and Highline Ridge | start above the lift tops | fine | - |
| Mammoth | Gravy Chute / Baby Gravy, Glades, The Wall | 154 to 181 m from the top of Broadway Express, 15 to 24 m lower, 1 m of climb | **clear** | `links` from Broadway Express (top) |
| Mammoth | Rusty's | same place (175 m), with a knoll of 15 m in the straight line | **clear** | the same link, led round the knoll |
| Mammoth | Dragon's Back, Pass and Tail, Wazoo, Head Chutes | 32 to 38 m of climb along the ridge from Cloud Nine | cannot be told | traverse from the resort's map |
| Mammoth | Daves Run, Dave's Glade | start above the lift | fine | - |
| Palisades Tahoe | Broken Arrow | 178 m from the top of the Broken Arrow lift, 75 m lower, 1 m of climb, up to 38° steep | **clear** | link from the lift top |
| Palisades Tahoe | Kathmandu (442 m), Wolverine Bowl (454 m from Summit Six), the Beaver and Estelle group, SP Bowl, Big Bend, CB Chute (way out), Idiot's Delight | long ways along ridges | cannot be told | traverses from the resort's map |
| Palisades Tahoe | Granite Chief Peak, Chimney, Main, Extra, National, Kitchen Wall, Mainline Pocket | start above the lifts | fine | - |
| Kirkwood | Sentinel, Stump Run, Lightning, KGF, Jeff's Line | Sentinel starts 382 m from the top of the Cornice Express (2 m of climb), Stump Run 170 m further (none); the others need 21 to 36 m of climb. Probably one missing traverse along the ridge | cannot be told | draw the traverse from the resort's map |
| Kirkwood | Covered Wagon | as high as the top of Sunrise, 761 m along the ridge | cannot be told | see the resort's map |
| Heavenly | the Outer Limits group | 720 to 800 m from the Dipper Express, 21 to 48 m of climb in the straight line; probably a missing traverse from the Milky Way side | cannot be told | traverse from the resort's map |
| Heavenly | The Burn | no way in seen | cannot be told | see the resort's map |
| Heavenly | Milky Way Bowl | starts above the lift | fine | - |

## The 26 clear places

| Size rank | Mountain | Runs and lifts (OpenStreetMap way; 9000000000 and up drawn by us) | Script | Script right? What the plan shows | Verdict | What the rebuild should do |
| --- | --- | --- | --- | --- | --- | --- |
| 47 | foret-blanche-vars-risoul | 1492819838 Caribou | out (ends in a village or at a car park) | **no**: the last piece is missing: ends 166 m from Chemin des Italiens (4 m lower, 7 m of climb) | **clear** | link the end to Chemin des Italiens or draw the last piece |
| 73 | crystal-mountain | lift 127126800 Chair 6<br>1169790771 Double Ought's Right<br>1169790772 Hamburger<br>1169790770 Double Ought's Left<br>9000000000 Campbell Basin | in (cannot be told); in (only over a run marked not on the resort map); top (lift without a run on our map) | **no**: Chair 6 (2,124 m): a line down the ridge reaches Double Ought's Right (344 m, no climb), Double Ought's Left (244 m, 3 m) and Campbell Basin (581 m, 6 m); only Hamburger needs more (52 m of climb in the straight line) | **clear** | `links` from Chair 6 (top) to the three; Hamburger only with the resort's map |
| 73 | crystal-mountain | 147773443 Memorial Forest<br>1170380968 Upper Arwine's | out (only over a run marked not on the resort map) | **no**: both runs end above the Rainier Express: Memorial Forest falls to Upper Arwine's, and that ends 190 m from the lift, 29 m higher, no climb. The run between (Middle Arwine's) is marked not on the resort's map | **clear** | link Upper Arwine's to the foot of Rainier Express, Memorial Forest to Upper Arwine's; look again at the mark on Middle Arwine's |
| 126 | cannon-mountain | 463133954 North Slope<br>776607935 North Slope | out (ends in a village or at a car park) | **no**: both end beside the Mittersill base, 131 m and 189 m from the Valar lift, 7 and 12 m lower | **clear** | link both ends to Valar (foot) |
| 138 | thredbo | lift 258814277 Easy Rider T-Bar | foot (beginner lift or tubing) | yes: T-bar of 253 m and 62 m of height, below all runs: its own slope is missing | **clear** | draw the slope from the resort's map |
| 146 | idre-fjall | lift 29385491 Askeliften 1<br>lift 29385493 Askeliften 2 | top (lift without a run on our map) | yes: two tows, 475 m and 71 m of height: their slope is missing | **clear** | draw the slope from the resort's map |
| 172 | klappen | lift 222617262 Örnen | top (lift without a run on our map) | yes: tow of 401 m and 103 m of height: its slope is missing | **clear** | draw the slope from the resort's map |
| 177 | gerlitzen-alpe | 1587206563 Skiweg<br>69132082 Skiweg | out (cannot be told) | **no**: the way back from Skiroute 31 to the Neugarten runs is drawn as two pieces that both run down to the same low point; it is one path (663 m in all, 25 m of climb after the low point) | **clear** | one line from 31 to Neugarten: turn 69132082 round |
| 194 | mount-rose-tahoe | 534348107 Lowball<br>534348119 Jackpot | out (cannot be told) | **no**: both end in the same hollow as El Cap; its end is 155 m and 217 m on, 12 and 28 m lower, about 1 m of climb | **clear** | link both ends to the end of El Cap |
| 195 | san-martino-di-castrozza-passo-rolle | lift 60638450 Prà Nasse<br>lift 325845143 Prà Nasse | top (beginner lift or tubing) | yes: the same small tow drawn twice (ways 60638450 and 325845143, 232 m) | **clear** | hide one |
| 223 | saint-luc-chandolin | 50538656 Bella-Tola | out (long join needed 110-250 m) | **no**: the run goes on as Prilet to St-Luc, where the funicular to Tignousa is missing on our map | **clear** | add the funicular (already noted in the join review) |
| 254 | bormio | lift 322899859 Baby 2000 | top (lift without a run on our map) | yes: tow of 351 m and 98 m of height beside the base: its slope is missing | **clear** | draw the slope from the resort's map |
| 271 | mission-ridge | 1330305274 Jackson's | in (long join needed 110-250 m) | yes: starts 121 m from the start of Central 1, at the same height (13 m of climb in the straight line) | **clear** | link the starts of Central 1 and Jackson's |
| 340 | les-karellis | 242820838 Lac<br>1080394939 Lac<br>1080729165 Lac<br>1080565113 Lac<br>1080712168 Lac | in (only over a run marked not on the resort map); out (only over a run marked not on the resort map) | yes: one path, Lac, cut by two gaps: 44 m "Route du Lac" marked not on the resort's map, and 40 m between 1080712168 and 1080565113 (2 m of fall) | **clear** | take the mark off the 44 m if the resort's map shows Lac going through; close the 40 m gap |
| 351 | jakobshorn | lift 213404322 Bünda | top (lift without a run on our map) | yes: Bünda in Davos Dorf: tow of 573 m and 158 m of height with no run at all | **clear** | draw the slope from the resort's map |
| 381 | sorenberg | lift 48923363 Luftseilbahn Sörenberg-Brienzer Rothorn | top (lift without a run on our map) | yes: the top is 346 m along the ridge from the runs of the Eisee lift (27 m lower; 18 m of climb) | **clear** | link the cable car (top) to run 1546491286 |
| 434 | savognin | lift 335305827 Kleinskilift Tigignas<br>818453116 Tigia | in (starts above the lifts: on foot); top (beginner lift or tubing) | **no**: a piece of Tigia is missing: the upper part ends 387 m before the lower one starts, 31 m higher (7 m of climb). The small lift is for beginners | **clear** | draw the missing piece of Tigia |
| 613 | monte-pora | 847819034 <br>885984537 Raccordo Pozza | out (ends in a village or at a car park) | **no**: one path (Raccordo Pozza) drawn as two pieces that both run down to the same low point (6 m of climb) | **clear** | one line: turn 847819034 round |
| 681 | val-d-allos-le-seignus | 1420828286 L'Adret | out (cannot be told) | **no**: ends 392 m before the top of the Honoré Caire lift, 34 m higher (1 m of climb) | **clear** | link the end to Honoré Caire (top), or draw the last piece |
| 727 | passo-stelvio-stilfserjoch | 244928601 Livrio - Trincerone<br>1132566669 <br>1416718194  | out (cannot be told); out (long join needed 110-250 m) | **no**: 1416718194 is the last piece to the Trincerone lift (climbs 16 m in 291 m) but is drawn the other way | **clear** | turn 1416718194 round |
| 806 | silichy | lift 963423588 Вейк-парк | top (beginner lift or tubing) | **no**: "Вейк-парк", 0 m of height: a wakeboard cable, not a ski lift | **clear** | hide it |
| 845 | saariselka-laskuttelukeskus-sport-saaris | lift 1360886113 Surface lift | top (lift without a run on our map) | yes: tow of 516 m and 96 m of height: its slope is missing | **clear** | draw the slope from the resort's map |
| 885 | arai-snow | 1531305349 ヴィレッジロード<br>1531336759 ディスカバリー | out (cannot be told); out (long join needed 110-250 m) | **no**: the last 366 m of the green village road to Sanroku 2nd Lift are missing (24 m of fall, no climb); ディスカバリー and 六本木ロード hang on it | **clear** | link the end to Sanroku 2nd Lift (foot) |
| 992 | hochwang | 614133710 Plongga<br>614133716 Plongga<br>614133718 Plongga<br>963625439 Plongga<br>1348774975 Plongga | out (cannot be told); out (ends in a village or at a car park) | **no**: valley run in five pieces; its end is 240 m from the Fatschel lift, 17 m lower (21 m of climb): on foot | **clear** | link the end to Fatschel-Triemel (foot) |
| 1016 | las-araucarias-formerly-llaima | 366140817 Alemán | out (cannot be told) | **no**: ends 278 m from the chair at the base, 10 m lower (13 m of climb) | **clear** | link the end to the chair's foot |
| 1019 | malyovitsa | 1537679150 Rajdavitsa Ski Way | out (ends in a village or at a car park) | **no**: ends 190 m from Mecha Polyana 1, 8 m higher (1 m of climb) | **clear** | link the end to Mecha Polyana 1 (foot) |

## The 33 that cannot be told

| Size rank | Mountain | Runs and lifts (OpenStreetMap way; 9000000000 and up drawn by us) | Script | Script right? What the plan shows | Verdict | What the rebuild should do |
| --- | --- | --- | --- | --- | --- | --- |
| 44 | snow-space-salzburg | 547259409 Skiweg Buchau | out (cannot be told) | yes: ends in the open by a hut, 77 m lower than the lifts | cannot be told | see on the resort's map where it goes |
| 45 | keystone | 1208688709 Two If By Sea<br>1208688710 Indy Face | in (starts above the lifts: on foot) | yes: the way in is on foot or by snowcat; but all lines of Independence Bowl also end in the valley (about 3,480 m) with no way back, and Bergman Express is behind a ridge of 3,600 m | cannot be told | draw the way back from the bowl from the resort's map |
| 54 | wolf-creek | 1563872111 4x4 | out (long join needed 110-250 m) | **no**: ends at the edge of the car park, 338 m from the Raven Lift, 10 m higher | cannot be told | nothing until the resort's map says otherwise |
| 70 | snowbasin | 1125536339 Squirrel | out (cannot be told) | yes: ends beyond the car park, 30 m lower than the lifts | cannot be told | see on the resort's map where it goes |
| 73 | crystal-mountain | 386367219 Silver Basin<br>1170420247 Boxcar<br>9000000001 A-Basin | in (cannot be told); in (cannot be told); out (cannot be told); in (starts above the lifts: on foot) | yes: far side of the bowls: Silver Basin and Boxcar are on foot (true). A-Basin has no way out: 370 m and 18 m of climb to Chair 6 | cannot be told | see the way out of A-Basin on the resort's map |
| 73 | crystal-mountain | 1170413271 Glory Days<br>1170413272 Penny Dawgs<br>1170413269 Brand X<br>1170413270 Pucker's Gulch<br>1170413273 Lower Brand-X Cliff | in (starts above the lifts: on foot) | **no**: the starts are 140 to 190 m lower than the top of the Northway lift, not above it: a missing traverse, but the straight line crosses a valley (34 to 37 m of climb) | cannot be told | draw the traverse from the resort's map |
| 105 | la-rosiere | 257135174 Liaison<br>918626862 Fourdaz | in (starts above the lifts: on foot) | yes: both start 20 to 38 m above Bellecombe 2 (on foot, true); the lower half of Liaison ends in the open at 2,229 m; not on the resort's list | cannot be told | see on the resort's map whether the lower half exists |
| 113 | mount-washington-alpine | 66362527 Silhouette | in (cannot be told) | yes: starts at a road by the village | cannot be told | see on the resort's map |
| 132 | schweitzer-mountain | 328737132 Phineas Forest | in (starts above the lifts: on foot); out (long join needed 110-250 m) | **no**: the start is lower than the lifts, not above: 358 m from the top of Springboard, 30 m lower (6 m of climb). The way out is not seen: 830 m to the Stella lift | cannot be told | way in and out from the resort's map |
| 139 | zao-onsen | lift 309920442 パラダイス第３ペア | top (lift without a run on our map) | yes: chair of 453 m and 94 m of height with no run beside it; perhaps no longer running | cannot be told | resort's map: draw the run or hide the lift |
| 149 | kirkwood-mountain | 470460942 KGF<br>470460941 Jeff's Line | in (cannot be told) | yes: lies beyond Stump Run and Lightning; probably a traverse from the Cornice Express side (21 to 36 m of climb in the straight line) | cannot be told | draw the traverse from the resort's map |
| 149 | kirkwood-mountain | 249127131 Covered Wagon | in (starts above the lifts: on foot) | **no**: as high as the top of Sunrise, 761 m along the ridge; 150 m from Devil's Draw, 35 m higher | cannot be told | see the way in on the resort's map |
| 191 | la-parva | 793489679 El Don | out (cannot be told) | yes: ends in the middle of the slope; from there it falls all the way (263 m to the end of Agua Viva, 952 m to the Fabres lift) | cannot be told | last piece from the resort's map |
| 204 | bridger-bowl | 809976810 Timmy's Road | out (cannot be told) | yes: ends at a road, 320 m from the Sunnyside lift, 26 m higher (7 m of climb) | cannot be told | last piece from the resort's map |
| 211 | cardrona-alpine | 1394843632 Shady Lady | in (starts above the lifts: on foot) | **no**: the start is 186 m lower than the lift, not above it; 311 m from Snow Farmer with 32 m of climb | cannot be told | see the way in on the resort's map |
| 211 | cardrona-alpine | 1394843633 WTC | in (starts above the lifts: on foot) | **no**: the start is lower than the lift; from the start of Shady Lady it falls 50 m in 437 m (1 m of climb), so it hangs on that run | cannot be told | together with Shady Lady |
| 236 | brighton | 618578232 Solbright | in (long join needed 110-250 m) | **no**: runs away from the lifts into the next valley, probably to the neighbour resort (Solitude), which is another map | cannot be told | see on the resort's map; perhaps a remark on the run |
| 286 | kimberley-alpine | lift 101303238 Owl T-Bar | top (beginner lift or tubing) | **no**: T-bar of 265 m and 57 m of height, more than a beginner tow: slope missing, or no longer running | cannot be told | resort's map: draw the slope or hide the lift |
| 331 | guzet-neige | 187642050 Liaison Prat<br>337013414 Liaison Prat<br>1454415881 Cristaux | in (starts above the lifts: on foot) | **no**: Liaison Prat and Cristaux start together on a hilltop, 72 m above the Muscadet lift and 408 m away: probably a lift is missing | cannot be told | see on the resort's map whether a lift leads up there |
| 391 | ishiuchi-maruyama | lift 592152120 Lift | top (lift without a run on our map) | yes: chair of 277 m and 122 m of height with no run beside it | cannot be told | resort's map: draw the run or hide the lift |
| 476 | vercorin | 764294961 Bisse | out (ends in a village or at a car park) | **no**: a side branch that ends about 100 m above the first houses | cannot be told | see on the resort's map where it goes |
| 497 | sapporo-teine | lift 506729440 Lift | top (lift without a run on our map) | yes: chair of 497 m and 92 m of height with no run beside it; perhaps no longer running | cannot be told | resort's map: draw the run or hide the lift |
| 575 | cima-piazzi-san-colombano | 116652361  | out (long join needed 110-250 m) | **no**: ends in the middle of the slope, 81 m above the lifts at Le Motte | cannot be told | last piece from the resort's map |
| 724 | milzkalns | lift 842170434 Surface lift | top (beginner lift or tubing) | **no**: 181 m with 0 m of height, perhaps also a water cable | cannot be told | see whether it is a ski lift |
| 793 | mount-lyford-alpine | lift 409218692 Terako Extension | foot (lift without a run on our map) | yes: tow of 651 m on the far side: its run back to the foot (1,436 m) is missing, or it is a plan | cannot be told | resort's map: draw the run or hide the lift |
| 872 | mount-cheeseman | 491843967 Gunbarrel | out (ends in a village or at a car park) | **no**: ends 38 m lower than the base | cannot be told | see on the resort's map where it goes |
| 957 | snow-park-oze-tokura | lift 503228257 第4ペアリフト | top (lift without a run on our map) | yes: chair of 293 m and 39 m of height with no run beside it | cannot be told | resort's map: draw the run or hide the lift |
| 963 | winsport-canada-olympic-park | 1487780542 World Cup Mogul Pitch | out (long join needed 110-250 m) | **no**: ends in a hollow, 16 m of climb from the lifts; not on the resort's list, perhaps an old competition slope | cannot be told | see whether it still exists |
| 1031 | sonnenbuhl | lift 327400058 Tellerlift Genkingen | foot (beginner lift or tubing) | **no**: tow of 242 m on the back of the hill: slope missing, or no longer running | cannot be told | resort's map: draw the slope or hide the lift |
| 1089 | skiareal-novako | lift 136491244 Surface lift | top (beginner lift or tubing) | yes: tow of 292 m and 57 m of height in the next village, more than 400 m from the runs | cannot be told | resort's map: own slope or not part of the resort |
| 1096 | bellwald | 1148581579  | out (long join needed 110-250 m) | **no**: ends in the middle of the slope near a path; not on the resort's list | cannot be told | see whether it exists |
| 1140 | resort-hebei-b2201b | lift 1469185665 Lift | top (lift without a run on our map) | yes: chair of 378 m between houses, perhaps a hotel lift | cannot be told | resort's map |
| 1151 | centrum-drozdovo | 1028682528  | out (ends in a village or at a car park) | **no**: ends at a road north of the lifts, 25 m higher than their foot | cannot be told | see on the resort's map where it goes |

## The 99 that are fine

| Size rank | Mountain | Runs and lifts (OpenStreetMap way; 9000000000 and up drawn by us) | Script | Script right? What the plan shows | Verdict | What the rebuild should do |
| --- | --- | --- | --- | --- | --- | --- |
| 41 | killington | 204609682 Highridge<br>204609685 Edgemont/Whiffletree<br>204609689 Trail Creek | out (ends in a village or at a car park); out (long join needed 110-250 m) | yes: three access trails to the holiday flats east of the Snowshed lifts | fine | - |
| 43 | aletsch-arena | lift 7847306 Mörel-Greich-Riederalp | top (lift without a run on our map) | yes: cable car from the valley to the village | fine | - |
| 45 | keystone | lift 258685915 Tubing Hill | foot (beginner lift or tubing) | yes: beginner or tubing lift (length / height 123 m / 30 m) without a slope of its own on our map | fine | - |
| 48 | sun-peaks | 1301524804 Skunk | in (starts above the lifts: on foot) | yes: a hill beside Gil's Hike, on foot | fine | - |
| 53 | banff-sunshine-village | 739168527 Eagle Creek | in (only over a run marked not on the resort map) | yes: only the first 204 m, above the first side run; it hangs on Saddledome (marked) | fine | - |
| 57 | trysil | lift 147192693 Rullebånd | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 224 m / 35 m) without a slope of its own on our map | fine | - |
| 67 | aspen-snowmass | 556749594 Split Tree<br>556749595 Long Shot<br>556749592 Rio<br>556749593 A-Line | in (starts above the lifts: on foot) | yes: walk along the ridge from the Elk Camp lift (412 m, 13 m higher at the end) | fine | - |
| 72 | solden | lift 777561186 Surface lift | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 67 m / 0 m) without a slope of its own on our map | fine | - |
| 81 | panorama-mountain | 777349962 Outback Ridge<br>777349967 Stinger | in (starts above the lifts: on foot) | yes: Taynton Bowl: walk up the ridge from the Summit Quad (85 m higher) | fine | - |
| 88 | sugar-bowl | lift 1570571115 Magic carpet | top+foot (beginner lift or tubing) | yes: beginner or tubing lift (length / height 117 m / 18 m) without a slope of its own on our map | fine | - |
| 88 | sugar-bowl | 880756450 Century Club<br>880756454 Sherpa Creek | in (long join needed 110-250 m) | **no**: 640 m along the ridge from the Summit Chair, 19 m higher: on foot | fine | - |
| 91 | northstar-at-tahoe | 1593917995 The Glades | out (ends in a village or at a car park) | yes: ends at the houses | fine | - |
| 94 | bukowina | lift 1177219641 Surface lift<br>lift 1177219642 Surface lift | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 168 m / 2 m, 204 m / 2 m) without a slope of its own on our map | fine | - |
| 96 | rosa-khutor | lift 451858277 Tirol | top (lift without a run on our map) | yes: gondola between two parts of the resort village, more than 2 km from the runs | fine | - |
| 104 | bogus-basin-mountain-recreation | lift 1239002101 Tubing Hill | top+foot (beginner lift or tubing) | yes: beginner or tubing lift (length / height 178 m / 25 m) without a slope of its own on our map | fine | - |
| 112 | three-summits | lift 257784074 Magic carpet | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 137 m / 17 m) without a slope of its own on our map | fine | - |
| 123 | aspen-highlands | 1451373493 Canopy Cruiser | in (starts above the lifts: on foot) | yes: only the first 195 m, above the traverse: on foot | fine | - |
| 128 | adelboden-lenk | lift 397784101 Kleinskilift Schärmtanne | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 119 m / 20 m) without a slope of its own on our map | fine | - |
| 128 | adelboden-lenk | lift 472647099 Kleinskilift Norro | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 147 m / 24 m) without a slope of its own on our map | fine | - |
| 135 | praz-de-lys-sommand | lift 943581693 Piou Piou | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 36 m / 0 m) without a slope of its own on our map | fine | - |
| 135 | praz-de-lys-sommand | 762927908 Les Terrasse | in (long join needed 110-250 m) | **no**: comes down from a hotel by the road to the Hôtel lift; no lift leads up there | fine | - |
| 141 | orcieres-merlette | lift 1034006879 ESF<br>lift 1034006880 Clot<br>lift 1307265470 jardin des neiges | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 20 m / 2 m, 55 m / 4 m, 80 m / 9 m) without a slope of its own on our map | fine | - |
| 146 | idre-fjall | lift 1594060115 Nordtransporten | top (lift without a run on our map) | yes: transport lift on the flat (4 m of height) | fine | - |
| 148 | alyeska | 929871231 Saddle | in (starts above the lifts: on foot) | yes: climb of 177 m from the High Traverse: on foot | fine | - |
| 148 | alyeska | 932527059 Barnyard<br>932527060 Voluptuous Rolls<br>932527061 Blue Lagoon<br>932527062 Chump Change<br>932527063 Rueben's Shoulder<br>932527064 Money 2<br>932527065 Money 1<br>932527066 Zug's Slide | in (starts above the lifts: on foot) | yes: the headwall above the Glacier Bowl Express (57 m higher and more): on foot. Barnyard itself starts beside Voluptuous Rolls, 9 m higher | fine | - |
| 151 | obertauern | 1584487425 Kehrkopf | out (ends in a village or at a car park) | yes: ends at a house | fine | - |
| 152 | saas-fee | lift 155478239 Hannig | top (lift without a run on our map) | yes: gondola to a hill for walking and sledging | fine | - |
| 152 | saas-fee | lift 529712575 Surface lift | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 179 m / 74 m) without a slope of its own on our map | fine | - |
| 153 | falls-creek | lift 258833914 The Tube<br>25463532 Ory's | out (ends in a village or at a car park); top (beginner lift or tubing) | yes: The Tube: tubing. Ory's ends at the houses of the village | fine | - |
| 156 | la-thuile | 918626854 Tre alta ( World Cup start) | in (starts above the lifts: on foot) | yes: race start on a knoll, 25 m of climb from the Chalets Express | fine | - |
| 158 | loon | 461623138  | out (ends in a village or at a car park) | yes: ends at the houses | fine | - |
| 160 | chamrousse-isere-13e89a | lift 1256730818 Surface lift | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 141 m / 7 m) without a slope of its own on our map | fine | - |
| 163 | whitewater | 479973444 Trash Traverse<br>881670810 Faceplant<br>881670811 Trash Glades | in (starts above the lifts: on foot) | yes: the traverse is walked outwards from Motherlode: 30 m up in 295 m, just over the search's limit of 25 | fine | if wanted: Trash Traverse as a line for both directions |
| 167 | rukatunturi-ruka | lift 448857070 Surface lift<br>lift 448857071 Surface lift | top (beginner lift or tubing) | yes: beside the ski jumps | fine | - |
| 174 | loveland-basin | 624146733 Porcupine Saddle<br>624146734 Wild Child | in (cannot be told); in (long join needed 110-250 m) | **no**: the ridge of the Continental Divide, 120 to 165 m above the Ptarmigan lift: on foot | fine | - |
| 174 | loveland-basin | 624124524 Tickler<br>624124525 Field of Dreams<br>624124526 Marmot<br>1047195420 Tickler | in (starts above the lifts: on foot) | yes: the ridge 220 m above Lift 8: on foot or by snowcat | fine | - |
| 176 | courmayeur | lift 322782738 Skyway Monte Bianco | top (lift without a run on our map) | yes: cable car to the high mountain, off-piste only | fine | - |
| 187 | belvedere-col-rodella-passo-pordoi | lift 4702284 Sass Pordoi | top (lift without a run on our map) | yes: cable car to the high mountain, off-piste only | fine | - |
| 193 | groarltal-dorfgastein | 1185556357 Ortsabfahrt | out (ends in a village or at a car park) | yes: ends in the village | fine | - |
| 195 | san-martino-di-castrozza-passo-rolle | lift 39275727 Funivia Rosetta | top (lift without a run on our map) | yes: cable car to the high plateau | fine | - |
| 211 | cardrona-alpine | 1394843631 Mr. Anderson | in (starts above the lifts: on foot) | yes: 44 m above the Soho Express: on foot | fine | - |
| 214 | hakuba-happo-one | lift 820099808 Jumping Stadium Chair | top (lift without a run on our map) | yes: chair of the ski jumps | fine | - |
| 216 | hintertuxer-gletscher | 394469912 1 Schwarze Pfanne | out (ends in a village or at a car park) | yes: ends in the village | fine | - |
| 226 | camelback-mountain | lift 256638605 Tubing II<br>lift 256638606 Tubing I | top (beginner lift or tubing); top+foot (beginner lift or tubing) | yes: beginner or tubing lift (length / height 152 m / 20 m, 151 m / 25 m) without a slope of its own on our map | fine | - |
| 231 | seven-springs-mountain | lift 784106978 Magic carpet<br>lift 1565570999 Magic carpet | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 147 m / 25 m, 147 m / 26 m) without a slope of its own on our map | fine | - |
| 237 | cypress-mountain | lift 866809044 Magic Carpet | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 53 m / 0 m) without a slope of its own on our map | fine | - |
| 255 | greek-peak-mountain | lift 1018296169 Magic carpet | top+foot (beginner lift or tubing) | yes: beginner or tubing lift (length / height 134 m / 25 m) without a slope of its own on our map | fine | - |
| 274 | cranmore-mountain | lift 1017192436 Magic carpet | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 112 m / 17 m) without a slope of its own on our map | fine | - |
| 309 | kicking-horse | 316623711 Crazy Legs | in (starts above the lifts: on foot) | yes: 47 m above the Golden Eagle: on foot | fine | - |
| 309 | kicking-horse | 316623716 Home Run | out (ends in a village or at a car park) | yes: ends at the houses | fine | - |
| 339 | janske-lazne-cerna-hora | lift 382701062 Lučiny<br>lift 1280339937 Kolínská bouda | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 157 m / 29 m, 67 m / 14 m) without a slope of its own on our map | fine | - |
| 341 | metabief-mont-d-or | 400871219 Bois du Roi | out (ends in a village or at a car park) | yes: ends at the village | fine | - |
| 343 | scuol-motta-naluns | lift 52829691 Tapet magic Sent | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 66 m / 12 m) without a slope of its own on our map | fine | - |
| 349 | center-lavarone | lift 278118273 Cisk | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 64 m / 11 m) without a slope of its own on our map | fine | - |
| 350 | grindelwald-first | lift 25076711 Pfingsteggbahn<br>lift 452379608 Surface lift | top (lift without a run on our map); top+foot (beginner lift or tubing) | yes: cable car for walking; no runs | fine | - |
| 358 | bergbahnen-disentis | 1157697594 Cungieri | out (ends in a village or at a car park) | yes: ends in the village | fine | - |
| 408 | kissing-bridge | lift 256594535 Rope Tow 1 | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 103 m / 9 m) without a slope of its own on our map | fine | - |
| 417 | canaan-valley-west-virginia-231b2f | lift 1149328146 Magic carpet<br>lift 1149328147 Magic carpet | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 231 m / 28 m, 237 m / 25 m) without a slope of its own on our map | fine | - |
| 433 | sahdag-xizk-kompleksi-shahdag-mountain | lift 1300113450 20 | top (lift without a run on our map) | yes: 11 m of height, loop track beside it: probably the coaster or a transport chair | fine | - |
| 437 | piani-di-bobbio-valtorta-skiarea | lift 127008973 Valtorta | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 90 m / 10 m) without a slope of its own on our map | fine | - |
| 465 | sasquatch-mountain | lift 1240954638 Littlefoot Carpet Lift | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 85 m / 14 m) without a slope of its own on our map | fine | - |
| 468 | steinplatte-winklmoosalm | lift 51445007 Magic carpet | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 98 m / 7 m) without a slope of its own on our map | fine | - |
| 475 | skiareal-benecko | lift 397679666 Barka<br>lift 560824364 Jerie snowtubing | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 138 m / 27 m, 64 m / 11 m) without a slope of its own on our map | fine | - |
| 476 | vercorin | lift 48517321 Téléphérique Chalais - Vercorin | top (lift without a run on our map) | yes: cable car from the valley to the village | fine | - |
| 485 | pamporovo | lift 550363800 Surface lift | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 138 m / 31 m) without a slope of its own on our map | fine | - |
| 492 | june-mountain | 330816180 Carson<br>330857233 Lower Carson<br>1056786421 Carson | in (starts above the lifts: on foot) | yes: climb of 78 m from the top of J1; the short piece 1056786421 is the way up, drawn downwards | fine | - |
| 527 | massanutten | lift 1230203954 Lift 1 | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 148 m / 29 m) without a slope of its own on our map | fine | - |
| 532 | black-mountain-of-maine | 1443374092 <br>1443374093 <br>1443374094 <br>9000000005 Duck Trap<br>9000000006 Wilson Stream<br>9000000007 St George<br>9000000008 Mousam | in (starts above the lifts: on foot) | yes: all hang on Moxie, a climb of 54 m from the Summit Lift: on foot | fine | - |
| 541 | morin-heights | 903187921 Accès<br>1448133556 Accès<br>1448133557 Accès | out (cannot be told) | **no**: three access trails to the lower road and car park | fine | - |
| 547 | trillevallen | lift 1044772373 Surface lift | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 100 m / 16 m) without a slope of its own on our map | fine | - |
| 552 | horseshoe-valley | lift 1132614105 Magic carpet | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 109 m / 21 m) without a slope of its own on our map | fine | - |
| 559 | whitetail | lift 1222392101 Magic carpet | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 140 m / 24 m) without a slope of its own on our map | fine | - |
| 580 | kappl | 1134830432  | in (starts above the lifts: on foot) | **no**: comes from the houses above the valley station; no lift leads up there | fine | - |
| 588 | alpe-cermis | lift 317776329 Cavalese - Fondovalle | top (lift without a run on our map) | yes: gondola from the valley up to the town | fine | - |
| 603 | canyon-red-deer | lift 1547290956 Tubing Carpet | foot (beginner lift or tubing) | yes: beginner or tubing lift (length / height 106 m / 16 m) without a slope of its own on our map | fine | - |
| 615 | wildhaus | lift 1557959979 Magic carpet<br>lift 1557959980 Magic carpet | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 17 m / 7 m, 72 m / 27 m) without a slope of its own on our map | fine | - |
| 650 | bear-creek-mountain-slopes | lift 140402470 Snowtubing Lift | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 204 m / 39 m) without a slope of its own on our map | fine | - |
| 651 | chicopee | lift 671587758 Magic carpet<br>lift 671587760 Magic carpet | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 44 m / 6 m, 76 m / 14 m) without a slope of its own on our map | fine | - |
| 659 | leysin | lift 437273698 Magic carpet | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 120 m / 12 m) without a slope of its own on our map | fine | - |
| 669 | arolla | 1024172876 Chemin des Marmottes | out (ends in a village or at a car park) | yes: ends above the houses of the village | fine | - |
| 697 | soda-springs | lift 472036588 Surface lift | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 93 m / 19 m) without a slope of its own on our map | fine | - |
| 707 | nordic-mountain | lift 256897937 Tubing Lift | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 213 m / 30 m) without a slope of its own on our map | fine | - |
| 711 | bike-spicak | lift 261441451 Sirotek II<br>lift 261441461 Sirotek I | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 137 m / 20 m, 162 m / 25 m) without a slope of its own on our map | fine | - |
| 744 | brunni-holzegg-rotenflue | lift 1037918687 Magic carpet | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 41 m / 3 m) without a slope of its own on our map | fine | - |
| 748 | haldenkopfle | lift 50829341 Rotlachelift | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 60 m / 6 m) without a slope of its own on our map | fine | - |
| 748 | haldenkopfle | lift 888437463 Kinderlift I | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 196 m / 38 m) without a slope of its own on our map | fine | - |
| 824 | snow-creek | lift 256856827 Twister | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 138 m / 20 m) without a slope of its own on our map | fine | - |
| 842 | queyras-arvieux | lift 477331019 Magic carpet | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 68 m / 14 m) without a slope of its own on our map | fine | - |
| 849 | skiareal-horni-domky-lysa-hora | lift 1280008263 Surface lift | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 159 m / 52 m) without a slope of its own on our map | fine | - |
| 872 | mount-cheeseman | 130730875 Cockayne | in (starts above the lifts: on foot) | **no**: walk along the ridge from the Ridge T-Bar (357 m, 18 m of climb) | fine | - |
| 921 | le-revard | lift 759464827 Observatoire | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 162 m / 31 m) without a slope of its own on our map | fine | - |
| 943 | certov-javorniky | lift 255022279 Surface lift | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 169 m / 41 m) without a slope of its own on our map | fine | - |
| 946 | mount-gull | lift 256877705 Surface lift<br>lift 1318140688 Magic carpet | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 222 m / 31 m, 207 m / 29 m) without a slope of its own on our map | fine | - |
| 988 | gerlosstein-hainzenberg | lift 956559545 Magic carpet | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 91 m / 12 m) without a slope of its own on our map | fine | - |
| 1015 | jeizinen | lift 61313084 Luftseilbahn Gampel-Jeizinen<br>916938620 Talabfahrt Jeizinen<br>916938621 Talabfahrt Jeizinen<br>1037908294 Talabfahrt Jeizinen | out (cannot be told); out (ends in a village or at a car park); out (long join needed 110-250 m); top (lift without a run on our map) | yes: the cable car is the way up to the village, and the valley run ends at the village (a hill of about 40 m lies between its end and the lift) | fine | - |
| 1020 | mont-du-lac | lift 1364134675 Magic carpet | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 92 m / 16 m) without a slope of its own on our map | fine | - |
| 1064 | severni-svahy | lift 1049126530 SKI-BAG | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 169 m / 34 m) without a slope of its own on our map | fine | - |
| 1084 | rldal-skisenter | 543781516  | out (ends in a village or at a car park) | yes: ends at the holiday houses | fine | - |
| 1109 | adelboden-tschentenalp | lift 472647099 Kleinskilift Norro | top (beginner lift or tubing) | yes: beginner or tubing lift (length / height 147 m / 24 m) without a slope of its own on our map | fine | - |
