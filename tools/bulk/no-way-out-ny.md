# Runs with no way out on our map (hand-check NY, 2026-12-23)

A list only: no map, setting or code was changed, and no website or map server of a resort was opened.

**What was counted.** All 1,346 live maps (copied about 12:30 UTC). A run counts when we do not
mark it as missing from the resort's own map, directions lead into it from a lift, and from its lower end the app finds no way to the foot of any lift, for an
expert too: no run, no link, no climb back up a run, no short cut across open ground, no walk of up to 1 km off the
trails. Tubing and summer lifts do not count as a way out. The first pass over all maps was made without the terrain
file; the 56 maps it found were tested again with it. That took 8 runs at Snowbird off the list (the app takes a climb
of 16 to 28 m there).

**Result: 184 runs on 56 mountains.** By level as drawn: 23 easy, 36 medium, 59 hard, 66 expert. The app says nothing
about it on any of them.

- 47 runs on 5 mountains carry a note in our config that the end is real, a shuttle or a ski bus in most cases.
- 55 runs on 21 mountains look like gaps in our map: they end where a lift foot still lies lower within 3 km, with
  fewer than four buildings near. That is a hint from the terrain, not proof.
- The other 82 end lower than the lifts near them or among houses: most likely valley runs.

## The worst 20, by length of run

"No resort map here" means none on this machine. Resort websites wait for the owner's answer.

| # | Mountain | Runs | km | Which | Where the run really goes | Source |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Bear Valley (`bear-valley`) | 20 | 16.0 | Lunch Run, Home Run, Patty's Way, School House Ridge and others | shuttle from the village | the 2025-26 trail map, already in our config |
| 2 | Kitzbühel (KitzSki) (`kitzski`) | 11 | 15.1 | Pengelstein Süd, Golf, Giggling, Obwiesen and others | villages; ski bus | looked at on 2026-11-24, already in our config |
| 3 | Powder Mountain (`powder-mountain`) | 13 | 11.6 | Powder Country Boundary, Pumphouse, Southface, Baldy Face and others | Powder Country shuttle stop | the 2026-27 trail map, already in our config |
| 4 | Obersaxen (`obersaxen`) | 4 | 10.8 | Piz Sezner - Lumbrein, Piz Sezner - Vignogn, Waldegg - Flond, Triel - Morissen | four valley villages (runs 36, 48, 49, 50: "Heimabfahrten") | the resort's own lift and run report, named in the ratings file; the way back was not looked up |
| 5 | Wildhaus (`wildhaus`) | 2 | 8.2 | Galferroute | not known | no resort map here |
| 6 | Verbier – 4 Vallées (`4-vallees-verbier-la-tzoumaz-nendaz-veys`) | 17 | 7.7 | L'Eteygeon | bus stop above Hérémence, marked "gratuit" (free) | the 4 Vallées map, version 11.2020 (skimap.org 50674, already on disk), read once |
| 7 | Saint-Luc - Chandolin (`saint-luc-chandolin`) | 10 | 7.1 | Prilet, Bisse, Prilett, Funiculaire | Saint-Luc village, where the funicular to Tignousa starts; it is missing on our map | the resort's report; rebuild rows 217 and 450 |
| 8 | Lagazuoi - 5 Torri (`lagazuoi-5-torri`) | 1 | 6.9 | Armentarola | not known; the run is 6.9 km long and leaves the area | no resort map here, no ratings file |
| 9 | Jakobshorn (`jakobshorn`) | 2 | 5.9 | Müli, Teufi | not known (two ends in side valleys) | no resort map here |
| 10 | Keystone (`keystone`) | 9 | 5.0 | Independence Bowl, Two If By Sea, Indy Face, Patriot and others | not known; ends at 3,420 to 3,540 m, above the lifts | no resort map here; rebuild row 240 |
| 11 | Grindelwald First (`grindelwald-first`) | 1 | 5.0 | Stepfi | not known (houses at the end) | no resort map here |
| 12 | SkiWelt (`skiwelt`) | 1 | 4.1 | Tanzer Abfahrt | Brixen im Thale, at the road, away from the lifts | the resort map of summer 2026 (skimap.org 49344, already on disk): blue 1c ends at the road with no lift, read once |
| 13 | Sulden (`sulden`) | 2 | 3.9 | 11 Marlet | not known | no resort map here |
| 14 | Peyragudes (`peyragudes`) | 2 | 3.9 | Vallée Blanche, Petite Vallée | not known | no resort map here; rebuild row 243 |
| 15 | Corvatsch-Furtschellas (`corvatsch-furtschellas`) | 6 | 3.6 | Hahnensee | not known (ends towards St. Moritz) | no resort map here |
| 16 | Meiringen - Hasliberg (`meiringen-hasliberg`) | 1 | 3.3 | way 49861747 | not known (houses at the end) | no resort map here |
| 17 | Ischgl – Samnaun (Silvretta Arena) (`silvretta-arena-ischgl-samnaun`) | 1 | 3.2 | 60 Alp Trida-Samnaun Laret | ski bus from Samnaun Laret | already in our config |
| 18 | Courchevel – Méribel (`courchevel-meribel`) | 3 | 2.8 | Verdet, Jérusalem, Cherferie | the Saint-Martin side, not on this map of ours | ne1's list of true dead ends; no resort map here |
| 19 | Hochzillertal-Hochfügen (`hochzillertal-hochfugen`) | 1 | 2.8 | Skiroute 17 - Talabfahrt Aschau | Aschau village | the resort's name for it, "Talabfahrt Skiroute Aschau"; the way back was not looked up |
| 20 | Belvedere - Col Rodella - Passo Pordoi (`belvedere-col-rodella-passo-pordoi`) | 5 | 2.7 | Canazei, Mortic, Rodella 3 / Tre | Canazei village; the Pecol gondola is 435 m away | rebuild row 219 (piste map 2026-27) |

