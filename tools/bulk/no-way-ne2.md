# Runs whose top no route reaches (hand-check ne2, 2026-12-23)

All 1,346 maps, live files of 2026-12-23 (Jay Peak from the repository). Every shown run with a level: can the app's own router bring an expert (all levels allowed, uphill setting "normal", nothing closed) from the top of any shown lift to the highest point of the run? Checked by a walk over the network and again with the router itself; both agree. Each OpenStreetMap piece is its own row. Nothing was changed. Biggest ski areas first; "km" is the length of all shown runs.

| Group | Size |
| --- | --- |
| 1. No route at all | 72 runs on 33 mountains, 54.5 km |
| 2. A route only when "Runs not on the resort map" is switched on (it is off by default) | 54 runs on 11 mountains, 19.2 km |
| 3. A route, but only with an uphill stretch or across open ground | 75 runs on 29 mountains, 40.6 km |
| 4. Drawn, but not in the network at all | 4 runs |

On the resort's own list: 6 in group 1, 43 in group 2, 44 in group 3.

## What stands out

- **The reach test lets hidden runs and lifts count.** The check "every run confirmed against the resort's own list can be reached" in `tests/resort-maps.js` walks over every piece of the network, also hidden runs, hidden lifts and runs not on the resort's map. The router drops the hidden ones, and the others by default. So the test is green for runs the app cannot reach: Snowbasin's Middle Bowl Cirque, Mission Ridge's Jackson's and Val d'Allos's Champons have no route at all, and no note says so.
- **Big Sky has the most:** 26 pieces around Lone Peak and the Headwaters, all but one on the resort's list, are reached only over runs that are not on its map.
- **Camelback:** the two old summit chairs are hidden, rightly, but no level way leads from the tops of today's summit lifts to the older starts. Nine starts need a climb of at least 17 m, and with the uphill setting "low" there is no route to them.
- **Powder Mountain:** 14 runs around the hidden member lifts are reached only with a climb of 28 m from Sunrise.
- Most of group 1 is hike-to ground or a neighbour's side at the edge of the map, and noted as such.

## Causes found so far (Snowbasin, Mission Ridge and Le Seignus: resort's map, two readers)

One unlisted run is the only bridge for most of group 2:

| Mountain | Bridge: shown as "not on the resort's map" | Pieces behind it |
| --- | --- | --- |
| big-sky | Headwaters Hiking Area 1366303377 | all 26 |
| breckenridge | Crazy Ivan 1 1384340177 | all 4 |
| winter-park | G-Face 1455906527 | all 4 |
| bluewood | Vinter's Ridge 1282022970 | both |
| mount-rose-tahoe | Divine Line 1270903286 | 1 |
| banff-sunshine-village | Saddledome 739168526 | 1 of 3; the others need more than one |
| crystal-mountain | Brain Damage 1357539823; Hourglass 1170420243 or Rabbit Ears 1170356103 | 3; 2 |
| whistler-blackcomb | Alley Bear 1174287416; any of four chutes by Glacier Bowl | 1; 1 of 3 |

These bridges are double black. What a skier really uses there is probably a walk along the ridge. If the resort's map shows it, a real way (`path_joins`) is the repair, not the setting.

- **camelback-mountain (corrected copy 4fc35ab62df0 on the preview):** the resort's list names the runs, and its only lifts to the summit are Black Bear 6, Bailey and Stevenson Express. Our joins were built to the two hidden chairs only. One walking link, 191 m, all downhill (623 to 607 m, steepest 19 %), from the top of Black Bear 6 to the top of the hidden Cleopatra chair opens all of them. One reader for the ground; the trail map itself was read on 2026-12-22 for the ratings and is not on disk any more.
- **snowbasin, Middle Bowl Cirque (left as it is):** the resort's 2025-26 map shows it as a double black area behind the Area Access Gates on the ridge, with no way drawn. Only the first 103 m are out of reach; the rest is joined.
- **mission-ridge, Jackson's (left as it is):** the resort's map has the name with a double black sign between Central 1 and Central 3, no line and no way to it. Our first piece (195 m) starts at 1,747 m, 121 m from Bomber Bowl at the same height, climbs about 30 m over a hump and ends at Central 3; from there down the run is reached. For the next rebuild: check that first piece.
- **val-d-allos-le-seignus, Champons 243795851 (left as it is):** the resort's plan of 2026-11-26 draws Champons as one blue run. This 105 m piece is a stub towards a run hidden by hand; the run itself (206875103) is reached. For the next rebuild: cut the stub.
- **big-sky (left as it is):** the resort's own page "Hiking the Headwaters & A-Zs" (2021-02-02) proves a boot pack on the ridge behind a gate, but not where it starts or that it runs on from the Headwaters to the A-Zs (two readers). It calls the ground technical and exposed, with no-fall zones. On our map the ridge from the top of Headwaters 2 to Whitetail is about 710 m with 130 m of climb. Links there would open all but eight pieces, but a walking link gives no warning in the app. The resort's current trail map was not readable, so it stays open whether that map shows the unlisted run Headwaters Hiking Area.
- **crystal-mountain (left as it is):** the six runs are on the resort's list, but no source found says how skiers get to them. Brain Damage, Hourglass and Rabbit Ears are OpenStreetMap names inside zones the resort lists as expert ground (note in `tools/official/crystal-mountain.json`). The resort's site answered with a bot check, and the 2026-27 trail map is on no disk any more. Open rule question: may such lines carry directions for expert skiers?
- **winter-park (corrected copy 141a389c0c08 on the preview):** the resort's 2026-27 map prints G-Face, Go-Joe and Halfpipe, so our mark "not on the resort's map" was wrong there. Without it all four runs behind G-Face have a way. Their level stays, as a guess.
- **bluewood (corrected copy 4a7d4e9c170a):** the resort's map prints the area Vinters's Ridge, so the mark was wrong. Vinter Bowl and the unnamed line beside it are not printed: they now carry the mark, and directions do not use them.
- **banff-sunshine-village (corrected copy f6a944ae856b):** the piece called Saddledome is the start of Eagle Creek on the resort's map (black line 90 from Sunshine Coast). It is named so now, keeps the harder level as a guess, and Eagle Creek has a way. Sugar Bowl and Fat Boy Traverse are not printed on the two maps read: left as they are.
- **mount-rose-tahoe (corrected copy 1c158fba9097):** the resort's map prints Little Red Glade, so that mark is gone. Cutthroat is left as it is: the map prints it inside the gated Chutes, but which gate leads to its top is not clear, and Divine Line is not printed.
- **breckenridge (left as it is):** Crazy Ivan 1 carries the way, and the map it was read from (a PDF from the owner) is on no disk any more. The resort's site refuses automated readers.
- **whistler-blackcomb (left as it is):** the resort's 2026-27 map is on no disk any more and its site is closed to us, so the marks on Alley Bear and on the four chutes above Glacier Bowl could not be checked. North Face starts beside the closed Whistler Bowl and the hidden East Ridge; with the closed-runs copy ba72208eb971 it rightly has no way.
- **zermatt, White Hare 296199299:** ne1 read the Cervino Ski Paradise map 2026-27 (one reader): run 28 leaves run 44, Hohtälli, a little below the top of Gant - Hohtälli. Our line starts 182 m from Hohtälli, 40 m lower, steepest 47 %.
- **pra-loup-1600, Fouines 330679026:** ne1 read the resort's 2026-27 plan: neither drawn nor named, no way shown.

## 1. No route at all

"Cut off" is the length of the run that no route reaches; the rest is joined from the side.

**whistler-blackcomb** (346.1 km)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| Surprise | 1172204654 | black | on the resort's list | 424 m | 347 m | 2026-12-15 (#485): its top was joined only through Whistler Bowl, which the resort's 2026-27 map marks 'Closed for 2027' and OpenStreetMap tags access…; with uphill setting high there is a route |
| North Face | 1174175615 | double black | not on its list | 620 m | 468 m | 2026-12-15 (#485): its top was joined only through Whistler Bowl, which the resort's 2026-27 map marks 'Closed for 2027' and OpenStreetMap tags access… |
| DOA (Down, Over, and Around) | 292816606 | black | not on its list | 536 m | 536 m | 2026-11-23 AI pass: not looked at in this pass (no trail-map reading yet for this mountain); left as the gate accepted it |
| Poop Chutes | 460133633 | double black | not on its list | 1772 m | 1651 m | 2026-11-23 AI pass: not looked at in this pass (no trail-map reading yet for this mountain); left as the gate accepted it |
| Husume | 399343498 | double black | not on its list | 681 m | 571 m | 2026-11-23 AI pass: not looked at in this pass (no trail-map reading yet for this mountain); left as the gate accepted it |
| Corona Bowl | 460133634 | double black | not on its list | 915 m | 835 m | 2026-11-23 AI pass: not looked at in this pass (no trail-map reading yet for this mountain); left as the gate accepted it |
| Asian Pussy (AP) | 1482734758 | double black | not on its map | 762 m | 762 m | 2026-11-23 AI pass: not looked at in this pass (no trail-map reading yet for this mountain); left as the gate accepted it |

**tignes-val-disere** (245.5 km)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| Couloir de petite balme | 1382225842 | ski route | not on its map | 190 m | 190 m | off-piste couloir drawn in OpenStreetMap, reached on foot; no lift-served way on the map (2026-11-23) |
| couloir de grande balme | 1382225843 | ski route | not on its map | 49 m | 49 m | off-piste couloir drawn in OpenStreetMap, reached on foot; no lift-served way on the map (2026-11-23) |

**zermatt** (231.2 km)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| unnamed | 771890852 | ski route | not on its list | 791 m | 791 m | new |
| unnamed | 771890853 | ski route | not on its list | 467 m | 467 m | new |
| unnamed | 771890848 | ski route | not on its list | 745 m | 549 m | new |

**val-thorens** (149.4 km)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| Le Lac de Lou par la Masse | 474023491 | ski route | not on its list | 3476 m | 2896 m | Les Menuires or Orelle side at the map's edge: it leads to lifts not on this map (2026-11-23) |
| Mont de la Chambre | 104717498 | blue | not on its list | 2957 m | 295 m | a 3 km piece on the Les Menuires / Méribel side, not on the resort's list, kept as a connecting piece as on the live map; no lift on this map reaches … |

**powder-mountain** (138 km)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| 8899 | 1549000038 | black | not on its map | 1002 m | 883 m | not on the resort's trail list (OpenStreetMap only, kept as a linking piece): it starts on the ridge above the DMI chair's base, about 2,670 m up, whe… |
| East | 1549000040 | black | not on its map | 522 m | 522 m | not on the resort's trail list (OpenStreetMap only, kept as a linking piece): it starts on the ridge above the DMI chair's base, about 2,670 m up, whe… |
| Not 8900 | 1549000039 | black | not on its map | 601 m | 601 m | not on the resort's trail list (OpenStreetMap only, kept as a linking piece): it starts on the ridge above the DMI chair's base, about 2,670 m up, whe… |

**jackson-hole** (114.2 km)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| Cody Bowl | 1297464831 | double black | not on its map | 1346 m | 1346 m | backcountry-gate terrain (Cody Bowl, Rock Springs, Four Pines side) reached from the tram top through gates and on foot; no lift-served way on the map… |
| Cody Bowl | 1297464832 | double black | not on its map | 701 m | 701 m | backcountry-gate terrain (Cody Bowl, Rock Springs, Four Pines side) reached from the tram top through gates and on foot; no lift-served way on the map… |
| Pucker Face | 1297466408 | double black | not on its map | 234 m | 234 m | backcountry-gate terrain (Cody Bowl, Rock Springs, Four Pines side) reached from the tram top through gates and on foot; no lift-served way on the map… |
| Four Shadows | 1297466409 | double black | not on its map | 176 m | 176 m | backcountry-gate terrain (Cody Bowl, Rock Springs, Four Pines side) reached from the tram top through gates and on foot; no lift-served way on the map… |
| Powder 8 | 1297466410 | double black | not on its map | 253 m | 253 m | backcountry-gate terrain (Cody Bowl, Rock Springs, Four Pines side) reached from the tram top through gates and on foot; no lift-served way on the map… |
| No Shadows | 1297466411 | double black | not on its map | 119 m | 119 m | backcountry-gate terrain (Cody Bowl, Rock Springs, Four Pines side) reached from the tram top through gates and on foot; no lift-served way on the map… |
| Rock Springs Bowl | 1293309746 | double black | not on its map | 1448 m | 1448 m | backcountry-gate terrain (Cody Bowl, Rock Springs, Four Pines side) reached from the tram top through gates and on foot; no lift-served way on the map… |
| Rock Springs Bowl | 1297464829 | double black | not on its map | 1278 m | 1278 m | backcountry-gate terrain (Cody Bowl, Rock Springs, Four Pines side) reached from the tram top through gates and on foot; no lift-served way on the map… |
| unnamed | 1305149292 | double black | not on its list | 5909 m | 1555 m | new |

**snowbasin** (94.9 km)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| Middle Bowl Cirque | 773903394 | double black | on the resort's list | 947 m | 103 m | new; with uphill setting high there is a route |

**snow-space-salzburg** (89.7 km)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| Familienabfahrt | 120952383 | ski route (guess) | not on its map | 160 m | 160 m | noted by the automatic build only |
| Familienabfahrt | 144329670 | ski route | not on its map | 17 m | 17 m | noted by the automatic build only |
| Familienabfahrt | 144329690 | ski route | not on its map | 82 m | 82 m | noted by the automatic build only |
| Familienabfahrt | 550664430 | ski route | not on its map | 230 m | 230 m | noted by the automatic build only |
| Familienabfahrt | 550664445 | ski route | not on its map | 119 m | 119 m | noted by the automatic build only |
| Familienabfahrt | 550664452 | ski route | not on its map | 137 m | 137 m | noted by the automatic build only |
| Familienabfahrt | 550664455 | ski route | not on its map | 149 m | 149 m | noted by the automatic build only |
| Familienabfahrt | 550664458 | ski route | not on its map | 315 m | 315 m | noted by the automatic build only |
| Familienabfahrt | 1527793056 | ski route (guess) | not on its map | 160 m | 160 m | noted by the automatic build only |

**wolf-creek** (78 km, ratings not checked)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| Horseshoe Bowl | 686215387 | double black | open | 235 m | 205 m | 2026-11-23 AI pass: hike-to terrain off the Knife Ridge (the 2026 trail map draws the ridge with control gates); OpenStreetMap draws no bootpack |
| Camino Del Monte Sol | 1252158277 | black | open | 1773 m | 184 m | 2026-11-23 AI pass: not looked at in this pass (no trail-map reading yet for this mountain); left as the gate accepted it |
| Sleeping Beauty Glades | 1563939284 | black | open | 629 m | 509 m | 2026-11-23 AI pass: not looked at in this pass (no trail-map reading yet for this mountain); left as the gate accepted it |
| Alberta Peak | 1563630004 | double black | open | 247 m | 52 m | 2026-11-23 AI pass: hike-to summit above the Alberta lift top (2026 trail map); OpenStreetMap draws no bootpack |

**pra-loup-1600** (74.1 km)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| Fouines | 330679026 | red | not on its list | 412 m | 205 m | a La Foux d'Allos run at this map's edge: its top lies under a La Foux lift this map does not carry (hand check 2026-12-22) |

**bad-kleinkirchheim** (68.9 km)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| Ski- und Rodelweg Wöllaner Nock | 674106174 | blue | not on its map | 838 m | 239 m | noted by the automatic build only; with uphill setting high there is a route |

**montgenevre** (68 km)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| 99 bis bassa | 535060351 | red | not on its list | 673 m | 553 m | Clavière run (Italian side, served by Clavière's lifts such as the Col Bœuf chair from Clavière village, which this map does not draw; looked at 2026-…; with uphill setting high there is a route |
| 99 tris | 49419283 | red | not on its list | 364 m | 325 m | Clavière run (Italian side, served by Clavière's lifts such as the Col Bœuf chair from Clavière village, which this map does not draw; looked at 2026-…; with uphill setting high there is a route |
| 99 tris | 606107951 | red | not on its list | 166 m | 166 m | Clavière run (Italian side, served by Clavière's lifts such as the Col Bœuf chair from Clavière village, which this map does not draw; looked at 2026-…; with uphill setting high there is a route |

**cerro-catedral** (61.8 km)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| La laguna | 921848686 | double black | not on its map | 1617 m | 656 m | noted by the automatic build only |

**whitewater** (60.5 km)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| False Signal | 1574321975 | double black | on the resort's list | 225 m | 188 m | 2026-11-23 AI pass: experts-only run on the 2026-27 trail list; OpenStreetMap reaches it only through an unnamed piece that the resort does not name (… |

**saint-luc-chandolin** (59.7 km)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| 34 - Bisses | 626268411 | red | not on its map | 7 m | 7 m | noted by the automatic build only |

**sestriere** (58.2 km)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| Strada militare del Colle dell'Assietta | 233543585 | blue | not on its map | 10 m | 10 m | noted by the automatic build only; with uphill setting high there is a route |
| Strada militare del Colle dell'Assietta | 668954368 | blue | not on its map | 736 m | 572 m | noted by the automatic build only; with uphill setting high there is a route |
| Strada militare del Colle dell'Assietta | 1021447617 | blue | not on its map | 439 m | 439 m | noted by the automatic build only; with uphill setting high there is a route |
| Strada militare del Colle dell'Assietta | 233543586 | blue | not on its map | 1621 m | 1621 m | noted by the automatic build only; with uphill setting high there is a route |

**mission-ridge** (40.1 km)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| Jackson's | 1330305274 | double black | on the resort's list | 649 m | 195 m | new |

**hafjell** (38.3 km)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| Bøygen | 93538996 | blue | on the resort's list | 284 m | 211 m | noted by the automatic build only |

**beaver-mountain** (33.6 km)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| Backside | 1184001496 | double black | not on its map | 1899 m | 1899 m | noted by the automatic build only |

**cerro-castor** (33.6 km, ratings not checked)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| unnamed | 1000585818 | black | open | 587 m | 587 m | new |

**feldberg** (22.9 km)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| Wolfsgrübleweg | 35830935 | blue (guess) | not on its map | 624 m | 624 m | noted by the automatic build only |
| Hinterwaldabfahrt | 1352238291 | red | not on its map | 98 m | 98 m | noted by the automatic build only |
| Dr.-Fredy-Stober-Straße | 717273331 | red (guess) | not on its map | 13 m | 13 m | noted by the automatic build only |

**val-d-allos-le-seignus** (18 km)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| Champons | 243795851 | blue | on the resort's list | 557 m | 70 m | new; with uphill setting high there is a route |

**portillo** (17.1 km)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| Super C | 1495487246 | double black (guess) | open | 1913 m | 1834 m | noted by the automatic build only |

**brunni-holzegg-rotenflue** (15.8 km)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| unnamed | 328471738 | blue | open | 1057 m | 109 m | new; with uphill setting high there is a route |

**cherry-peak** (15.3 km)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| Worth the Work | 1543293813 | double black | not on its map | 841 m | 841 m | noted by the automatic build only |
| Half the Work | 1543293809 | double black | not on its list | 413 m | 389 m | noted by the automatic build only |

**didveli** (14.9 km, ratings not checked)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| Panorama 1 | 1476597708 | black | open | 659 m | 659 m | noted by the automatic build only |

**porters** (13.8 km, ratings not checked)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| Dome Face | 353079527 | black | open | 664 m | 586 m | noted by the automatic build only |

**shiga-kogen-yokoteyama** (13.2 km, ratings not checked)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| Kumanoyu - Yokoteyama Connection Course | 937404337 | green | open | 1125 m | 40 m | noted by the automatic build only; with uphill setting high there is a route |

**hiihtokeskus-himosvuori** (9 km)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| Länsiväylä | 31743766 | red | not on its list | 1239 m | 498 m | noted by the automatic build only; with uphill setting high there is a route |

**kralicak** (9 km, ratings not checked)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| Freeride Sušina | 1247661425 | ski route | open | 565 m | 565 m | noted by the automatic build only |

**platak** (8.9 km, ratings not checked)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| unnamed | 461839055 | green | open | 89 m | 45 m | new; with uphill setting high there is a route |

**zinkenlifte-durrnberg-hallein** (5.8 km, ratings not checked)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| unnamed | 24408654 | blue | open | 607 m | 570 m | new |

**nordic-mountain** (4.6 km)

| Run | Way | Level | Resort | Length | Cut off | Known reason |
| --- | --- | --- | --- | --- | --- | --- |
| Tubing Lanes | 736284361 | green (guess) | not on its map | 354 m | 90 m | new |

## 2. Only over runs that are not on the resort's map

"Climb" is what the route needs once the setting is on.

**whistler-blackcomb** (346.1 km)

| Run | Way | Level | Resort | Length | Climb | Nearest lift top |
| --- | --- | --- | --- | --- | --- | --- |
| Air Jordan Drop | 1174287410 | double black | not on its list | 160 m | 16 m | 714 m |
| Glacier Bowl | 1283258162 | black | on the resort's list | 122 m | 0 m | 234 m |
| Glacier Bowl | 1283258163 | black | on the resort's list | 215 m | 0 m | 159 m |
| Glacier Bowl | 1283258164 | black | on the resort's list | 41 m | 0 m | 180 m |

**big-sky** (255.8 km)

| Run | Way | Level | Resort | Length | Climb | Nearest lift top |
| --- | --- | --- | --- | --- | --- | --- |
| Deepwater Bowl | 614048972 | black | on the resort's list | 569 m | 0 m | 360 m |
| Parachute (A-Z) | 770680810 | double black | on the resort's list | 251 m | 3 m | 425 m |
| Three Moons | 770680812 | double black | on the resort's list | 276 m | 54 m | 197 m |
| Upper Pinnacles | 770680813 | double black | on the resort's list | 383 m | 54 m | 130 m |
| Lower Pinnacles | 770680815 | double black | on the resort's list | 328 m | 54 m | 77 m |
| DTM | 1366303378 | double black | on the resort's list | 177 m | 0 m | 187 m |
| A-Z Chutes | 1366303380 | double black | on the resort's list | 671 m | 0 m | 393 m |
| Three Forks 1 | 1461440208 | double black | on the resort's list | 357 m | 0 m | 263 m |
| Three Forks 2 | 1461440214 | double black | on the resort's list | 350 m | 0 m | 425 m |
| Three Forks 3 | 1461440218 | double black | on the resort's list | 182 m | 0 m | 375 m |
| Whitetail | 1461440219 | double black | on the resort's list | 583 m | 0 m | 414 m |
| Three Forks 1 | 1461440220 | double black | on the resort's list | 282 m | 0 m | 466 m |
| Class 4 | 1461440221 | double black | on the resort's list | 58 m | 0 m | 414 m |
| Class 4 | 1461440227 | double black | on the resort's list | 108 m | 0 m | 379 m |
| Firehole | 1461440230 | double black | on the resort's list | 449 m | 54 m | 296 m |
| Hellroaring | 1461440231 | double black | on the resort's list | 417 m | 28 m | 376 m |
| unnamed | 1461440233 | double black | not on its list | 439 m | 0 m | 466 m |
| Hells Half Acre | 1461441072 | double black | on the resort's list | 375 m | 28 m | 326 m |
| Class 4 | 1461441073 | double black | on the resort's list | 272 m | 0 m | 396 m |
| Stillwater Bowl | 1462099831 | black | on the resort's list | 502 m | 0 m | 310 m |
| Jack Creek | 1467806475 | double black | on the resort's list | 463 m | 3 m | 425 m |
| Rock Creek | 1467806476 | double black | on the resort's list | 473 m | 3 m | 406 m |
| Jack Creek | 1467806477 | double black | on the resort's list | 64 m | 3 m | 399 m |
| Class 5 | 1467806478 | double black | on the resort's list | 335 m | 0 m | 396 m |
| Kastle Rock (A-Z) | 9000000005 | double black | on the resort's list | 180 m | 0 m | 391 m |
| Class 6 | 9000000012 | double black | on the resort's list | 327 m | 0 m | 400 m |

**saalbach** (220.1 km)

| Run | Way | Level | Resort | Length | Climb | Nearest lift top |
| --- | --- | --- | --- | --- | --- | --- |
| Skiweg Wallegghof | 334663620 | ski route | not on its map | 500 m | 40 m | 933 m |
| Skiweg Wallegghof | 339627432 | ski route | not on its map | 35 m | 5 m | 858 m |

**breckenridge** (155.7 km)

| Run | Way | Level | Resort | Length | Climb | Nearest lift top |
| --- | --- | --- | --- | --- | --- | --- |
| Snow White | 128952692 | double black | on the resort's list | 409 m | 38 m | 856 m |
| Wacky's Chute | 1224658043 | double black | on the resort's list | 319 m | 35 m | 592 m |
| Zoot Chute | 1224658044 | double black | on the resort's list | 361 m | 35 m | 557 m |
| Dwarves | 1383563460 | double black | not on its list | 284 m | 38 m | 620 m |

**zillertal-arena** (133 km)

| Run | Way | Level | Resort | Length | Climb | Nearest lift top |
| --- | --- | --- | --- | --- | --- | --- |
| Skiweg Zell am Ziller | 1408555671 | blue | not on its list | 200 m | 0 m | 920 m |

**winter-park** (129.6 km)

| Run | Way | Level | Resort | Length | Climb | Nearest lift top |
| --- | --- | --- | --- | --- | --- | --- |
| Waterfall | 410144941 | black | on the resort's list | 474 m | 44 m | 1347 m |
| Shadow Chute | 1455906529 | double black | on the resort's list | 245 m | 44 m | 1561 m |
| Jelly Roll | 9000000000 | double black | on the resort's list | 355 m | 90 m | 1650 m |
| Jelly Roll Glades | 9000000001 | black | on the resort's list | 735 m | 90 m | 1297 m |

**banff-sunshine-village** (94.4 km)

| Run | Way | Level | Resort | Length | Climb | Nearest lift top |
| --- | --- | --- | --- | --- | --- | --- |
| Eagle Creek | 739168527 | black | on the resort's list | 1426 m | 0 m | 1006 m |
| Sugar Bowl | 842327942 | double black | not on its list | 462 m | 13 m | 525 m |
| Fat Boy Traverse | 842327950 | double black | not on its list | 620 m | 13 m | 557 m |

**bad-kleinkirchheim** (68.9 km)

| Run | Way | Level | Resort | Length | Climb | Nearest lift top |
| --- | --- | --- | --- | --- | --- | --- |
| Ski- und Rodelweg Wöllaner Nock | 1110812350 | blue | not on its map | 286 m | 14 m | 299 m |

**crystal-mountain** (57.8 km)

| Run | Way | Level | Resort | Length | Climb | Nearest lift top |
| --- | --- | --- | --- | --- | --- | --- |
| Double Ought's Right | 1169790771 | double black | on the resort's list | 217 m | 68 m | 344 m |
| Hamburger | 1169790772 | double black | on the resort's list | 306 m | 109 m | 530 m |
| Bear Pits | 147068147 | double black | on the resort's list | 478 m | 0 m | 356 m |
| Double Ought's Left | 1169790770 | double black | on the resort's list | 183 m | 0 m | 244 m |
| Campbell Basin | 9000000000 | double black | on the resort's list | 299 m | 183 m | 504 m |
| A-Basin | 9000000001 | double black | on the resort's list | 360 m | 1 m | 842 m |

**mount-rose-tahoe** (33.4 km)

| Run | Way | Level | Resort | Length | Climb | Nearest lift top |
| --- | --- | --- | --- | --- | --- | --- |
| Cutthroat | 534348118 | black | on the resort's list | 182 m | 0 m | 551 m |

**bluewood** (21.7 km)

| Run | Way | Level | Resort | Length | Climb | Nearest lift top |
| --- | --- | --- | --- | --- | --- | --- |
| unnamed | 1282020022 | double black | not on its list | 490 m | 94 m | 1265 m |
| Vinter Bowl | 1366381063 | double black | not on its list | 567 m | 97 m | 1056 m |

## 3. Only with an uphill stretch or across open ground

**saalbach** (220.1 km)

| Run | Way | Level | Resort | Length | Climb | Route |
| --- | --- | --- | --- | --- | --- | --- |
| Skiweg Wallegghof | 339627433 | ski route | not on its map | 170 m | 0 m | 8441 m from Seekarlift; none with uphill setting low |

**espace-diamant** (190.8 km)

| Run | Way | Level | Resort | Length | Climb | Route |
| --- | --- | --- | --- | --- | --- | --- |
| unnamed | 1546836948 | blue | not on its list | 2035 m | 20 m | 7784 m from Réguet |

**alpe-d-huez-grand-domaine** (166.9 km)

| Run | Way | Level | Resort | Length | Climb | Route |
| --- | --- | --- | --- | --- | --- | --- |
| unnamed | 247870832 | blue | not on its list | 116 m | 11 m | 8470 m from Sures; none with uphill setting low |

**val-gardena-groden-gherdeina** (165.2 km)

| Run | Way | Level | Resort | Length | Climb | Route |
| --- | --- | --- | --- | --- | --- | --- |
| unnamed | 1479527780 | blue | not on its list | 875 m | 11 m | 7116 m from Saslong; none with uphill setting low |

**powder-mountain** (138 km)

| Run | Way | Level | Resort | Length | Climb | Route |
| --- | --- | --- | --- | --- | --- | --- |
| Mushroom Valley | 771502675 | green | on the resort's list | 1233 m | 28 m | 593 m from Sunrise; none with uphill setting low |
| Bluebell | 778986132 | blue | on the resort's list | 852 m | 28 m | 1299 m from Sunrise; none with uphill setting low |
| Eden to Paradise | 778986133 | green | on the resort's list | 632 m | 28 m | 713 m from Sunrise; none with uphill setting low |
| East Yo | 778986134 | blue | on the resort's list | 719 m | 28 m | 817 m from Sunrise; none with uphill setting low |
| Yin | 778986135 | blue | on the resort's list | 286 m | 28 m | 1090 m from Sunrise; none with uphill setting low |
| Yang | 778986136 | blue | on the resort's list | 354 m | 28 m | 1233 m from Sunrise; none with uphill setting low |
| Ojeebus | 1110669020 | green | on the resort's list | 605 m | 28 m | 728 m from Sunrise; none with uphill setting low |
| Lay of the Land | 1132346824 | green | on the resort's list | 622 m | 28 m | 707 m from Sunrise; none with uphill setting low |
| Buckshot | 1241835826 | blue | not on its list | 800 m | 28 m | 2066 m from Sunrise; none with uphill setting low |
| Thimbleberry | 1241835828 | blue | on the resort's list | 954 m | 28 m | 1573 m from Sunrise; none with uphill setting low |
| Lay of the Land | 1243205361 | green | on the resort's list | 2252 m | 28 m | 1747 m from Sunrise; none with uphill setting low |
| Magic Bus | 1274640541 | blue | on the resort's list | 936 m | 28 m | 2253 m from Sunrise; none with uphill setting low |
| unnamed | 1274751449 | blue | not on its list | 649 m | 28 m | 1581 m from Sunrise; none with uphill setting low |
| unnamed | 1274760551 | green | not on its list | 526 m | 28 m | 725 m from Sunrise; none with uphill setting low |

**palisades-tahoe** (134.2 km)

| Run | Way | Level | Resort | Length | Climb | Route |
| --- | --- | --- | --- | --- | --- | --- |
| unnamed | 1579948380 | green | not on its list | 58 m | 1 m | 2844 m from Alpine Bowl |
| unnamed | 1579948382 | green | not on its list | 39 m | 10 m | 2986 m from Alpine Bowl; none with uphill setting low |
| unnamed | 1579948386 | green | not on its list | 103 m | 6 m | 2947 m from Alpine Bowl |
| unnamed | 1579948387 | green | not on its list | 346 m | 10 m | 2986 m from Alpine Bowl; none with uphill setting low |

**alta-badia** (106.2 km)

| Run | Way | Level | Resort | Length | Climb | Route |
| --- | --- | --- | --- | --- | --- | --- |
| Armentarola | 621259068 | blue | not on its list | 749 m | 41 m | 15805 m from Frara |

**trysil** (96.8 km)

| Run | Way | Level | Resort | Length | Climb | Route |
| --- | --- | --- | --- | --- | --- | --- |
| 67 | 1482326828 | green | not on its list | 597 m | 35 m | 6672 m from F12 Familietrekket; none with uphill setting low |

**grand-targhee** (69.5 km)

| Run | Way | Level | Resort | Length | Climb | Route |
| --- | --- | --- | --- | --- | --- | --- |
| North Boundary Traverse | 781868063 | blue | on the resort's list | 941 m | 19 m | 1378 m from Blackfoot; none with uphill setting low |

**bad-kleinkirchheim** (68.9 km)

| Run | Way | Level | Resort | Length | Climb | Route |
| --- | --- | --- | --- | --- | --- | --- |
| Schartenabfahrt | 102685322 | red | on the resort's list | 465 m | 10 m | 2237 m from Biosphärenparkbahn Brunnach; none with uphill setting low |
| Schartenabfahrt | 248905942 | red | on the resort's list | 292 m | 10 m | 4274 m from Priedröflift; none with uphill setting low |
| Mallnockabfahrt | 754062571 | red | on the resort's list | 464 m | 10 m | 2237 m from Biosphärenparkbahn Brunnach; none with uphill setting low |
| Mallnockabfahrt | 754062572 | red | on the resort's list | 461 m | 10 m | 2469 m from Biosphärenparkbahn Brunnach; none with uphill setting low |
| Schartenabfahrt | 1091342083 | red | on the resort's list | 16 m | 10 m | 2237 m from Biosphärenparkbahn Brunnach; none with uphill setting low |

**aspen-highlands** (68.4 km)

| Run | Way | Level | Resort | Length | Climb | Route |
| --- | --- | --- | --- | --- | --- | --- |
| Powder Bowl | 377705664 | black | on the resort's list | 370 m | 11 m | 3594 m from Cloud Nine; none with uphill setting low |
| Thunderbowl | 1049084910 | blue | on the resort's list | 75 m | 11 m | 3577 m from Cloud Nine; none with uphill setting low |

**nakiska** (34.1 km)

| Run | Way | Level | Resort | Length | Climb | Route |
| --- | --- | --- | --- | --- | --- | --- |
| Turbo Traverse | 305777788 | double black | on the resort's list | 312 m | 10 m | 4210 m from Magic carpet |
| Boundary | 1335592415 | black | on the resort's list | 694 m | 5 m | 4394 m from Magic carpet |
| Cougar | 1341155895 | black | on the resort's list | 196 m | 10 m | 4390 m from Magic carpet |
| North Boundary | 1341155897 | black | on the resort's list | 221 m | 10 m | 4390 m from Magic carpet |
| Upper Gully | 1341155901 | blue | on the resort's list | 101 m | 5 m | 4454 m from Magic carpet |
| M-9 | 1341155903 | black | on the resort's list | 82 m | 5 m | 4486 m from Magic carpet |
| Gold Road | 1347463551 | blue | on the resort's list | 1836 m | 10 m | 4248 m from Magic carpet |

**branas** (30.2 km)

| Run | Way | Level | Resort | Length | Climb | Route |
| --- | --- | --- | --- | --- | --- | --- |
| Nötbacken | 1571941391 | green | on the resort's list | 917 m | 1 m | 2873 m from Bäverbandet |

**skiareal-klinovec** (29.1 km, ratings not checked)

| Run | Way | Level | Resort | Length | Climb | Route |
| --- | --- | --- | --- | --- | --- | --- |
| Neklid Karásek I. | 93110414 | red | open | 823 m | 0 m | 61 m from Neklid VL 500 |

**tarvisio-tarvis** (26.2 km)

| Run | Way | Level | Resort | Length | Climb | Route |
| --- | --- | --- | --- | --- | --- | --- |
| unnamed | 117577831 | red | not on its list | 149 m | 10 m | 426 m from Seggiovia Prasnig |

**kamui-links** (24.2 km)

| Run | Way | Level | Resort | Length | Climb | Route |
| --- | --- | --- | --- | --- | --- | --- |
| First Timer | 507098675 | green | on the resort's list | 851 m | 0 m | 3302 m from Kamui Gondola |
| Family | 507098678 | green | on the resort's list | 924 m | 0 m | 3302 m from Kamui Gondola |

**magic-mountain** (24.2 km)

| Run | Way | Level | Resort | Length | Climb | Route |
| --- | --- | --- | --- | --- | --- | --- |
| White Tiger | 1447287602 | double black | on the resort's list | 213 m | 0 m | 940 m from Red Chair; none with uphill setting low |

**niederau-wildschonau** (20.9 km, ratings not checked)

| Run | Way | Level | Resort | Length | Climb | Route |
| --- | --- | --- | --- | --- | --- | --- |
| unnamed | 419790694 | blue | open | 428 m | 0 m | 1338 m from Guggwiesenlift |

**rifflsee** (19.1 km)

| Run | Way | Level | Resort | Length | Climb | Route |
| --- | --- | --- | --- | --- | --- | --- |
| Schiweg Gletscherbahn-Rifflseebahn | 576503507 | blue | not on its list | 1325 m | 12 m | 3067 m from Muttenkopf; none with uphill setting low |
| unnamed | 1235253820 | red | not on its list | 50 m | 15 m | 3449 m from Grubenkopf; none with uphill setting low |

**sasquatch-mountain** (18.8 km)

| Run | Way | Level | Resort | Length | Climb | Route |
| --- | --- | --- | --- | --- | --- | --- |
| Baby Bowl Hike | 990999521 | black | not on its list | 257 m | 15 m | 1741 m from Bigfoot Carpet Lift; none with uphill setting low |
| Baby Bowl North Line | 990999522 | black | not on its list | 207 m | 15 m | 1867 m from Bigfoot Carpet Lift; none with uphill setting low |
| Baby Bwol Runout | 990999523 | black | not on its list | 293 m | 10 m | 3128 m from Yeti Cruiser Quad |

**szczyrk-mountain** (18.3 km)

| Run | Way | Level | Resort | Length | Climb | Route |
| --- | --- | --- | --- | --- | --- | --- |
| Kopa | 759907642 | blue | open | 1010 m | 59 m | 4042 m from C3; none with uphill setting low |

**todtnauberg** (16.7 km)

| Run | Way | Level | Resort | Length | Climb | Route |
| --- | --- | --- | --- | --- | --- | --- |
| unnamed | 898628546 | green | not on its list | 146 m | 0 m | 411 m from Bucklift |

**camelback-mountain** (15.8 km)

| Run | Way | Level | Resort | Length | Climb | Route |
| --- | --- | --- | --- | --- | --- | --- |
| Julius Caesar | 389474772 | green | on the resort's list | 688 m | 17 m | 2119 m from Sunbowl; none with uphill setting low |
| Upper Marc Antony | 389474775 | green | on the resort's list | 645 m | 17 m | 2244 m from Sunbowl; none with uphill setting low |
| Upper Cleopatra | 389477804 | blue | on the resort's list | 285 m | 17 m | 2229 m from Sunbowl; none with uphill setting low |
| Uncle Bill's Way | 389477805 | blue | on the resort's list | 207 m | 17 m | 2285 m from Sunbowl; none with uphill setting low |
| Big Pocono | 389477806 | blue | on the resort's list | 296 m | 17 m | 2182 m from Sunbowl; none with uphill setting low |
| Marjie's Delight | 389477807 | black | on the resort's list | 327 m | 17 m | 2224 m from Sunbowl; none with uphill setting low |
| Rocket | 389477808 | black | on the resort's list | 289 m | 17 m | 2287 m from Sunbowl; none with uphill setting low |
| Sullivan Trail | 389477809 | black | on the resort's list | 289 m | 0 m | 488 m from Black Bear 6 |
| Sphinx | 389484359 | green | on the resort's list | 270 m | 3 m | 584 m from Black Bear 6 |
| Basilisk | 1223363077 | double black | on the resort's list | 375 m | 17 m | 2317 m from Sunbowl; none with uphill setting low |
| Evergreen Alley | 9000000002 | black | on the resort's list | 168 m | 0 m | 488 m from Black Bear 6 |
| Rabbit Hole | 9000000003 | blue | on the resort's list | 149 m | 17 m | 2342 m from Sunbowl; none with uphill setting low |

**shirakaba-kogen-kokusai** (10.5 km, ratings not checked)

| Run | Way | Level | Resort | Length | Climb | Route |
| --- | --- | --- | --- | --- | --- | --- |
| 夢の平線 | 24942712 | green | open | 1109 m | 18 m | 3568 m from 蓼科牧場ゴンドラリフト; none with uphill setting low |
| unnamed | 142550559 | green | open | 874 m | 18 m | 2694 m from 蓼科牧場ゴンドラリフト; none with uphill setting low |
| unnamed | 142550688 | green | open | 2171 m | 18 m | 724 m from 蓼科牧場ゴンドラリフト; none with uphill setting low |
| 林道夢の平線 | 142550720 | green | open | 591 m | 18 m | 2694 m from 蓼科牧場ゴンドラリフト; none with uphill setting low |
| unnamed | 454317327 | green | open | 487 m | 18 m | 523 m from 蓼科牧場ゴンドラリフト; none with uphill setting low |

**platak** (8.9 km, ratings not checked)

| Run | Way | Level | Resort | Length | Climb | Route |
| --- | --- | --- | --- | --- | --- | --- |
| unnamed | 1326098318 | green | open | 50 m | 0 m | 1089 m from Dvosedežnica Radeševo |

**selwyn-snow** (8.7 km)

| Run | Way | Level | Resort | Length | Climb | Route |
| --- | --- | --- | --- | --- | --- | --- |
| Sunny Side | 1357616928 | green | on the resort's list | 73 m | 0 m | 778 m from Powerline Poma |

**varingskollen** (5.1 km)

| Run | Way | Level | Resort | Length | Climb | Route |
| --- | --- | --- | --- | --- | --- | --- |
| unnamed | 149435245 | green | not on its list | 129 m | 0 m | 41 m from Olaheisen |

**shiga-kogen-terakoya** (3.4 km)

| Run | Way | Level | Resort | Length | Climb | Route |
| --- | --- | --- | --- | --- | --- | --- |
| Connection Course | 456207428 | green | on the resort's list | 521 m | 5 m | 76 m from Terakoya First Pair; none with uphill setting low |

**sonnenbuhl** (1.3 km, ratings not checked)

| Run | Way | Level | Resort | Length | Climb | Route |
| --- | --- | --- | --- | --- | --- | --- |
| unnamed | 1359692893 | blue | open | 26 m | 28 m | 590 m from Skilift Genkingen |

## 4. Drawn, but not in the network

Pieces of about a metre, which cannot be chosen as part of a route.

| Mountain | Run | Way | Level |
| --- | --- | --- | --- |
| tignes-val-disere | unnamed | 1109611837 | green |
| marmot-basin | Surfer's | 1341206000 | black |
| camden-snow-bowl | unnamed | 1366697402 | green |
| herlikovice | unnamed | 1036648936 | blue |