## Looked up on the maps on this machine, outside the 20

Each read once, by eye.

| Mountain | Run | Where it goes on the resort's map | Source | What to do |
| --- | --- | --- | --- | --- |
| Nassfeld (`nassfeld-mokrine`) | Tressdorfer-Alm-Übungswiese (31118543), Tressdorfer-Alm-Übungsgelände (31118547) | **A run is missing on our map.** Both meadows run on into blue 52, which goes down to the foot of the new chair 27 (6KSB Tressdorfer Alm). Ours stop at 1,497 m, about 540 m from that foot, which is at 1,410 m | the resort's ski panorama 2025-26 (nassfeld.at) | At the rebuild: draw the rest of 52 as blue, down to the Eggerboden meadow (31364585). No live copy: the panorama does not say where on the ground it runs |
| Vallter (`estacio-d-esqui-i-muntanya-vallter-2000`) | El Xalet | To Cota 2000, where the map prints chairlift 9 (Enric Planella, 654 m) back to the base, and a shuttle bus stop beside it | the resort's 2026-27 map (12 November 2026) | **Settled 2026-12-24:** the resort closed the chair for good and El Xalet is now a ski touring route only, so we hide it (row 255). Before that: The chair (206009795) is in OpenStreetMap, marked "disused" when last edited on 21 November 2026, so our build leaves it out. Ask the resort's own lift report before adding it; until then the bus is the way back |
| Gerlitzen (`gerlitzen-alpe`) | 29 Talabfahrt Bodensdorf | To Bodensdorf in the valley. The map prints "Kein Anschluss! Nicht präpariert!" (no connection, not groomed) | the resort's map 2026/27 | Right as it is; needs the notice below |
| Saalbach (`saalbach`) | 86 Eibingabfahrt | To the road at Eibing, on the ski bus line | the resort's map 2026-27 (skimap.org 43838, already on disk) | Right as it is |
| Kappl (`kappl`) | Oberhaus Hof (15) | To the road in the hamlet of Hof; the bus line is drawn in the valley below | the Kappl and See map (skimap.org 35491, already on disk; season not printed) | Right as it is |
| Kittelfjäll (`kittelfjall`) | 34 Konsumravinen | To the main road, 200 m from the food shop by the map's sign | the resort's map (kittelfjall.com, January 2025) | Right as it is |

Read by aerial and ne1 on maps on their own machines (once, no second reader):

| Mountain | Run | What the resort's map shows | Source | What to do |
| --- | --- | --- | --- | --- |
| Courchevel - Méribel (`courchevel-meribel`) | Jérusalem | Goes on to Saint-Martin-de-Belleville, a side our map of this mountain does not cover | the Méribel map (les3vallees.com, read 23 December 2026) | A real end for this map. Cherferie is printed there as a lift, not a run, and Verdet is not named: both open |
| Tignes - Val d'Isère (`tignes-val-disere`) | Leisse (236562466, 1390576817) | No run of that name is drawn; "Col de la Leisse" is only a place name | the resort's 2026-27 map (22 October 2026) | Open. A named run is hidden only on two resort sources |
| Alta (`alta-snowbird`) | Greeley Hill | A black area name with no line, beside green Home Run | Alta's map (alta.com) | Way out by Home Run is likely from where the name stands, not drawn: no entry yet |
| Kronplatz (`kronplatz-plan-de-corones-kronplatz-plan`) | 0 Lumen (1580241667), 0 (150413423, 1580241670) | **Not a dead end.** Both, and blue 2d, meet at a station partway up a gondola | the resort's 2026-27 map (kronplatz.com, 14 October 2026), read by ne1 | On our map 0 Lumen ends on the line of Kronplatz I (29188093), 61% of the way up, at [11.948389, 46.758008]. A second, blind reading (23 December 2026) agrees: the station is on the left line, Kronplatz 1 and 2, not on Kronplatz 2000, and both runs 0 end there. **Still open, so not ready to rebuild:** the resort's map draws one station, where Kronplatz 1 hands over to Kronplatz 2. Our map has that change at 1861 m, but the runs end at 1488 m. Either there is another station at 1488 m (`lift_boarding`), or our two lifts are split in the wrong place (then the lifts change, not only the boarding). The map gives no heights or lengths for lifts 100 and 101. On the drawing the station lies about 37% of the way up, which fits 1488 m better than 1861 m, but the drawing is not to scale: a hint for the wrong split, not enough to change the lifts. The resort's own heights or lengths would settle it |

Already in the rebuild queue or with another session: Keystone (row 240), Kronplatz (241), Peyragudes (243), Auron
(218), Galtür (254), Vallter's walk (255), Mount Washington (411 and 456; the entry for Billabong is
written in our config); Whistler's The Bite and Playland have
entries written on ne1's branch.

**Live copies: none.** The only missing exit a map here shows clearly is Nassfeld's, and it gives no position for it.

## The 55 that look like gaps

All three sessions have looked through the maps they hold (2026-12-23). For Keystone, Rosa Khutor, Belvedere, Whistler,
Sansicario, Whiteface, Stelvio, Breckenridge, Saint-Luc, Peyragudes, Ceillac, Bad Kleinkirchheim, Galtür and
Zinkenlifte none was found.

Keystone (9: Independence Bowl and the bowls beside it), Rosa Khutor (Crazy Khutor, Gorizont, Ober Khutor and
467819318), Belvedere (Canazei, Mortic, Rodella 3 / Tre), Tignes (Leisse and three unnamed glacier pieces), Whistler
(Sapphire Chutes, The Bite, Playland), Courchevel - Méribel (Verdet, Jérusalem, Cherferie: our map does not reach the
valley they lead to), Kronplatz (0 Lumen and 0), Sansicario (25, Canale Colò, 27 alta), Nassfeld (the two above and
the former red piste 1540957836), Whiteface (The Slides), Stelvio (Skiroute 9 and 1132981038), Breckenridge (9 Lives,
Easy Street), Mount Washington (Billabong and 1376658296), Vallter (El Xalet), Alta (Greeley Hill), Saint-Luc (Prilet),
Peyragudes (Petite Vallée), Ceillac (Chaurionde), Bad Kleinkirchheim (FIS K70), Galtür (Ballunspitze) and Zinkenlifte
(the link to the Roßfeld toll gate).

## The other 36 mountains

`pra-loup-1600` (1); `golm` (1); `rosa-khutor` (4); `queyras-ceillac` (1); `estacio-d-esqui-i-muntanya-vallter-2000` (7); `silver-star-mountain` (2); `the-remarkables` (2); `gerlitzen-alpe` (1); `savognin` (1); `auron` (1); `saalbach` (3); `kronplatz-plan-de-corones-kronplatz-plan` (3); `whistler-blackcomb` (6); `mount-washington-alpine` (2); `puy-saint-vincent` (1); `mont-ste-marie` (1); `tignes-val-disere` (4); `schonried-saanenmoser-zweisimmen-st-step` (1); `juwel-alpbachtal-wildschonau` (1); `sansicario` (3); `nassfeld-mokrine` (3); `whiteface` (2); `crystal-mountain` (2); `kittelfjall` (1); `bad-kleinkirchheim` (1); `kappl` (1); `galtur` (1); `passo-stelvio-stilfserjoch` (2); `leukerbad-torrent` (2); `stratton` (1); `alta-snowbird` (1); `aletsch-arena` (2); `breckenridge` (2); `zinkenlifte-durrnberg-hallein` (1); `mount-bohemia` (1); `marmolada` (3).

## What would help on all 56 at once

A notice in the app. Most of these ends are real, so no map repair will take them away, and a skier sent down one learns
at the bottom that no lift goes back up. Directions can work this out from the map alone: "No lift from the end of this
run." shown before the run is taken. #657 names this and leaves it out. It is a decision for the owner; nothing is built.

## Killington: the training lift (for the rebuild queue)

| Mountain | What is wrong | What to do | Source | Region | Waits for |
| --- | --- | --- | --- | --- | --- |
| Killington (`killington`) | the Alpine Training Venue Poma (751412809, 523 m) is shown and used like a public lift (18 of 3,744 test trips, all to the unnamed run 908249472 beside it) | hide the lift; look at 908249472 at the same time, which may have no other way back | the lift is not among those on the resort's 2025-26 map, nor on the 2026 one by aerial's reading. That it is closed to the public is not said anywhere we have read | Vermont, USA | the rebuild |
