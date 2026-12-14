# Quality list 1: live mountains, worst first

Scripted pass, nothing fixed. Date 2026-12-13, main at the tip of that day, all 1331 live maps pulled from R2.

Checks: `tools/check_connections.py --all` (routing the way the app does), `node tools/check_downhill.mjs` (runs that climb more than 12 m), and `tools/whole_check.py` (lifts joined to the resort on the ground but missing from the map; needs a fresh OpenStreetMap download per mountain, so it ran only on the worst 40 below).

Score = 5 per lift end or lift cut off, 3 per run no lift reaches, 2 per uphill ski join or doubled run, 1 per dead end or climbing run, 0.5 per loose end, 0.25 per overshoot, 0.1 per long join. Bigger mountains naturally score higher; the plain-words column is the thing to read. The counts come straight from the tools and include items already allow-listed in `tests/fixtures/connections/` (known and reviewed), so this shows the size of the problem, not new breakage.

Clean (score 0): 104 mountains. Listed below: 1227.

## Worst 100

| # | Mountain | runs / lifts | score | What is wrong | Lifts missing (whole check) |
|---|---|---|---|---|---|
| 1 | Whistler Blackcomb (`whistler-blackcomb`) | 747 / 36 | 78.9 | 16 run(s) no lift reaches; 10 run(s) drawn twice on the same ground; 5 dead-end run(s); 5 run(s) that climb more than 12 m; 9 long made-up join(s) to check | ok; no lift list from the resort |
| 2 | Роза Хутор, Rosa Khutor (`rosa-khutor`) | 175 / 27 | 59.0 | 8 lift end(s) cannot reach the rest of the map; 2 run(s) no lift reaches; 8 dead-end run(s); 4 run(s) that climb more than 12 m; 1 run end(s) overshooting a junction; 8 long made-up join(s) to check | ok; lifts joined on the ground but not the resort's (check: neighbour or missing): way 1022079631, way 916372668, Бугель в сноупарке (верх), Бугель в сноупарке (низ), Дафна, Соло, Тироль; no lift list from the resort |
| 3 | Powder Mountain (`powder-mountain`) | 172 / 9 | 33.4 | 3 run(s) no lift reaches; 13 dead-end run(s); 10 run(s) that climb more than 12 m; 14 long made-up join(s) to check | ok |
| 4 | Aletsch Arena (`aletsch-arena`) | 225 / 40 | 33.3 | 4 lift end(s) cannot reach the rest of the map; 2 run(s) drawn twice on the same ground; 5 dead-end run(s); 4 run(s) that climb more than 12 m; 3 long made-up join(s) to check | ok; no lift list from the resort |
| 5 | Alta (`alta`) | 163 / 11 | 32.0 | 1 run(s) drawn twice on the same ground; 25 dead-end run(s); 3 run(s) that climb more than 12 m; 20 long made-up join(s) to check | ok |
| 6 | Serfaus Fiss Ladis (`serfaus-fiss-ladis`) | 314 / 48 | 30.5 | 8 run(s) no lift reaches; 1 run(s) drawn twice on the same ground; 1 dead-end run(s); 3 run(s) that climb more than 12 m; 5 long made-up join(s) to check | ok; no lift list from the resort |
| 7 | Zermatt – Cervinia (`zermatt`) | 365 / 66 | 29.2 | 2 lift end(s) cannot reach the rest of the map; 3 run(s) no lift reaches; 1 dead-end run(s); 7 run(s) that climb more than 12 m; 1 loose run end(s) close to another run; 17 long made-up join(s) to check | LOOK; joined lifts not on the map: Zermatt–Sunnegga funicular |
| 8 | Jackson Hole (`jackson-hole`) | 194 / 17 | 24.3 | 7 run(s) no lift reaches; 1 run(s) that climb more than 12 m; 2 run end(s) overshooting a junction; 18 long made-up join(s) to check | ok |
| 9 | Park City (`park-city`) | 442 / 41 | 23.6 | 1 lift end(s) cannot reach the rest of the map; 8 dead-end run(s); 8 run(s) that climb more than 12 m; 1 run end(s) overshooting a junction; 24 long made-up join(s) to check | LOOK; joined lifts not on the map: Canyons Village Skyway |
| 10 | Snowbird (`snowbird`) | 256 / 14 | 22.5 | 19 dead-end run(s); 3 run(s) that climb more than 12 m; 5 long made-up join(s) to check | ok; runs on the resort's list, joined but not on the map: 1 (Bookends Bowl) |
| 11 | Big Sky (`big-sky`) | 538 / 40 | 22.4 | 5 run(s) no lift reaches; 1 run(s) drawn twice on the same ground; 2 dead-end run(s); 1 run(s) that climb more than 12 m; 3 run end(s) overshooting a junction; 16 long made-up join(s) to check | ok; runs on the resort's list, joined but not on the map: 1 (Aspen Meadows) |
| 12 | Banff Sunshine Village (`banff-sunshine-village`) | 200 / 14 | 20.9 | 5 run(s) no lift reaches; 2 run(s) drawn twice on the same ground; 1 run(s) that climb more than 12 m; 1 run end(s) overshooting a junction; 7 long made-up join(s) to check | ok; no lift list from the resort |
| 13 | Bear Valley (`bear-valley`) | 99 / 9 | 20.3 | 19 dead-end run(s); 1 run(s) that climb more than 12 m; 3 long made-up join(s) to check | ok |
| 14 | Immenstadt (`immenstadt`) | 0 / 2 | 20.1 | 4 lift end(s) cannot reach the rest of the map; 1 long made-up join(s) to check | ok; no lift list from the resort |
| 15 | Les Deux Alpes (`les-deux-alpes`) | 379 / 43 | 19.9 | 2 lift end(s) cannot reach the rest of the map; 4 run(s) drawn twice on the same ground; 1 run(s) that climb more than 12 m; 9 long made-up join(s) to check | ok; no lift list from the resort |
| 16 | Tignes – Val d'Isère (`tignes-val-disere`) | 396 / 80 | 19.9 | 2 run(s) no lift reaches; 2 run(s) drawn twice on the same ground; 4 dead-end run(s); 5 run(s) that climb more than 12 m; 1 run end(s) overshooting a junction; 6 long made-up join(s) to check | ok; runs on the resort's list, joined but not on the map: 1 (Les Champions) |
| 17 | Deer Valley (`deer-valley`) | 338 / 34 | 16.9 | 1 run(s) no lift reaches; 2 run(s) drawn twice on the same ground; 5 dead-end run(s); 3 run(s) that climb more than 12 m; 3 run end(s) overshooting a junction; 12 long made-up join(s) to check | ok; runs on the resort's list, joined but not on the map: 1 (Boulder Bumps); lifts joined on the ground but not the resort's (check: neighbour or missing): way 1210150101 |
| 18 | Snowbasin (`snowbasin`) | 185 / 13 | 16.1 | 3 run(s) no lift reaches; 1 run(s) drawn twice on the same ground; 1 dead-end run(s); 3 run(s) that climb more than 12 m; 2 run end(s) overshooting a junction; 6 long made-up join(s) to check | ok; no lift list from the resort |
| 19 | Wolf Creek (`wolf-creek`) | 185 / 11 | 15.9 | 4 run(s) no lift reaches; 1 run(s) drawn twice on the same ground; 1 run(s) that climb more than 12 m; 9 long made-up join(s) to check | ok; no lift list from the resort |
| 20 | Snow Space Salzburg (`snow-space-salzburg`) | 223 / 49 | 15.8 | 5 run(s) no lift reaches; 8 long made-up join(s) to check | LOOK; joined lifts not on the map: Absolut Shuttle, Beginnerlift Flachauwinkl, Beginnerlift Kleinarl, Bubble Shuttle, Champion Shuttle, Family Shuttle, Highliner I, Lumberjack Shuttle, Panorama Link, Powder Shuttle, Sunshine Shuttle; box would grow; no lift list from the resort |
| 21 | GrandValira (`grandvalira`) | 256 / 73 | 15.3 | 2 lift end(s) cannot reach the rest of the map; 2 run(s) drawn twice on the same ground; 1 run(s) that climb more than 12 m; 3 long made-up join(s) to check | ok; box would grow; lifts joined on the ground but not the resort's (check: neighbour or missing): TK Bordes; no lift list from the resort |
| 22 | Saalbach Hinterglemm (`saalbach`) | 464 / 82 | 15.2 | 1 run(s) no lift reaches; 2 run(s) drawn twice on the same ground; 4 dead-end run(s); 3 run(s) that climb more than 12 m; 2 run end(s) overshooting a junction; 7 long made-up join(s) to check | ok |
| 23 | Espace Diamant (`espace-diamant`) | 355 / 85 | 14.4 | 4 run(s) drawn twice on the same ground; 4 dead-end run(s); 1 run(s) that climb more than 12 m; 1 run end(s) overshooting a junction; 12 long made-up join(s) to check | ok; no lift list from the resort |
| 24 | Crystal Mountain (`crystal-mountain`) | 144 / 11 | 14.1 | 2 run(s) no lift reaches; 4 dead-end run(s); 2 run(s) that climb more than 12 m; 21 long made-up join(s) to check | ok |
| 25 | Alpe d'Huez (`alpe-d-huez-grand-domaine`) | 369 / 80 | 12.8 | 1 lift end(s) cannot reach the rest of the map; 1 run(s) no lift reaches; 1 run(s) drawn twice on the same ground; 1 dead-end run(s); 1 run(s) that climb more than 12 m; 8 long made-up join(s) to check | ok |
| 26 | Arapahoe Basin (`arapahoe-basin`) | 169 / 9 | 12.8 | 11 dead-end run(s); 1 run(s) that climb more than 12 m; 8 long made-up join(s) to check | ok |
| 27 | Wildkogel (`wildkogel`) | 171 / 21 | 12.2 | 1 lift end(s) cannot reach the rest of the map; 2 run(s) drawn twice on the same ground; 3 dead-end run(s); 2 long made-up join(s) to check | ok; no lift list from the resort |
| 28 | Marmolada (`marmolada`) | 37 / 5 | 12.2 | 2 lift end(s) cannot reach the rest of the map; 1 dead-end run(s); 1 run(s) that climb more than 12 m; 2 long made-up join(s) to check | ok; no lift list from the resort |
| 29 | Zillertal Arena (`zillertal-arena`) | 284 / 55 | 12.1 | 5 run(s) drawn twice on the same ground; 1 run(s) that climb more than 12 m; 11 long made-up join(s) to check | ok; no lift list from the resort |
| 30 | Anzère (`anzere`) | 159 / 13 | 12.1 | 1 run(s) no lift reaches; 2 run(s) drawn twice on the same ground; 5 dead-end run(s); 1 long made-up join(s) to check | ok; no lift list from the resort |
| 31 | Feldberg (`feldberg`) | 64 / 19 | 12.1 | 3 run(s) no lift reaches; 3 dead-end run(s); 1 long made-up join(s) to check | ok; no lift list from the resort |
| 32 | Kitzbühel (KitzSki) (`kitzski`) | 275 / 62 | 12.0 | 5 dead-end run(s); 6 run(s) that climb more than 12 m; 10 long made-up join(s) to check | ok |
| 33 | St. Anton am Arlberg (`st-anton-st-christoph-stuben`) | 198 / 40 | 12.0 | 11 run(s) that climb more than 12 m; 10 long made-up join(s) to check | LOOK; joined lifts not on the map: Babylift, Hexenboden, Madlochbahn, Muggengratbahn, Schüttbodenlift, Seekopfbahn, Trittalpbahn, Trittkopfbahn I, Trittkopfbahn II, Zürsersee, way 122886697, way 122886698, way 1383788366, way 1476637265, way 148855663, Übungshangbahn; runs on the resort's list, joined but not on the map: 26 (Balmen, Balmen unten, Familienabfahrt, Hexenboden Direkte, Hexenboden Standard, Hohe Standard, Jazzi, Kurtschuss, Madloch-Lech, Madlochalm, Monzabonsee, Muggengrat - Täli); box would grow |
| 34 | La Molina (`la-molina`) | 71 / 17 | 11.4 | 2 lift end(s) cannot reach the rest of the map; 1 dead-end run(s); 1 run end(s) overshooting a junction; 2 long made-up join(s) to check | ok; no lift list from the resort |
| 35 | Idre Fjäll (`idre-fjall`) | 60 / 24 | 11.4 | 2 lift end(s) cannot reach the rest of the map; 1 run(s) that climb more than 12 m; 4 long made-up join(s) to check | LOOK; joined lifts not on the map: Nordtransporten; box would grow; no lift list from the resort |
| 36 | Keystone (`keystone`) | 201 / 20 | 11.3 | 9 dead-end run(s); 23 long made-up join(s) to check | ok |
| 37 | Pila ski (`pila`) | 103 / 16 | 11.2 | 2 lift end(s) cannot reach the rest of the map; 1 run(s) that climb more than 12 m; 2 long made-up join(s) to check | ok; no lift list from the resort |
| 38 | Les Contamines (`les-contamines`) | 96 / 27 | 11.1 | 2 lift(s) cut off from the main network; 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check | ok |
| 39 | Montgenèvre (`montgenevre`) | 132 / 24 | 10.5 | 2 run(s) no lift reaches; 1 run(s) drawn twice on the same ground; 2 dead-end run(s); 5 long made-up join(s) to check | ok; no lift list from the resort |
| 40 | Solitude (`solitude`) | 102 / 9 | 10.5 | 6 dead-end run(s); 4 run(s) that climb more than 12 m; 5 long made-up join(s) to check | ok |
| 41 | アライスノーリゾート, ARAI SNOW RESORT (`arai-snow`) | 14 / 5 | 10.4 | 2 lift end(s) cannot reach the rest of the map; 4 long made-up join(s) to check | not run |
| 42 | Mount Washington Alpine (`mount-washington-alpine`) | 199 / 10 | 10.2 | 2 run(s) drawn twice on the same ground; 2 dead-end run(s); 3 run(s) that climb more than 12 m; 1 run end(s) overshooting a junction; 10 long made-up join(s) to check | not run |
| 43 | Palisades Tahoe (`palisades-tahoe`) | 358 / 44 | 10.2 | 2 'ski' join(s) that go uphill; 3 dead-end run(s); 1 run(s) that climb more than 12 m; 22 long made-up join(s) to check | not run |
| 44 | Kasprowy Wierch (`kasprowy-wierch`) | 21 / 5 | 10.2 | 2 lift end(s) cannot reach the rest of the map; 2 long made-up join(s) to check | not run |
| 45 | Utah Olympic Park (`utah-olympic-park`) | 9 / 5 | 10.1 | 2 lift end(s) cannot reach the rest of the map; 1 long made-up join(s) to check | not run |
| 46 | Hochfelln (`hochfelln`) | 7 / 5 | 10.1 | 2 lift end(s) cannot reach the rest of the map; 1 long made-up join(s) to check | not run |
| 47 | Val Thorens (`val-thorens`) | 260 / 33 | 10.1 | 1 run(s) no lift reaches; 4 dead-end run(s); 2 run(s) that climb more than 12 m; 1 run end(s) overshooting a junction; 8 long made-up join(s) to check | not run |
| 48 | Le Grand Domaine (`le-grand-domaine`) | 270 / 56 | 9.5 | 4 run(s) drawn twice on the same ground; 1 run(s) that climb more than 12 m; 5 long made-up join(s) to check | not run |
| 49 | Arêches Beaufort (`areches-beaufort`) | 77 / 14 | 9.5 | 3 run(s) no lift reaches; 5 long made-up join(s) to check | not run |
| 50 | Telluride (`telluride`) | 186 / 19 | 9.4 | 3 dead-end run(s); 3 run(s) that climb more than 12 m; 34 long made-up join(s) to check | not run |
| 51 | Cardrona Alpine (`cardrona-alpine`) | 77 / 10 | 9.3 | 2 run(s) no lift reaches; 1 run(s) drawn twice on the same ground; 1 run(s) that climb more than 12 m; 3 long made-up join(s) to check | not run |
| 52 | Courchevel – Méribel (`courchevel-meribel`) | 572 / 102 | 8.8 | 1 run(s) drawn twice on the same ground; 4 dead-end run(s); 1 run(s) that climb more than 12 m; 18 long made-up join(s) to check | not run |
| 53 | Verbier – 4 Vallées (`4-vallees-verbier-la-tzoumaz-nendaz-veys`) | 454 / 75 | 8.8 | 1 run(s) drawn twice on the same ground; 4 dead-end run(s); 1 run(s) that climb more than 12 m; 18 long made-up join(s) to check | not run |
| 54 | Arosa Lenzerheide (`arosa-lenzerheide`) | 376 / 48 | 8.8 | 3 dead-end run(s); 5 run(s) that climb more than 12 m; 1 run end(s) overshooting a junction; 5 long made-up join(s) to check | not run |
| 55 | Planai & Hochwurzen (`planai-hochwurzen`) | 152 / 26 | 8.7 | 3 run(s) drawn twice on the same ground; 2 dead-end run(s); 7 long made-up join(s) to check | not run |
| 56 | Saint-Luc - Chandolin (`saint-luc-chandolin`) | 106 / 16 | 8.5 | 1 run(s) no lift reaches; 5 dead-end run(s); 5 long made-up join(s) to check | not run |
| 57 | Sun Peaks (`sun-peaks`) | 251 / 12 | 8.4 | 2 run(s) drawn twice on the same ground; 4 run(s) that climb more than 12 m; 4 long made-up join(s) to check | not run |
| 58 | Mammoth Mountain (`mammoth`) | 209 / 28 | 8.2 | 6 dead-end run(s); 1 run(s) that climb more than 12 m; 12 long made-up join(s) to check | not run |
| 59 | Whitewater (`whitewater`) | 104 / 5 | 7.8 | 1 run(s) no lift reaches; 4 run(s) that climb more than 12 m; 1 run end(s) overshooting a junction; 6 long made-up join(s) to check | not run |
| 60 | Bad Kleinkirchheim (`bad-kleinkirchheim`) | 143 / 27 | 7.6 | 1 run(s) no lift reaches; 1 dead-end run(s); 3 run(s) that climb more than 12 m; 6 long made-up join(s) to check | not run |
| 61 | Cerro Catedral (`cerro-catedral`) | 103 / 33 | 7.3 | 1 run(s) no lift reaches; 3 run(s) that climb more than 12 m; 1 run end(s) overshooting a junction; 11 long made-up join(s) to check | not run |
| 62 | Skiarena Andermatt-Sedrun (`skiarena-andermatt-sedrun`) | 133 / 18 | 7.3 | 2 run(s) drawn twice on the same ground; 3 run(s) that climb more than 12 m; 3 long made-up join(s) to check | not run |
| 63 | Nassfeld, Mokrine (`nassfeld-mokrine`) | 164 / 28 | 7.2 | 1 run(s) drawn twice on the same ground; 4 dead-end run(s); 1 run(s) that climb more than 12 m; 2 long made-up join(s) to check | not run |
| 64 | Estació d'Esquí Baqueira-Beret (`estacio-d-esqui-baqueira-beret`) | 174 / 36 | 7.1 | 3 run(s) drawn twice on the same ground; 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check | not run |
| 65 | Hassela (`hassela`) | 23 / 8 | 7.1 | 1 lift end(s) cannot reach the rest of the map; 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check | not run |
| 66 | Cherry Peak (`cherry-peak`) | 51 / 4 | 6.5 | 2 run(s) no lift reaches; 1 run end(s) overshooting a junction; 2 long made-up join(s) to check | not run |
| 67 | La Plagne (`la-plagne`) | 361 / 87 | 6.4 | 1 run(s) drawn twice on the same ground; 3 run(s) that climb more than 12 m; 14 long made-up join(s) to check | not run |
| 68 | SkiWelt (`skiwelt`) | 442 / 80 | 6.3 | 2 dead-end run(s); 3 run(s) that climb more than 12 m; 13 long made-up join(s) to check | not run |
| 69 | Levin hiihtokeskus, Levi (`levin-hiihtokeskus-levi`) | 159 / 27 | 6.2 | 3 run(s) drawn twice on the same ground; 2 long made-up join(s) to check | not run |
| 70 | 野沢温泉スキー場, Nozawa Onsen (`nozawa-onsen`) | 64 / 17 | 6.2 | 1 lift end(s) cannot reach the rest of the map; 1 run(s) that climb more than 12 m; 2 long made-up join(s) to check | not run |
| 71 | Borovets (`borovets`) | 52 / 14 | 6.2 | 2 run(s) drawn twice on the same ground; 1 run(s) that climb more than 12 m; 12 long made-up join(s) to check | not run |
| 72 | Kampenwand (`kampenwand`) | 25 / 6 | 6.2 | 1 lift end(s) cannot reach the rest of the map; 1 run(s) that climb more than 12 m; 2 long made-up join(s) to check | not run |
| 73 | Großarltal-Dorfgastein (`groarltal-dorfgastein`) | 116 / 20 | 5.7 | 1 run(s) no lift reaches; 1 dead-end run(s); 1 run(s) that climb more than 12 m; 7 long made-up join(s) to check | not run |
| 74 | Ischgl – Samnaun (Silvretta Arena) (`silvretta-arena-ischgl-samnaun`) | 294 / 47 | 5.6 | 5 dead-end run(s); 6 long made-up join(s) to check | not run |
| 75 | Rukatunturi, Ruka (`rukatunturi-ruka`) | 107 / 24 | 5.6 | 1 run(s) no lift reaches; 1 run(s) drawn twice on the same ground; 1 loose run end(s) close to another run; 1 long made-up join(s) to check | not run |
| 76 | Beaver Creek (Arrowhead Mountain) (`beaver-creek-arrowhead-mountain`) | 286 / 25 | 5.5 | 3 dead-end run(s); 2 run(s) that climb more than 12 m; 5 long made-up join(s) to check | not run |
| 77 | Ski Juwel Alpbachtal-Wildschönau (`juwel-alpbachtal-wildschonau`) | 150 / 22 | 5.5 | 2 dead-end run(s); 3 run(s) that climb more than 12 m; 5 long made-up join(s) to check | not run |
| 78 | Trysil (`trysil`) | 188 / 39 | 5.4 | 1 run(s) no lift reaches; 1 run(s) drawn twice on the same ground; 4 long made-up join(s) to check | not run |
| 79 | Gerlitzen Alpe (`gerlitzen-alpe`) | 98 / 20 | 5.3 | 1 run(s) drawn twice on the same ground; 1 dead-end run(s); 2 run(s) that climb more than 12 m; 3 long made-up join(s) to check | not run |
| 80 | Bergbahnen Disentis (`bergbahnen-disentis`) | 83 / 12 | 5.3 | 2 run(s) drawn twice on the same ground; 1 run(s) that climb more than 12 m; 3 long made-up join(s) to check | not run |
| 81 | Macugnaga - Moro (`macugnaga-moro`) | 13 / 5 | 5.2 | 1 lift end(s) cannot reach the rest of the map; 2 long made-up join(s) to check | not run |
| 82 | Severní svahy (`severni-svahy`) | 9 / 5 | 5.2 | 1 lift end(s) cannot reach the rest of the map; 2 long made-up join(s) to check | not run |
| 83 | Breckenridge (`breckenridge`) | 263 / 35 | 5.1 | 1 run(s) drawn twice on the same ground; 1 run(s) that climb more than 12 m; 21 long made-up join(s) to check | not run |
| 84 | Poiana Brașov (`poiana-brasov`) | 40 / 8 | 5.1 | 1 run(s) drawn twice on the same ground; 2 run(s) that climb more than 12 m; 11 long made-up join(s) to check | not run |
| 85 | אתר סקי הר החרמון, Mount Hermon ski resort, Centro de esquí Monte Hermón (`mount-hermon-centro-de-esqui-monte-hermo`) | 37 / 10 | 5.1 | 2 run(s) drawn twice on the same ground; 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check | not run |
| 86 | Ski Center Lavarone (`center-lavarone`) | 21 / 16 | 5.1 | 1 lift end(s) cannot reach the rest of the map; 1 long made-up join(s) to check | not run |
| 87 | Kongsberg (`kongsberg`) | 16 / 9 | 5.1 | 1 lift end(s) cannot reach the rest of the map; 1 long made-up join(s) to check | not run |
| 88 | Obersaxen (`obersaxen`) | 208 / 19 | 5.0 | 4 dead-end run(s); 1 run end(s) overshooting a junction; 8 long made-up join(s) to check | not run |
| 89 | Panorama Mountain (`panorama-mountain`) | 171 / 10 | 5.0 | 4 run(s) that climb more than 12 m; 10 long made-up join(s) to check | not run |
| 90 | Beaver Mountain (`beaver-mountain`) | 57 / 6 | 5.0 | 1 run(s) no lift reaches; 1 dead-end run(s); 1 run(s) that climb more than 12 m | not run |
| 91 | Les Arcs (`les-arcs`) | 600 / 78 | 4.9 | 1 run(s) that climb more than 12 m; 39 long made-up join(s) to check | not run |
| 92 | Serre-Chevalier (`serre-chevalier`) | 299 / 70 | 4.8 | 2 run(s) drawn twice on the same ground; 8 long made-up join(s) to check | not run |
| 93 | Taos Ski Valley (`taos-valley`) | 170 / 14 | 4.8 | 1 run(s) drawn twice on the same ground; 2 run(s) that climb more than 12 m; 8 long made-up join(s) to check | not run |
| 94 | Brunni-Holzegg-Rotenflue (`brunni-holzegg-rotenflue`) | 35 / 9 | 4.8 | 1 run(s) no lift reaches; 1 run(s) that climb more than 12 m; 1 run end(s) overshooting a junction; 5 long made-up join(s) to check | not run |
| 95 | Mt. Bachelor (`mt-bachelor`) | 135 / 15 | 4.7 | 3 run(s) that climb more than 12 m; 17 long made-up join(s) to check | not run |
| 96 | 石打丸山スキー場, Ishiuchi Maruyama (`ishiuchi-maruyama`) | 44 / 14 | 4.7 | 2 run(s) drawn twice on the same ground; 7 long made-up join(s) to check | not run |
| 97 | Kals-Matrei (`kals-matrei`) | 146 / 15 | 4.6 | 1 run(s) drawn twice on the same ground; 1 dead-end run(s); 1 run(s) that climb more than 12 m; 6 long made-up join(s) to check | not run |
| 98 | Passo Stelvio - Stilfserjoch (`passo-stelvio-stilfserjoch`) | 40 / 8 | 4.5 | 1 run(s) drawn twice on the same ground; 2 dead-end run(s); 1 run end(s) overshooting a junction; 3 long made-up join(s) to check | not run |
| 99 | Kronplatz - Plan de Corones, Kronplatz, Plan de Corones (`kronplatz-plan-de-corones-kronplatz-plan`) | 146 / 27 | 4.5 | 3 dead-end run(s); 1 run(s) that climb more than 12 m; 5 long made-up join(s) to check | not run |
| 100 | Szczyrk Mountain (`szczyrk-mountain`) | 20 / 11 | 4.5 | 1 run(s) no lift reaches; 1 dead-end run(s); 1 run end(s) overshooting a junction; 2 long made-up join(s) to check | not run |

## The rest (score above 0)

| # | Mountain | score | What is wrong |
|---|---|---|---|
| 101 | `jasna-low-tatras` | 4.4 | 2 run(s) drawn twice on the same ground; 4 long made-up join(s) to check |
| 102 | `praz-de-lys-sommand` | 4.4 | 2 run(s) drawn twice on the same ground; 4 long made-up join(s) to check |
| 103 | `ancelle` | 4.4 | 2 run(s) drawn twice on the same ground; 4 long made-up join(s) to check |
| 104 | `hochzillertal-hochfugen` | 4.3 | 1 run(s) drawn twice on the same ground; 2 dead-end run(s); 1 run end(s) overshooting a junction; 1 long made-up join(s) to check |
| 105 | `hiihtokeskus-himosvuori` | 4.3 | 1 run(s) no lift reaches; 1 dead-end run(s); 1 run end(s) overshooting a junction; 1 long made-up join(s) to check |
| 106 | `sestriere` | 4.3 | 1 run(s) no lift reaches; 1 dead-end run(s); 3 long made-up join(s) to check |
| 107 | `garmisch-classic` | 4.3 | 1 run(s) drawn twice on the same ground; 2 run(s) that climb more than 12 m; 3 long made-up join(s) to check |
| 108 | `nakiska` | 4.3 | 2 run(s) drawn twice on the same ground; 3 long made-up join(s) to check |
| 109 | `savognin` | 4.3 | 1 run(s) drawn twice on the same ground; 2 dead-end run(s); 3 long made-up join(s) to check |
| 110 | `la-fouly` | 4.3 | 2 run(s) drawn twice on the same ground; 3 long made-up join(s) to check |
| 111 | `jakobshorn` | 4.2 | 2 dead-end run(s); 2 run(s) that climb more than 12 m; 2 long made-up join(s) to check |
| 112 | `crested-butte-mountain` | 4.1 | 2 run(s) that climb more than 12 m; 21 long made-up join(s) to check |
| 113 | `la-thuile` | 4.1 | 4 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 114 | `mt-hood-meadows` | 4.1 | 1 dead-end run(s); 2 run(s) that climb more than 12 m; 11 long made-up join(s) to check |
| 115 | `schlick-2000` | 4.1 | 2 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 116 | `melchsee-frutt` | 4.1 | 2 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 117 | `wildhaus` | 4.1 | 1 run(s) drawn twice on the same ground; 1 dead-end run(s); 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 118 | `cerro-castor` | 4.1 | 1 run(s) no lift reaches; 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 119 | `zinkenlifte-durrnberg-hallein` | 4.1 | 1 run(s) no lift reaches; 1 dead-end run(s); 1 long made-up join(s) to check |
| 120 | `dagmar` | 4.1 | 2 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 121 | `schwarzenlifte-eschach` | 4.1 | 2 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 122 | `fernie-alpine` | 4.0 | 3 run(s) that climb more than 12 m; 10 long made-up join(s) to check |
| 123 | `hafjell` | 3.8 | 1 run(s) no lift reaches; 1 run end(s) overshooting a junction; 5 long made-up join(s) to check |
| 124 | `adelboden-lenk` | 3.7 | 1 run(s) drawn twice on the same ground; 1 run(s) that climb more than 12 m; 7 long made-up join(s) to check |
| 125 | `le-grand-massif` | 3.6 | 3 run(s) that climb more than 12 m; 6 long made-up join(s) to check |
| 126 | `copper-mountain` | 3.6 | 2 run(s) that climb more than 12 m; 16 long made-up join(s) to check |
| 127 | `mount-buller` | 3.6 | 1 dead-end run(s); 2 run(s) that climb more than 12 m; 6 long made-up join(s) to check |
| 128 | `alyeska` | 3.6 | 3 run(s) that climb more than 12 m; 6 long made-up join(s) to check |
| 129 | `sinaia` | 3.6 | 1 run(s) drawn twice on the same ground; 1 run(s) that climb more than 12 m; 6 long made-up join(s) to check |
| 130 | `didveli` | 3.6 | 1 run(s) no lift reaches; 6 long made-up join(s) to check |
| 131 | `whiteface` | 3.5 | 1 run(s) drawn twice on the same ground; 1 dead-end run(s); 1 run end(s) overshooting a junction; 3 long made-up join(s) to check |
| 132 | `brighton` | 3.5 | 1 dead-end run(s); 2 run(s) that climb more than 12 m; 1 run end(s) overshooting a junction; 3 long made-up join(s) to check |
| 133 | `grindelwald-first` | 3.5 | 1 run(s) drawn twice on the same ground; 1 dead-end run(s); 5 long made-up join(s) to check |
| 134 | `gala-yuzawa-snow` | 3.5 | 1 run(s) drawn twice on the same ground; 1 run(s) that climb more than 12 m; 5 long made-up join(s) to check |
| 135 | `stevens-pass` | 3.4 | 3 run(s) that climb more than 12 m; 4 long made-up join(s) to check |
| 136 | `bormio` | 3.4 | 1 run(s) drawn twice on the same ground; 1 run(s) that climb more than 12 m; 4 long made-up join(s) to check |
| 137 | `falls-creek` | 3.4 | 3 run(s) that climb more than 12 m; 4 long made-up join(s) to check |
| 138 | `sansicario` | 3.4 | 3 dead-end run(s); 1 run end(s) overshooting a junction; 1 long made-up join(s) to check |
| 139 | `les-grands-montets` | 3.4 | 2 dead-end run(s); 1 run(s) that climb more than 12 m; 1 run end(s) overshooting a junction; 1 long made-up join(s) to check |
| 140 | `centre-de-le-relais` | 3.4 | 1 run(s) no lift reaches; 1 run end(s) overshooting a junction; 1 long made-up join(s) to check |
| 141 | `hintertuxer-gletscher` | 3.3 | 1 run(s) drawn twice on the same ground; 1 run(s) that climb more than 12 m; 3 long made-up join(s) to check |
| 142 | `sudelfeld-bayrischzell` | 3.3 | 1 run(s) drawn twice on the same ground; 1 run(s) that climb more than 12 m; 3 long made-up join(s) to check |
| 143 | `fellhorn-kanzelwand` | 3.3 | 1 run(s) drawn twice on the same ground; 1 run(s) that climb more than 12 m; 3 long made-up join(s) to check |
| 144 | `shiga-kogen-yokoteyama` | 3.3 | 1 run(s) no lift reaches; 3 long made-up join(s) to check |
| 145 | `whitefish-mountain` | 3.2 | 1 run(s) no lift reaches; 2 long made-up join(s) to check |
| 146 | `zao-onsen` | 3.2 | 1 run(s) drawn twice on the same ground; 1 run(s) that climb more than 12 m; 2 long made-up join(s) to check |
| 147 | `belvedere-col-rodella-passo-pordoi` | 3.2 | 3 dead-end run(s); 2 long made-up join(s) to check |
| 148 | `furano` | 3.2 | 1 run(s) drawn twice on the same ground; 1 run(s) that climb more than 12 m; 2 long made-up join(s) to check |
| 149 | `portillo` | 3.2 | 1 run(s) no lift reaches; 2 long made-up join(s) to check |
| 150 | `kralicak` | 3.2 | 1 run(s) no lift reaches; 2 long made-up join(s) to check |
| 151 | `saas-fee` | 3.1 | 1 run(s) drawn twice on the same ground; 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 152 | `tschiertschen` | 3.1 | 1 run(s) drawn twice on the same ground; 1 dead-end run(s); 1 long made-up join(s) to check |
| 153 | `diedamskopf` | 3.1 | 1 run(s) drawn twice on the same ground; 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 154 | `champorcher` | 3.1 | 1 run(s) drawn twice on the same ground; 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 155 | `skiarena-steibis` | 3.1 | 3 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 156 | `porters` | 3.0 | 1 run(s) no lift reaches |
| 157 | `nasfjallet` | 3.0 | 1 run(s) drawn twice on the same ground; 1 dead-end run(s) |
| 158 | `val-cenis` | 2.9 | 1 run(s) drawn twice on the same ground; 9 long made-up join(s) to check |
| 159 | `monarch-mountain` | 2.9 | 2 run(s) that climb more than 12 m; 9 long made-up join(s) to check |
| 160 | `sulden` | 2.9 | 1 dead-end run(s); 1 run(s) that climb more than 12 m; 1 run end(s) overshooting a junction; 6 long made-up join(s) to check |
| 161 | `kicking-horse` | 2.8 | 2 run(s) that climb more than 12 m; 8 long made-up join(s) to check |
| 162 | `la-rosiere` | 2.8 | 2 dead-end run(s); 1 run end(s) overshooting a junction; 5 long made-up join(s) to check |
| 163 | `solden` | 2.7 | 2 run(s) that climb more than 12 m; 7 long made-up join(s) to check |
| 164 | `courmayeur` | 2.6 | 2 run(s) that climb more than 12 m; 6 long made-up join(s) to check |
| 165 | `mission-ridge` | 2.5 | 2 run(s) that climb more than 12 m; 1 run end(s) overshooting a junction; 3 long made-up join(s) to check |
| 166 | `obergurgl-hochgurgl` | 2.5 | 1 run(s) drawn twice on the same ground; 5 long made-up join(s) to check |
| 167 | `bukowina` | 2.5 | 2 run(s) that climb more than 12 m; 5 long made-up join(s) to check |
| 168 | `thredbo` | 2.5 | 1 run(s) drawn twice on the same ground; 5 long made-up join(s) to check |
| 169 | `greek-peak-mountain` | 2.5 | 1 run(s) drawn twice on the same ground; 5 long made-up join(s) to check |
| 170 | `tamarack` | 2.5 | 1 dead-end run(s); 1 run(s) that climb more than 12 m; 1 run end(s) overshooting a junction; 2 long made-up join(s) to check |
| 171 | `peyragudes` | 2.5 | 2 dead-end run(s); 1 run end(s) overshooting a junction; 2 long made-up join(s) to check |
| 172 | `sonnenkopf` | 2.5 | 1 dead-end run(s); 1 run(s) that climb more than 12 m; 1 run end(s) overshooting a junction; 2 long made-up join(s) to check |
| 173 | `winter-park` | 2.4 | 1 run(s) that climb more than 12 m; 14 long made-up join(s) to check |
| 174 | `bridger-bowl` | 2.4 | 1 run(s) that climb more than 12 m; 14 long made-up join(s) to check |
| 175 | `obertauern` | 2.4 | 1 run(s) drawn twice on the same ground; 4 long made-up join(s) to check |
| 176 | `mount-hotham` | 2.4 | 2 run(s) that climb more than 12 m; 4 long made-up join(s) to check |
| 177 | `red-mountain` | 2.4 | 2 run(s) that climb more than 12 m; 4 long made-up join(s) to check |
| 178 | `steinplatte-winklmoosalm` | 2.4 | 2 run(s) that climb more than 12 m; 4 long made-up join(s) to check |
| 179 | `romme-alpin` | 2.4 | 1 run(s) drawn twice on the same ground; 4 long made-up join(s) to check |
| 180 | `hakuba-happo-one` | 2.4 | 2 run(s) that climb more than 12 m; 4 long made-up join(s) to check |
| 181 | `schonried-saanenmoser-zweisimmen-st-step` | 2.4 | 1 dead-end run(s); 1 run(s) that climb more than 12 m; 1 run end(s) overshooting a junction; 1 long made-up join(s) to check |
| 182 | `mount-bohemia` | 2.3 | 1 dead-end run(s); 1 run(s) that climb more than 12 m; 3 long made-up join(s) to check |
| 183 | `mont-tremblant-mont-tremblant` | 2.3 | 1 run(s) drawn twice on the same ground; 3 long made-up join(s) to check |
| 184 | `pizol` | 2.3 | 2 run(s) that climb more than 12 m; 3 long made-up join(s) to check |
| 185 | `brandnertal-brand-burserberg` | 2.3 | 2 run(s) that climb more than 12 m; 3 long made-up join(s) to check |
| 186 | `brigels-waltensburg-andiast-brigels-walt` | 2.3 | 2 dead-end run(s); 3 long made-up join(s) to check |
| 187 | `garceau` | 2.3 | 1 run(s) drawn twice on the same ground; 3 long made-up join(s) to check |
| 188 | `rifflsee` | 2.3 | 1 run(s) drawn twice on the same ground; 3 long made-up join(s) to check |
| 189 | `platak` | 2.3 | 1 run(s) drawn twice on the same ground; 3 long made-up join(s) to check |
| 190 | `hallingskarvet-skisenter` | 2.3 | 2 run(s) that climb more than 12 m; 3 long made-up join(s) to check |
| 191 | `javorovy-vrch` | 2.3 | 1 run(s) drawn twice on the same ground; 3 long made-up join(s) to check |
| 192 | `mystery-mountain-winter-park` | 2.2 | 1 run(s) drawn twice on the same ground; 1 run end(s) overshooting a junction |
| 193 | `sugarloaf` | 2.2 | 1 run(s) that climb more than 12 m; 12 long made-up join(s) to check |
| 194 | `le-sauze-1400-le-super-sauze-1700` | 2.2 | 2 run(s) that climb more than 12 m; 2 long made-up join(s) to check |
| 195 | `revelstoke-mountain` | 2.2 | 1 run(s) that climb more than 12 m; 12 long made-up join(s) to check |
| 196 | `roc-d-enfer` | 2.2 | 1 run(s) drawn twice on the same ground; 2 long made-up join(s) to check |
| 197 | `kirkwood-mountain` | 2.2 | 1 run(s) that climb more than 12 m; 12 long made-up join(s) to check |
| 198 | `holiday-valley` | 2.2 | 1 run(s) drawn twice on the same ground; 2 long made-up join(s) to check |
| 199 | `skeikampen` | 2.2 | 1 run(s) drawn twice on the same ground; 2 long made-up join(s) to check |
| 200 | `vemdalsskalet` | 2.2 | 1 run(s) drawn twice on the same ground; 2 long made-up join(s) to check |
| 201 | `leukerbad-torrent` | 2.2 | 1 dead-end run(s); 1 run(s) that climb more than 12 m; 2 long made-up join(s) to check |
| 202 | `hundle-thalkirchdorf` | 2.2 | 2 run(s) that climb more than 12 m; 2 long made-up join(s) to check |
| 203 | `lelex` | 2.2 | 1 run(s) drawn twice on the same ground; 2 long made-up join(s) to check |
| 204 | `estacio-d-esqui-i-muntanya-vallter-2000` | 2.2 | 1 dead-end run(s); 1 run(s) that climb more than 12 m; 2 long made-up join(s) to check |
| 205 | `kandersteg` | 2.2 | 1 run(s) drawn twice on the same ground; 2 long made-up join(s) to check |
| 206 | `bergbahnen-werfenweng` | 2.2 | 1 dead-end run(s); 1 run(s) that climb more than 12 m; 2 long made-up join(s) to check |
| 207 | `horseshoe-valley` | 2.2 | 1 run(s) drawn twice on the same ground; 2 long made-up join(s) to check |
| 208 | `centar-ravna-planina-pale-center-ravna-p` | 2.2 | 1 run(s) drawn twice on the same ground; 2 long made-up join(s) to check |
| 209 | `kubinska-hola` | 2.2 | 1 run(s) drawn twice on the same ground; 2 long made-up join(s) to check |
| 210 | `3-5-3-5-pigadia` | 2.2 | 2 run(s) that climb more than 12 m; 2 long made-up join(s) to check |
| 211 | `rabbit-hill-snow` | 2.2 | 1 run(s) drawn twice on the same ground; 2 long made-up join(s) to check |
| 212 | `aspen-mountain` | 2.1 | 1 dead-end run(s); 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 213 | `bogus-basin-mountain-recreation` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 214 | `homewood` | 2.1 | 2 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 215 | `latemar-dolomites` | 2.1 | 1 dead-end run(s); 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 216 | `kaprun-kitzsteinhorn-maiskogel` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 217 | `mount-sunapee` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 218 | `mt-norquay` | 2.1 | 1 dead-end run(s); 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 219 | `kreischberg` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 220 | `balderschwang-hochschelpen-riedberger-ho` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 221 | `sipapu-and-summer` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 222 | `st-johann-in-tirol` | 2.1 | 2 dead-end run(s); 1 long made-up join(s) to check |
| 223 | `niederau-wildschonau` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 224 | `splugen-tambo` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 225 | `boyne-highlands` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 226 | `crabbe-mountain` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 227 | `welch-village` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 228 | `deer-mountain-village` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 229 | `afton-alps` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 230 | `sainte-foy-tarentaise` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 231 | `big-powderhorn-mountain` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 232 | `canaan-valley-west-virginia-231b2f` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 233 | `brunnalm-st-jakob` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 234 | `balme-vallorcine` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 235 | `blue-mountain-pennsylvania` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 236 | `hochkossen-unterberghorn` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 237 | `mont-gabriel` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 238 | `changbaishan-international` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 239 | `caberfae-peaks` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 240 | `pallas-hiihtokeskus-pallas` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 241 | `vallee-bleue` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 242 | `belle-neige` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 243 | `skiareal-plesivec` | 2.1 | 2 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 244 | `spieljoch-fugen` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 245 | `resort-bogovinje-municipality` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 246 | `buena-vista` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 247 | `laajavuori` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 248 | `anilio-metsovo` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 249 | `hida-nagareha` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 250 | `siarena-vibe-park` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 251 | `aeschiallmend` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 252 | `otis-ridge` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 253 | `skilift-altenberg` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 254 | `adatara-kogen` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 255 | `malenovice` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 256 | `stacja-narciarska-laskowa-kamionna` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 257 | `mount-gull` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 258 | `resort-sichuan-4bed4a` | 2.1 | 2 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 259 | `crystal-ridge-rock-snowpark` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 260 | `sachty` | 2.1 | 1 run(s) drawn twice on the same ground; 1 long made-up join(s) to check |
| 261 | `heavenly` | 2.0 | 1 run(s) that climb more than 12 m; 10 long made-up join(s) to check |
| 262 | `okemo` | 2.0 | 1 dead-end run(s); 10 long made-up join(s) to check |
| 263 | `big-white` | 2.0 | 1 run(s) that climb more than 12 m; 10 long made-up join(s) to check |
| 264 | `resort-xinjiang-uyghur-6230ab` | 2.0 | 2 run(s) that climb more than 12 m |
| 265 | `snow-ridge` | 2.0 | 1 run(s) drawn twice on the same ground |
| 266 | `crevoux` | 2.0 | 1 dead-end run(s); 1 run(s) that climb more than 12 m |
| 267 | `huff-hills` | 2.0 | 1 run(s) drawn twice on the same ground |
| 268 | `mount-pleasant-of-edinboro` | 2.0 | 1 run(s) drawn twice on the same ground |
| 269 | `tylicz` | 2.0 | 1 run(s) drawn twice on the same ground |
| 270 | `skizentrum-pfronten` | 2.0 | 1 run(s) drawn twice on the same ground |
| 271 | `altay-alps` | 2.0 | 2 run(s) that climb more than 12 m |
| 272 | `val-gardena-groden-gherdeina` | 1.9 | 1 run(s) that climb more than 12 m; 9 long made-up join(s) to check |
| 273 | `loveland-basin` | 1.9 | 1 run(s) that climb more than 12 m; 9 long made-up join(s) to check |
| 274 | `puy-saint-vincent` | 1.9 | 1 dead-end run(s); 9 long made-up join(s) to check |
| 275 | `stratton` | 1.9 | 1 dead-end run(s); 1 run end(s) overshooting a junction; 6 long made-up join(s) to check |
| 276 | `aspen-highlands` | 1.8 | 18 long made-up join(s) to check |
| 277 | `metabief-mont-d-or` | 1.8 | 1 dead-end run(s); 1 run end(s) overshooting a junction; 5 long made-up join(s) to check |
| 278 | `pralognan-la-vanoise` | 1.7 | 1 run(s) that climb more than 12 m; 7 long made-up join(s) to check |
| 279 | `les-sybelles` | 1.6 | 1 dead-end run(s); 6 long made-up join(s) to check |
| 280 | `oppdal-skisenter` | 1.6 | 1 run(s) that climb more than 12 m; 6 long made-up join(s) to check |
| 281 | `gorny-vozdukh-mountain-air` | 1.6 | 1 run(s) that climb more than 12 m; 6 long made-up join(s) to check |
| 282 | `galtur` | 1.6 | 1 dead-end run(s); 1 run end(s) overshooting a junction; 3 long made-up join(s) to check |
| 283 | `kittelfjall` | 1.6 | 1 dead-end run(s); 1 run end(s) overshooting a junction; 3 long made-up join(s) to check |
| 284 | `galsterberg` | 1.6 | 1 dead-end run(s); 1 run end(s) overshooting a junction; 3 long made-up join(s) to check |
| 285 | `saddleback` | 1.5 | 1 run(s) that climb more than 12 m; 5 long made-up join(s) to check |
| 286 | `skiareal-klinovec` | 1.5 | 1 run(s) that climb more than 12 m; 5 long made-up join(s) to check |
| 287 | `hauser-kaibling` | 1.5 | 1 run(s) that climb more than 12 m; 5 long made-up join(s) to check |
| 288 | `bansko` | 1.5 | 1 run(s) that climb more than 12 m; 5 long made-up join(s) to check |
| 289 | `scopello-alpe-di-mera` | 1.5 | 1 dead-end run(s); 5 long made-up join(s) to check |
| 290 | `pamporovo` | 1.5 | 1 run(s) that climb more than 12 m; 5 long made-up join(s) to check |
| 291 | `saariselka-laskuttelukeskus-sport-saaris` | 1.4 | 1 dead-end run(s); 1 run end(s) overshooting a junction; 2 long made-up join(s) to check |
| 292 | `silver-star-mountain` | 1.4 | 1 dead-end run(s); 4 long made-up join(s) to check |
| 293 | `estacion-de-esqui-y-montana-de-sierra-ne` | 1.4 | 1 run(s) that climb more than 12 m; 4 long made-up join(s) to check |
| 294 | `aspen-snowmass` | 1.4 | 1 run(s) that climb more than 12 m; 4 long made-up join(s) to check |
| 295 | `hemsedal-skisenter` | 1.4 | 1 dead-end run(s); 4 long made-up join(s) to check |
| 296 | `49-north-mountain` | 1.4 | 1 run(s) that climb more than 12 m; 4 long made-up join(s) to check |
| 297 | `branas` | 1.4 | 1 run(s) that climb more than 12 m; 4 long made-up join(s) to check |
| 298 | `brian-head` | 1.4 | 1 run(s) that climb more than 12 m; 4 long made-up join(s) to check |
| 299 | `kimberley-alpine` | 1.4 | 1 run(s) that climb more than 12 m; 4 long made-up join(s) to check |
| 300 | `queyras-haut-guil-abries` | 1.4 | 1 run(s) that climb more than 12 m; 4 long made-up join(s) to check |
| 301 | `golm` | 1.4 | 1 dead-end run(s); 4 long made-up join(s) to check |
| 302 | `coronet-peak` | 1.4 | 1 run(s) that climb more than 12 m; 4 long made-up join(s) to check |
| 303 | `fageralm` | 1.4 | 1 run(s) that climb more than 12 m; 4 long made-up join(s) to check |
| 304 | `dombay` | 1.4 | 1 run(s) that climb more than 12 m; 4 long made-up join(s) to check |
| 305 | `artesina` | 1.4 | 1 dead-end run(s); 1 run end(s) overshooting a junction; 1 long made-up join(s) to check |
| 306 | `mt-baldy-family` | 1.4 | 1 dead-end run(s); 1 run end(s) overshooting a junction; 1 long made-up join(s) to check |
| 307 | `hudson-bay-mountain` | 1.4 | 1 dead-end run(s); 1 run end(s) overshooting a junction; 1 long made-up join(s) to check |
| 308 | `queyras-ceillac` | 1.4 | 1 dead-end run(s); 1 run end(s) overshooting a junction; 1 long made-up join(s) to check |
| 309 | `vail` | 1.3 | 1 run(s) that climb more than 12 m; 3 long made-up join(s) to check |
| 310 | `lake-louise` | 1.3 | 1 run(s) that climb more than 12 m; 3 long made-up join(s) to check |
| 311 | `stowe` | 1.3 | 1 dead-end run(s); 3 long made-up join(s) to check |
| 312 | `mount-rose-tahoe` | 1.3 | 1 run(s) that climb more than 12 m; 3 long made-up join(s) to check |
| 313 | `mt-hood-skibowl` | 1.3 | 1 run(s) that climb more than 12 m; 3 long made-up join(s) to check |
| 314 | `la-norma` | 1.3 | 1 run(s) that climb more than 12 m; 3 long made-up join(s) to check |
| 315 | `pajarito-mountain` | 1.3 | 1 run(s) that climb more than 12 m; 3 long made-up join(s) to check |
| 316 | `hemavan` | 1.3 | 1 dead-end run(s); 3 long made-up join(s) to check |
| 317 | `alpe-cermis` | 1.3 | 1 run(s) that climb more than 12 m; 3 long made-up join(s) to check |
| 318 | `nordic-valley-wolf-mountain` | 1.3 | 1 run(s) that climb more than 12 m; 3 long made-up join(s) to check |
| 319 | `damuls-mellau` | 1.2 | 1 run(s) that climb more than 12 m; 2 long made-up join(s) to check |
| 320 | `brundage` | 1.2 | 1 run(s) that climb more than 12 m; 2 long made-up join(s) to check |
| 321 | `scuol-motta-naluns` | 1.2 | 1 run(s) that climb more than 12 m; 2 long made-up join(s) to check |
| 322 | `alpe-lusia` | 1.2 | 1 dead-end run(s); 2 long made-up join(s) to check |
| 323 | `monte-pora` | 1.2 | 1 dead-end run(s); 2 long made-up join(s) to check |
| 324 | `saas-grund` | 1.2 | 1 dead-end run(s); 2 long made-up join(s) to check |
| 325 | `nevis-range` | 1.2 | 1 run(s) that climb more than 12 m; 2 long made-up join(s) to check |
| 326 | `bluewood` | 1.2 | 1 run(s) that climb more than 12 m; 2 long made-up join(s) to check |
| 327 | `sasquatch-mountain` | 1.2 | 1 run(s) that climb more than 12 m; 2 long made-up join(s) to check |
| 328 | `krvavec` | 1.2 | 1 run(s) that climb more than 12 m; 2 long made-up join(s) to check |
| 329 | `janske-lazne-cerna-hora` | 1.2 | 1 run(s) that climb more than 12 m; 2 long made-up join(s) to check |
| 330 | `ifen` | 1.2 | 1 run(s) that climb more than 12 m; 2 long made-up join(s) to check |
| 331 | `dundret-gallivare` | 1.2 | 1 dead-end run(s); 2 long made-up join(s) to check |
| 332 | `cari` | 1.2 | 1 run(s) that climb more than 12 m; 2 long made-up join(s) to check |
| 333 | `unterberg` | 1.2 | 1 dead-end run(s); 2 long made-up join(s) to check |
| 334 | `heutal` | 1.2 | 1 run(s) that climb more than 12 m; 2 long made-up join(s) to check |
| 335 | `rothwald` | 1.2 | 1 run(s) that climb more than 12 m; 2 long made-up join(s) to check |
| 336 | `adelboden-tschentenalp` | 1.2 | 1 run(s) that climb more than 12 m; 2 long made-up join(s) to check |
| 337 | `sun-valley-bald-mountain` | 1.1 | 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 338 | `kappl` | 1.1 | 1 dead-end run(s); 1 long made-up join(s) to check |
| 339 | `northstar-at-tahoe` | 1.1 | 1 dead-end run(s); 1 long made-up join(s) to check |
| 340 | `great-divide` | 1.1 | 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 341 | `tarvisio-tarvis` | 1.1 | 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 342 | `katschberg-aineck` | 1.1 | 1 dead-end run(s); 1 long made-up join(s) to check |
| 343 | `corvatsch-furtschellas` | 1.1 | 1 dead-end run(s); 1 long made-up join(s) to check |
| 344 | `aussois` | 1.1 | 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 345 | `kasberg-grunau-almtal` | 1.1 | 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 346 | `heuberg-arena-walmendingerhorn` | 1.1 | 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 347 | `auron` | 1.1 | 1 dead-end run(s); 1 long made-up join(s) to check |
| 348 | `meiringen-hasliberg` | 1.1 | 1 dead-end run(s); 1 long made-up join(s) to check |
| 349 | `montagnes-de-lans` | 1.1 | 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 350 | `apache` | 1.1 | 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 351 | `kaunertaler-gletscher` | 1.1 | 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 352 | `sahoro` | 1.1 | 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 353 | `hornerbahn-bolsterlang` | 1.1 | 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 354 | `klovsjo-storhogna` | 1.1 | 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 355 | `gausta-skisenter` | 1.1 | 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 356 | `lagazuoi-5-torri` | 1.1 | 1 dead-end run(s); 1 long made-up join(s) to check |
| 357 | `le-valinouet` | 1.1 | 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 358 | `gstaad-saanen-rougemont` | 1.1 | 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 359 | `feuerkogel` | 1.1 | 1 dead-end run(s); 1 long made-up join(s) to check |
| 360 | `corralco` | 1.1 | 1 dead-end run(s); 1 long made-up join(s) to check |
| 361 | `mont-ste-marie` | 1.1 | 1 dead-end run(s); 1 long made-up join(s) to check |
| 362 | `kolasin-1450-kolasin-1450-rezort-1450` | 1.1 | 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 363 | `kolasin-1600` | 1.1 | 1 dead-end run(s); 1 long made-up join(s) to check |
| 364 | `fairmont-hot-springs` | 1.1 | 1 dead-end run(s); 1 long made-up join(s) to check |
| 365 | `grandeco-snow` | 1.1 | 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 366 | `sugadaira-taro` | 1.1 | 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 367 | `itoigawa-seaside-valley` | 1.1 | 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 368 | `resort-shanxi` | 1.1 | 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 369 | `wakasa-hyonosen-wakasa-hyonosen-suki-ba` | 1.1 | 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 370 | `aizukogen-nango` | 1.1 | 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 371 | `scistica-zum-zeri` | 1.1 | 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 372 | `minakami-kogen` | 1.1 | 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 373 | `minenohara-kogen` | 1.1 | 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 374 | `sam-hakusan-ichirino` | 1.1 | 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 375 | `charmey` | 1.1 | 1 run(s) that climb more than 12 m; 1 long made-up join(s) to check |
| 376 | `manning-park` | 1.0 | 1 run(s) that climb more than 12 m |
| 377 | `engstingen` | 1.0 | 1 run(s) that climb more than 12 m |
| 378 | `elatohori` | 1.0 | 1 run(s) that climb more than 12 m |
| 379 | `grand-targhee` | 1.0 | 1 run end(s) overshooting a junction; 7 long made-up join(s) to check |
| 380 | `super-besse` | 0.9 | 9 long made-up join(s) to check |
| 381 | `silver-mountain` | 0.9 | 9 long made-up join(s) to check |
| 382 | `grachen` | 0.9 | 1 run end(s) overshooting a junction; 6 long made-up join(s) to check |
| 383 | `center-kopaonik` | 0.8 | 8 long made-up join(s) to check |
| 384 | `marmot-basin` | 0.8 | 8 long made-up join(s) to check |
| 385 | `le-lioran` | 0.8 | 8 long made-up join(s) to check |
| 386 | `valberg` | 0.8 | 8 long made-up join(s) to check |
| 387 | `timberline-lodge` | 0.8 | 8 long made-up join(s) to check |
| 388 | `mayrhofen-hippach` | 0.7 | 7 long made-up join(s) to check |
| 389 | `galibier-thabor` | 0.7 | 7 long made-up join(s) to check |
| 390 | `chamrousse-isere-13e89a` | 0.7 | 7 long made-up join(s) to check |
| 391 | `sugar-bowl` | 0.7 | 7 long made-up join(s) to check |
| 392 | `les-7-laux` | 0.7 | 7 long made-up join(s) to check |
| 393 | `belleayre-mountain-center` | 0.7 | 7 long made-up join(s) to check |
| 394 | `killington` | 0.6 | 6 long made-up join(s) to check |
| 395 | `alta-badia` | 0.6 | 6 long made-up join(s) to check |
| 396 | `schweitzer-mountain` | 0.6 | 6 long made-up join(s) to check |
| 397 | `civetta` | 0.6 | 6 long made-up join(s) to check |
| 398 | `hinterstoder` | 0.6 | 6 long made-up join(s) to check |
| 399 | `cranmore-mountain` | 0.6 | 6 long made-up join(s) to check |
| 400 | `guzet-neige` | 0.6 | 6 long made-up join(s) to check |
| 401 | `muntele-mic` | 0.6 | 6 long made-up join(s) to check |
| 402 | `schwemmalm` | 0.6 | 6 long made-up join(s) to check |
| 403 | `angel-fire` | 0.5 | 5 long made-up join(s) to check |
| 404 | `sundance` | 0.5 | 5 long made-up join(s) to check |
| 405 | `leysin` | 0.5 | 5 long made-up join(s) to check |
| 406 | `hirmentaz-les-haberes` | 0.5 | 5 long made-up join(s) to check |
| 407 | `le-collet-d-allevard` | 0.5 | 5 long made-up join(s) to check |
| 408 | `bellwald` | 0.5 | 5 long made-up join(s) to check |
| 409 | `chapelco` | 0.5 | 5 long made-up join(s) to check |
| 410 | `estacio-d-esqui-de-port-aine` | 0.5 | 5 long made-up join(s) to check |
| 411 | `powder-king-mountain` | 0.5 | 5 long made-up join(s) to check |
| 412 | `alpental` | 0.5 | 5 long made-up join(s) to check |
| 413 | `czarna-gora` | 0.5 | 5 long made-up join(s) to check |
| 414 | `shiga-kogen-nishidateyama` | 0.5 | 1 run end(s) overshooting a junction; 2 long made-up join(s) to check |
| 415 | `steamboat` | 0.4 | 4 long made-up join(s) to check |
| 416 | `foret-blanche-vars-risoul` | 0.4 | 4 long made-up join(s) to check |
| 417 | `castle-mountain` | 0.4 | 4 long made-up join(s) to check |
| 418 | `purgatory` | 0.4 | 4 long made-up join(s) to check |
| 419 | `le-grand-bornand` | 0.4 | 4 long made-up join(s) to check |
| 420 | `la-parva` | 0.4 | 4 long made-up join(s) to check |
| 421 | `folgarida-marilleva` | 0.4 | 4 long made-up join(s) to check |
| 422 | `see` | 0.4 | 4 long made-up join(s) to check |
| 423 | `red-river` | 0.4 | 4 long made-up join(s) to check |
| 424 | `les-angles-els-angles` | 0.4 | 4 long made-up join(s) to check |
| 425 | `dodge-ridge` | 0.4 | 4 long made-up join(s) to check |
| 426 | `thollon-les-memises` | 0.4 | 4 long made-up join(s) to check |
| 427 | `mt-baker` | 0.4 | 4 long made-up join(s) to check |
| 428 | `chabanon` | 0.4 | 4 long made-up join(s) to check |
| 429 | `arizona-snowbowl` | 0.4 | 4 long made-up join(s) to check |
| 430 | `wildcat-mountain` | 0.4 | 4 long made-up join(s) to check |
| 431 | `sierra-at-tahoe` | 0.4 | 4 long made-up join(s) to check |
| 432 | `buttermilk` | 0.4 | 4 long made-up join(s) to check |
| 433 | `catamount` | 0.4 | 4 long made-up join(s) to check |
| 434 | `espace-cambre-d-aze` | 0.4 | 4 long made-up join(s) to check |
| 435 | `nub-s-nob` | 0.4 | 4 long made-up join(s) to check |
| 436 | `glencoe-mountain` | 0.4 | 4 long made-up join(s) to check |
| 437 | `todtnauberg` | 0.4 | 4 long made-up join(s) to check |
| 438 | `saas-almagell-furggstalden-heidbodme` | 0.4 | 4 long made-up join(s) to check |
| 439 | `ordino-arcalis` | 0.4 | 4 long made-up join(s) to check |
| 440 | `gressoney-saint-jean` | 0.4 | 4 long made-up join(s) to check |
| 441 | `l-audibergue` | 0.4 | 4 long made-up join(s) to check |
| 442 | `sureanu` | 0.4 | 4 long made-up join(s) to check |
| 443 | `les-marecottes` | 0.4 | 4 long made-up join(s) to check |
| 444 | `hakuba-cortina` | 0.4 | 4 long made-up join(s) to check |
| 445 | `mont-saxonnex` | 0.4 | 4 long made-up join(s) to check |
| 446 | `martinske-hole-zilina-065bb4` | 0.4 | 4 long made-up join(s) to check |
| 447 | `wispile-gstaad` | 0.4 | 4 long made-up join(s) to check |
| 448 | `borgafjallbackarna` | 0.4 | 4 long made-up join(s) to check |
| 449 | `hakodate-nanae-snowpark` | 0.4 | 4 long made-up join(s) to check |
| 450 | `owani-onsen-international` | 0.4 | 4 long made-up join(s) to check |
| 451 | `sjusjen-skisenter` | 0.4 | 4 long made-up join(s) to check |
| 452 | `san-vigilio` | 0.4 | 4 long made-up join(s) to check |
| 453 | `la-clusaz` | 0.3 | 3 long made-up join(s) to check |
| 454 | `aprica` | 0.3 | 3 long made-up join(s) to check |
| 455 | `gore-mountain` | 0.3 | 3 long made-up join(s) to check |
| 456 | `mount-snow` | 0.3 | 3 long made-up join(s) to check |
| 457 | `cannon-mountain` | 0.3 | 3 long made-up join(s) to check |
| 458 | `ponte-di-legno-passo-tonale` | 0.3 | 3 long made-up join(s) to check |
| 459 | `mont-sutton` | 0.3 | 3 long made-up join(s) to check |
| 460 | `valfrejus` | 0.3 | 3 long made-up join(s) to check |
| 461 | `les-orres` | 0.3 | 3 long made-up join(s) to check |
| 462 | `font-romeu-pyrenees-2000-font-romeu` | 0.3 | 3 long made-up join(s) to check |
| 463 | `les-karellis` | 0.3 | 3 long made-up join(s) to check |
| 464 | `mt-spokane` | 0.3 | 3 long made-up join(s) to check |
| 465 | `bernex` | 0.3 | 3 long made-up join(s) to check |
| 466 | `gunstock-recreation` | 0.3 | 3 long made-up join(s) to check |
| 467 | `malbun` | 0.3 | 3 long made-up join(s) to check |
| 468 | `montana-snowbowl` | 0.3 | 3 long made-up join(s) to check |
| 469 | `brevent-flegere-chamonix` | 0.3 | 3 long made-up join(s) to check |
| 470 | `stoten-i-salen` | 0.3 | 3 long made-up join(s) to check |
| 471 | `blue-mountain-ontario` | 0.3 | 3 long made-up join(s) to check |
| 472 | `voss-fjellheisar` | 0.3 | 3 long made-up join(s) to check |
| 473 | `klappen` | 0.3 | 3 long made-up join(s) to check |
| 474 | `madarao-kogen-mountain` | 0.3 | 3 long made-up join(s) to check |
| 475 | `whitecap-mountain` | 0.3 | 3 long made-up join(s) to check |
| 476 | `hundfjallet` | 0.3 | 3 long made-up join(s) to check |
| 477 | `snow-king-mountain` | 0.3 | 3 long made-up join(s) to check |
| 478 | `cerro-bayo` | 0.3 | 3 long made-up join(s) to check |
| 479 | `skimore-oslo` | 0.3 | 3 long made-up join(s) to check |
| 480 | `crevacol` | 0.3 | 3 long made-up join(s) to check |
| 481 | `mountain-creek` | 0.3 | 3 long made-up join(s) to check |
| 482 | `ovronnaz` | 0.3 | 3 long made-up join(s) to check |
| 483 | `elsigenalp` | 0.3 | 3 long made-up join(s) to check |
| 484 | `spitzingsee-tegernsee` | 0.3 | 3 long made-up join(s) to check |
| 485 | `snow-summit` | 0.3 | 3 long made-up join(s) to check |
| 486 | `camelback-mountain` | 0.3 | 3 long made-up join(s) to check |
| 487 | `strandafjellet-skisenter` | 0.3 | 3 long made-up join(s) to check |
| 488 | `lofsdalen` | 0.3 | 3 long made-up join(s) to check |
| 489 | `weisee-gletscherwelt` | 0.3 | 3 long made-up join(s) to check |
| 490 | `cima-piazzi-san-colombano` | 0.3 | 3 long made-up join(s) to check |
| 491 | `betelberg` | 0.3 | 3 long made-up join(s) to check |
| 492 | `herlikovice` | 0.3 | 3 long made-up join(s) to check |
| 493 | `reallon` | 0.3 | 3 long made-up join(s) to check |
| 494 | `diamond-peak` | 0.3 | 3 long made-up join(s) to check |
| 495 | `white-pine` | 0.3 | 3 long made-up join(s) to check |
| 496 | `calabogie-peaks` | 0.3 | 3 long made-up join(s) to check |
| 497 | `storlien` | 0.3 | 3 long made-up join(s) to check |
| 498 | `val-d-aveto` | 0.3 | 3 long made-up join(s) to check |
| 499 | `madrisa` | 0.3 | 3 long made-up join(s) to check |
| 500 | `ofterschwang-gunzesried` | 0.3 | 3 long made-up join(s) to check |
| 501 | `saint-leger-les-melezes` | 0.3 | 3 long made-up join(s) to check |
| 502 | `centre-vorlage` | 0.3 | 3 long made-up join(s) to check |
| 503 | `visperterminen` | 0.3 | 3 long made-up join(s) to check |
| 504 | `familienparadies-kranzberg` | 0.3 | 3 long made-up join(s) to check |
| 505 | `strbske-pleso` | 0.3 | 3 long made-up join(s) to check |
| 506 | `edsasdalen` | 0.3 | 3 long made-up join(s) to check |
| 507 | `karpacz-arena` | 0.3 | 3 long made-up join(s) to check |
| 508 | `togari-onsen` | 0.3 | 3 long made-up join(s) to check |
| 509 | `amihari-onsen` | 0.3 | 3 long made-up join(s) to check |
| 510 | `laye` | 0.3 | 3 long made-up join(s) to check |
| 511 | `shirakaba-kogen-kokusai` | 0.3 | 3 long made-up join(s) to check |
| 512 | `hakusan-senjo-onsen-seymour` | 0.3 | 3 long made-up join(s) to check |
| 513 | `rucaski` | 0.3 | 3 long made-up join(s) to check |
| 514 | `pontechianale` | 0.3 | 3 long made-up join(s) to check |
| 515 | `resort-udmurt` | 0.3 | 3 long made-up join(s) to check |
| 516 | `troms-alpinpark` | 0.3 | 3 long made-up join(s) to check |
| 517 | `niseko-united` | 0.2 | 2 long made-up join(s) to check |
| 518 | `sugarbush` | 0.2 | 2 long made-up join(s) to check |
| 519 | `sunday-river` | 0.2 | 2 long made-up join(s) to check |
| 520 | `bromont-montagne-d-experience` | 0.2 | 2 long made-up join(s) to check |
| 521 | `smugglers-notch` | 0.2 | 2 long made-up join(s) to check |
| 522 | `three-summits` | 0.2 | 2 long made-up join(s) to check |
| 523 | `skiregion-dachstein-west` | 0.2 | 2 long made-up join(s) to check |
| 524 | `cypress-mountain` | 0.2 | 2 long made-up join(s) to check |
| 525 | `santa-fe-santa-fe-q38555` | 0.2 | 2 long made-up join(s) to check |
| 526 | `elm` | 0.2 | 2 long made-up join(s) to check |
| 527 | `loon` | 0.2 | 2 long made-up join(s) to check |
| 528 | `yllas-akaslompolo` | 0.2 | 2 long made-up join(s) to check |
| 529 | `kvitfjell` | 0.2 | 2 long made-up join(s) to check |
| 530 | `pico-mountain` | 0.2 | 2 long made-up join(s) to check |
| 531 | `zieleniec` | 0.2 | 2 long made-up join(s) to check |
| 532 | `waterville-valley` | 0.2 | 2 long made-up join(s) to check |
| 533 | `arabba` | 0.2 | 2 long made-up join(s) to check |
| 534 | `hunter-mountain` | 0.2 | 2 long made-up join(s) to check |
| 535 | `burke` | 0.2 | 2 long made-up join(s) to check |
| 536 | `folgaria-sciistica-folgaria` | 0.2 | 2 long made-up join(s) to check |
| 537 | `hochoetz` | 0.2 | 2 long made-up join(s) to check |
| 538 | `beidahu` | 0.2 | 2 long made-up join(s) to check |
| 539 | `gargellen` | 0.2 | 2 long made-up join(s) to check |
| 540 | `white-pass` | 0.2 | 2 long made-up join(s) to check |
| 541 | `zoncolan-concolan` | 0.2 | 2 long made-up join(s) to check |
| 542 | `ragged` | 0.2 | 2 long made-up join(s) to check |
| 543 | `gerardmer` | 0.2 | 2 long made-up join(s) to check |
| 544 | `paganella-sciistica-andalo-fai-della-pag` | 0.2 | 2 long made-up join(s) to check |
| 545 | `hochzeiger` | 0.2 | 2 long made-up join(s) to check |
| 546 | `whakapapa` | 0.2 | 2 long made-up join(s) to check |
| 547 | `crystal-mountain-michigan` | 0.2 | 2 long made-up join(s) to check |
| 548 | `lachtal` | 0.2 | 2 long made-up join(s) to check |
| 549 | `grouse-mountain` | 0.2 | 2 long made-up join(s) to check |
| 550 | `forni-di-sopra` | 0.2 | 2 long made-up join(s) to check |
| 551 | `kelly-canyon` | 0.2 | 2 long made-up join(s) to check |
| 552 | `mount-ashland` | 0.2 | 2 long made-up join(s) to check |
| 553 | `piani-di-bobbio-valtorta-skiarea` | 0.2 | 2 long made-up join(s) to check |
| 554 | `reiteralm` | 0.2 | 2 long made-up join(s) to check |
| 555 | `bardonecchia` | 0.2 | 2 long made-up join(s) to check |
| 556 | `tanndalen` | 0.2 | 2 long made-up join(s) to check |
| 557 | `kamui-links` | 0.2 | 2 long made-up join(s) to check |
| 558 | `hoodoo` | 0.2 | 2 long made-up join(s) to check |
| 559 | `bydalsfjallen` | 0.2 | 2 long made-up join(s) to check |
| 560 | `cascade-mountain` | 0.2 | 2 long made-up join(s) to check |
| 561 | `marble-mountain` | 0.2 | 2 long made-up join(s) to check |
| 562 | `sillian-hochpustertal` | 0.2 | 2 long made-up join(s) to check |
| 563 | `vercorin` | 0.2 | 2 long made-up join(s) to check |
| 564 | `aillon-margeriaz` | 0.2 | 2 long made-up join(s) to check |
| 565 | `berkshire-east` | 0.2 | 2 long made-up join(s) to check |
| 566 | `burchen-torbel` | 0.2 | 2 long made-up join(s) to check |
| 567 | `kayseri-erciyes` | 0.2 | 2 long made-up join(s) to check |
| 568 | `las-lenas` | 0.2 | 2 long made-up join(s) to check |
| 569 | `rinerhorn` | 0.2 | 2 long made-up join(s) to check |
| 570 | `bjorkliden` | 0.2 | 2 long made-up join(s) to check |
| 571 | `showdown` | 0.2 | 2 long made-up join(s) to check |
| 572 | `trillevallen` | 0.2 | 2 long made-up join(s) to check |
| 573 | `bristol-mountain` | 0.2 | 2 long made-up join(s) to check |
| 574 | `brixen-plose-plose-di-bressanone-brixen` | 0.2 | 2 long made-up join(s) to check |
| 575 | `les-monts-d-olmes` | 0.2 | 2 long made-up join(s) to check |
| 576 | `val-d-allos-le-seignus` | 0.2 | 2 long made-up join(s) to check |
| 577 | `snow-valley-mountain` | 0.2 | 2 long made-up join(s) to check |
| 578 | `yongpyong` | 0.2 | 2 long made-up join(s) to check |
| 579 | `pine-mountain-hill` | 0.2 | 2 long made-up join(s) to check |
| 580 | `june-mountain` | 0.2 | 2 long made-up join(s) to check |
| 581 | `kissing-bridge` | 0.2 | 2 long made-up join(s) to check |
| 582 | `chaillol-chalhol` | 0.2 | 2 long made-up join(s) to check |
| 583 | `plattekill-mountain` | 0.2 | 2 long made-up join(s) to check |
| 584 | `du-col-de-rousset` | 0.2 | 2 long made-up join(s) to check |
| 585 | `wachusett` | 0.2 | 2 long made-up join(s) to check |
| 586 | `formigueres` | 0.2 | 2 long made-up join(s) to check |
| 587 | `oberwiesenthal` | 0.2 | 2 long made-up join(s) to check |
| 588 | `spiazzi-di-gromo` | 0.2 | 2 long made-up join(s) to check |
| 589 | `shiga-kogen-okushiga-kogen` | 0.2 | 2 long made-up join(s) to check |
| 590 | `mijoux-la-faucille` | 0.2 | 2 long made-up join(s) to check |
| 591 | `montage-mountain` | 0.2 | 2 long made-up join(s) to check |
| 592 | `myrkdalen` | 0.2 | 2 long made-up join(s) to check |
| 593 | `togakushi` | 0.2 | 2 long made-up join(s) to check |
| 594 | `queyras-arvieux` | 0.2 | 2 long made-up join(s) to check |
| 595 | `grovelfjall` | 0.2 | 2 long made-up join(s) to check |
| 596 | `mount-cain-alpine-park` | 0.2 | 2 long made-up join(s) to check |
| 597 | `nax-mont-noble` | 0.2 | 2 long made-up join(s) to check |
| 598 | `tarmaby` | 0.2 | 2 long made-up join(s) to check |
| 599 | `crotched-mountain-ride` | 0.2 | 2 long made-up join(s) to check |
| 600 | `devil-s-head` | 0.2 | 2 long made-up join(s) to check |
| 601 | `dolni-morava-sport-relax` | 0.2 | 2 long made-up join(s) to check |
| 602 | `rldal-skisenter` | 0.2 | 2 long made-up join(s) to check |
| 603 | `sugadaira-kogen-davos-hill` | 0.2 | 2 long made-up join(s) to check |
| 604 | `arolla` | 0.2 | 2 long made-up join(s) to check |
| 605 | `wintergreen` | 0.2 | 2 long made-up join(s) to check |
| 606 | `liberty-mountain` | 0.2 | 2 long made-up join(s) to check |
| 607 | `vicheres-bavon` | 0.2 | 2 long made-up join(s) to check |
| 608 | `ankogel-mallnitz` | 0.2 | 2 long made-up join(s) to check |
| 609 | `gala-alpinsenter` | 0.2 | 2 long made-up join(s) to check |
| 610 | `groer-arber-velky-javor` | 0.2 | 2 long made-up join(s) to check |
| 611 | `la-feclaz` | 0.2 | 2 long made-up join(s) to check |
| 612 | `arctic-valley` | 0.2 | 2 long made-up join(s) to check |
| 613 | `cerkno` | 0.2 | 2 long made-up join(s) to check |
| 614 | `les-paccots` | 0.2 | 2 long made-up join(s) to check |
| 615 | `marbachegg` | 0.2 | 2 long made-up join(s) to check |
| 616 | `narvikfjellet` | 0.2 | 2 long made-up join(s) to check |
| 617 | `sapporo-teine` | 0.2 | 2 long made-up join(s) to check |
| 618 | `estacio-de-muntanya-vall-de-nuria` | 0.2 | 2 long made-up join(s) to check |
| 619 | `la-forclaz` | 0.2 | 2 long made-up join(s) to check |
| 620 | `solnechnaya-dolina-sunny-valley` | 0.2 | 2 long made-up join(s) to check |
| 621 | `straja` | 0.2 | 2 long made-up join(s) to check |
| 622 | `estacion-esqui-antillanca` | 0.2 | 2 long made-up join(s) to check |
| 623 | `meraker-alpinsenter` | 0.2 | 2 long made-up join(s) to check |
| 624 | `monte-bondone` | 0.2 | 2 long made-up join(s) to check |
| 625 | `vassfjellet-skisenter` | 0.2 | 2 long made-up join(s) to check |
| 626 | `wiriehorn` | 0.2 | 2 long made-up join(s) to check |
| 627 | `fanpark-bobrovy-log` | 0.2 | 2 long made-up join(s) to check |
| 628 | `hodaigi` | 0.2 | 2 long made-up join(s) to check |
| 629 | `iwappara` | 0.2 | 2 long made-up join(s) to check |
| 630 | `lackenhof-otscher` | 0.2 | 2 long made-up join(s) to check |
| 631 | `nebelhorn` | 0.2 | 2 long made-up join(s) to check |
| 632 | `wintersport-arena-holzelfingen` | 0.2 | 2 long made-up join(s) to check |
| 633 | `bournak` | 0.2 | 2 long made-up join(s) to check |
| 634 | `chamois` | 0.2 | 2 long made-up join(s) to check |
| 635 | `le-revard` | 0.2 | 2 long made-up join(s) to check |
| 636 | `sorochany` | 0.2 | 2 long made-up join(s) to check |
| 637 | `tannheim-neunerkopfle` | 0.2 | 2 long made-up join(s) to check |
| 638 | `annaboda-storstenshojde` | 0.2 | 2 long made-up join(s) to check |
| 639 | `jeizinen` | 0.2 | 2 long made-up join(s) to check |
| 640 | `mount-zion` | 0.2 | 2 long made-up join(s) to check |
| 641 | `rosskopf` | 0.2 | 2 long made-up join(s) to check |
| 642 | `skiareal-benecko` | 0.2 | 2 long made-up join(s) to check |
| 643 | `grand-sunpia-inawashiro` | 0.2 | 2 long made-up join(s) to check |
| 644 | `kartepe` | 0.2 | 2 long made-up join(s) to check |
| 645 | `kashimayari-snow` | 0.2 | 2 long made-up join(s) to check |
| 646 | `mont-rigaud` | 0.2 | 2 long made-up join(s) to check |
| 647 | `hachimantai-shimokura` | 0.2 | 2 long made-up join(s) to check |
| 648 | `kusatsu-onsen` | 0.2 | 2 long made-up join(s) to check |
| 649 | `bjorli-skisenter` | 0.2 | 2 long made-up join(s) to check |
| 650 | `miyagi-zao-sumikawasu-snow-park` | 0.2 | 2 long made-up join(s) to check |
| 651 | `valdres-alpinsenter` | 0.2 | 2 long made-up join(s) to check |
| 652 | `arena-platos` | 0.2 | 2 long made-up join(s) to check |
| 653 | `graukogel` | 0.2 | 2 long made-up join(s) to check |
| 654 | `hachimantai-panorama-are` | 0.2 | 2 long made-up join(s) to check |
| 655 | `hakuba-sanosaka-snow` | 0.2 | 2 long made-up join(s) to check |
| 656 | `brunni-haggenegg` | 0.2 | 2 long made-up join(s) to check |
| 657 | `katashina-ogna-hotaka-snow` | 0.2 | 2 long made-up join(s) to check |
| 658 | `mt-t` | 0.2 | 2 long made-up join(s) to check |
| 659 | `new-greenpia-tsunan` | 0.2 | 2 long made-up join(s) to check |
| 660 | `biwako-valley` | 0.2 | 2 long made-up join(s) to check |
| 661 | `la-berra` | 0.2 | 2 long made-up join(s) to check |
| 662 | `ljosland-skisenter` | 0.2 | 2 long made-up join(s) to check |
| 663 | `megahiraonsen-megahira` | 0.2 | 2 long made-up join(s) to check |
| 664 | `shiga-kogen-terakoya` | 0.2 | 2 long made-up join(s) to check |
| 665 | `tuutari-park` | 0.2 | 2 long made-up join(s) to check |
| 666 | `koide` | 0.2 | 2 long made-up join(s) to check |
| 667 | `paljakan-matkailu-ja-hiihtokeskus` | 0.2 | 2 long made-up join(s) to check |
| 668 | `thaler-hohe` | 0.2 | 2 long made-up join(s) to check |
| 669 | `tambara-park` | 0.2 | 2 long made-up join(s) to check |
| 670 | `trafoi` | 0.2 | 2 long made-up join(s) to check |
| 671 | `perisher` | 0.1 | 1 long made-up join(s) to check |
| 672 | `bretton-woods` | 0.1 | 1 long made-up join(s) to check |
| 673 | `lutsen-mountains` | 0.1 | 1 long made-up join(s) to check |
| 674 | `jay-peak` | 0.1 | 1 long made-up join(s) to check |
| 675 | `orcieres-merlette` | 0.1 | 1 long made-up join(s) to check |
| 676 | `attitash-mountain` | 0.1 | 1 long made-up join(s) to check |
| 677 | `china-peak-mountain` | 0.1 | 1 long made-up join(s) to check |
| 678 | `le-massif` | 0.1 | 1 long made-up join(s) to check |
| 679 | `bolton-valley` | 0.1 | 1 long made-up join(s) to check |
| 680 | `zauchensee-flachauwinkl` | 0.1 | 1 long made-up join(s) to check |
| 681 | `lost-trail` | 0.1 | 1 long made-up join(s) to check |
| 682 | `mont-sainte-anne` | 0.1 | 1 long made-up join(s) to check |
| 683 | `lindvallen` | 0.1 | 1 long made-up join(s) to check |
| 684 | `apex-mountain` | 0.1 | 1 long made-up join(s) to check |
| 685 | `kranjska-gora` | 0.1 | 1 long made-up join(s) to check |
| 686 | `eldora` | 0.1 | 1 long made-up join(s) to check |
| 687 | `groeck-speiereck` | 0.1 | 1 long made-up join(s) to check |
| 688 | `la-bresse-hohneck` | 0.1 | 1 long made-up join(s) to check |
| 689 | `black-mountain` | 0.1 | 1 long made-up join(s) to check |
| 690 | `superbagneres` | 0.1 | 1 long made-up join(s) to check |
| 691 | `bromley-mountain-bromley-mountain` | 0.1 | 1 long made-up join(s) to check |
| 692 | `mont-orford` | 0.1 | 1 long made-up join(s) to check |
| 693 | `snowshoe` | 0.1 | 1 long made-up join(s) to check |
| 694 | `carezza` | 0.1 | 1 long made-up join(s) to check |
| 695 | `isola-2000` | 0.1 | 1 long made-up join(s) to check |
| 696 | `mt-seymour` | 0.1 | 1 long made-up join(s) to check |
| 697 | `piancavallo` | 0.1 | 1 long made-up join(s) to check |
| 698 | `sandia-peak` | 0.1 | 1 long made-up join(s) to check |
| 699 | `touristique-stoneham` | 0.1 | 1 long made-up join(s) to check |
| 700 | `boyne-mountain` | 0.1 | 1 long made-up join(s) to check |
| 701 | `riserva-bianca` | 0.1 | 1 long made-up join(s) to check |
| 702 | `schnalstal` | 0.1 | 1 long made-up join(s) to check |
| 703 | `turracher-hohe` | 0.1 | 1 long made-up join(s) to check |
| 704 | `granite-peak` | 0.1 | 1 long made-up join(s) to check |
| 705 | `pebble-creek` | 0.1 | 1 long made-up join(s) to check |
| 706 | `norefjell` | 0.1 | 1 long made-up join(s) to check |
| 707 | `windham-mountain` | 0.1 | 1 long made-up join(s) to check |
| 708 | `font-d-urle-chaud-clapier` | 0.1 | 1 long made-up join(s) to check |
| 709 | `lookout-pass` | 0.1 | 1 long made-up join(s) to check |
| 710 | `mont-blanc` | 0.1 | 1 long made-up join(s) to check |
| 711 | `l-alpe-du-grand-serre` | 0.1 | 1 long made-up join(s) to check |
| 712 | `sommet-saint-sauveur` | 0.1 | 1 long made-up join(s) to check |
| 713 | `seven-springs-mountain` | 0.1 | 1 long made-up join(s) to check |
| 714 | `tahko` | 0.1 | 1 long made-up join(s) to check |
| 715 | `boi-taull` | 0.1 | 1 long made-up join(s) to check |
| 716 | `bonneval-sur-arc` | 0.1 | 1 long made-up join(s) to check |
| 717 | `skiarea-san-domenico` | 0.1 | 1 long made-up join(s) to check |
| 718 | `mount-abram` | 0.1 | 1 long made-up join(s) to check |
| 719 | `songhua-lake` | 0.1 | 1 long made-up join(s) to check |
| 720 | `titus-mountain` | 0.1 | 1 long made-up join(s) to check |
| 721 | `hochkar` | 0.1 | 1 long made-up join(s) to check |
| 722 | `snow-valley` | 0.1 | 1 long made-up join(s) to check |
| 723 | `tandadalen` | 0.1 | 1 long made-up join(s) to check |
| 724 | `antelope-butte` | 0.1 | 1 long made-up join(s) to check |
| 725 | `mount-hutt` | 0.1 | 1 long made-up join(s) to check |
| 726 | `riesneralm-donnersbachwald` | 0.1 | 1 long made-up join(s) to check |
| 727 | `jiminy-peak` | 0.1 | 1 long made-up join(s) to check |
| 728 | `pats-peak` | 0.1 | 1 long made-up join(s) to check |
| 729 | `pleasant-mountain` | 0.1 | 1 long made-up join(s) to check |
| 730 | `goldeck` | 0.1 | 1 long made-up join(s) to check |
| 731 | `greolieres-les-neiges` | 0.1 | 1 long made-up join(s) to check |
| 732 | `kiroro` | 0.1 | 1 long made-up join(s) to check |
| 733 | `sommet-olympia` | 0.1 | 1 long made-up join(s) to check |
| 734 | `hovden-alpinsenter` | 0.1 | 1 long made-up join(s) to check |
| 735 | `lermoos-grubigstein` | 0.1 | 1 long made-up join(s) to check |
| 736 | `ramundberget` | 0.1 | 1 long made-up join(s) to check |
| 737 | `rauland-skisenter-2` | 0.1 | 1 long made-up join(s) to check |
| 738 | `shuttleberg-flachauwinkl-kleinarl` | 0.1 | 1 long made-up join(s) to check |
| 739 | `holimont` | 0.1 | 1 long made-up join(s) to check |
| 740 | `morin-heights` | 0.1 | 1 long made-up join(s) to check |
| 741 | `queyras-molines-saint-veran` | 0.1 | 1 long made-up join(s) to check |
| 742 | `bjornrike` | 0.1 | 1 long made-up join(s) to check |
| 743 | `mount-st-louis-moonstone` | 0.1 | 1 long made-up join(s) to check |
| 744 | `mountain-high` | 0.1 | 1 long made-up join(s) to check |
| 745 | `camden-snow-bowl` | 0.1 | 1 long made-up join(s) to check |
| 746 | `eaglecrest` | 0.1 | 1 long made-up join(s) to check |
| 747 | `poley-mountain` | 0.1 | 1 long made-up join(s) to check |
| 748 | `resort-hebei-958659` | 0.1 | 1 long made-up join(s) to check |
| 749 | `schuss-mountain` | 0.1 | 1 long made-up join(s) to check |
| 750 | `torgnon` | 0.1 | 1 long made-up join(s) to check |
| 751 | `al-skisenter` | 0.1 | 1 long made-up join(s) to check |
| 752 | `estacio-d-esqui-port-del-comte` | 0.1 | 1 long made-up join(s) to check |
| 753 | `mount-timothy` | 0.1 | 1 long made-up join(s) to check |
| 754 | `tomamu` | 0.1 | 1 long made-up join(s) to check |
| 755 | `blue-knob` | 0.1 | 1 long made-up join(s) to check |
| 756 | `fanningberg` | 0.1 | 1 long made-up join(s) to check |
| 757 | `idre-himmelfjall` | 0.1 | 1 long made-up join(s) to check |
| 758 | `owl-s-head` | 0.1 | 1 long made-up join(s) to check |
| 759 | `ratschings-jaufen` | 0.1 | 1 long made-up join(s) to check |
| 760 | `bergeralm` | 0.1 | 1 long made-up join(s) to check |
| 761 | `big-rock-mountain` | 0.1 | 1 long made-up join(s) to check |
| 762 | `de-mont-edouard` | 0.1 | 1 long made-up join(s) to check |
| 763 | `giants-ridge` | 0.1 | 1 long made-up join(s) to check |
| 764 | `mont-ripley` | 0.1 | 1 long made-up join(s) to check |
| 765 | `resort-murmansk` | 0.1 | 1 long made-up join(s) to check |
| 766 | `valfjallet-skicenter` | 0.1 | 1 long made-up join(s) to check |
| 767 | `willamette-pass` | 0.1 | 1 long made-up join(s) to check |
| 768 | `yunding-secret-garden` | 0.1 | 1 long made-up join(s) to check |
| 769 | `bardonecchia-jafferau` | 0.1 | 1 long made-up join(s) to check |
| 770 | `blafjoll` | 0.1 | 1 long made-up join(s) to check |
| 771 | `buffaure-ciampac` | 0.1 | 1 long made-up join(s) to check |
| 772 | `colere` | 0.1 | 1 long made-up join(s) to check |
| 773 | `jackson-creek-summit` | 0.1 | 1 long made-up join(s) to check |
| 774 | `misery-mountain-hill` | 0.1 | 1 long made-up join(s) to check |
| 775 | `mount-cheeseman` | 0.1 | 1 long made-up join(s) to check |
| 776 | `touristique-du-massif-du-sud` | 0.1 | 1 long made-up join(s) to check |
| 777 | `wisp` | 0.1 | 1 long made-up join(s) to check |
| 778 | `hakuba-iwatake` | 0.1 | 1 long made-up join(s) to check |
| 779 | `hidden-valley-pennsylvania` | 0.1 | 1 long made-up join(s) to check |
| 780 | `mt-baldy` | 0.1 | 1 long made-up join(s) to check |
| 781 | `olos` | 0.1 | 1 long made-up join(s) to check |
| 782 | `zuoz` | 0.1 | 1 long made-up join(s) to check |
| 783 | `raurisertal` | 0.1 | 1 long made-up join(s) to check |
| 784 | `airolo-pescium` | 0.1 | 1 long made-up join(s) to check |
| 785 | `camp-fortune` | 0.1 | 1 long made-up join(s) to check |
| 786 | `le-chazelet` | 0.1 | 1 long made-up join(s) to check |
| 787 | `oc-bjelasnica-zoi-84` | 0.1 | 1 long made-up join(s) to check |
| 788 | `sirdal-skisenter` | 0.1 | 1 long made-up join(s) to check |
| 789 | `brentonico` | 0.1 | 1 long made-up join(s) to check |
| 790 | `elk-mountain` | 0.1 | 1 long made-up join(s) to check |
| 791 | `espot` | 0.1 | 1 long made-up join(s) to check |
| 792 | `hochwang` | 0.1 | 1 long made-up join(s) to check |
| 793 | `pippu-slopes-pippu-sukijo` | 0.1 | 1 long made-up join(s) to check |
| 794 | `sun-valley-dollar-mountain` | 0.1 | 1 long made-up join(s) to check |
| 795 | `du-mont-gleason` | 0.1 | 1 long made-up join(s) to check |
| 796 | `fjatervalen` | 0.1 | 1 long made-up join(s) to check |
| 797 | `jaun-gastlosen-bergbahnen` | 0.1 | 1 long made-up join(s) to check |
| 798 | `muju-deogyusan-muju-deogyusan` | 0.1 | 1 long made-up join(s) to check |
| 799 | `porcupine-mountains-winter-sports-comple` | 0.1 | 1 long made-up join(s) to check |
| 800 | `resort-hebei-504760` | 0.1 | 1 long made-up join(s) to check |
| 801 | `rittner-horn-corno-del-renon` | 0.1 | 1 long made-up join(s) to check |
| 802 | `sapporo-bankei` | 0.1 | 1 long made-up join(s) to check |
| 803 | `beaver-valley` | 0.1 | 1 long made-up join(s) to check |
| 804 | `domobianca` | 0.1 | 1 long made-up join(s) to check |
| 805 | `kungsberget` | 0.1 | 1 long made-up join(s) to check |
| 806 | `mont-cascades` | 0.1 | 1 long made-up join(s) to check |
| 807 | `patscherkofel` | 0.1 | 1 long made-up join(s) to check |
| 808 | `sugadairakogen-pine-beak` | 0.1 | 1 long made-up join(s) to check |
| 809 | `timberline-mountain` | 0.1 | 1 long made-up join(s) to check |
| 810 | `grong-skisenter` | 0.1 | 1 long made-up join(s) to check |
| 811 | `nara` | 0.1 | 1 long made-up join(s) to check |
| 812 | `nesfjellet-alpinsenter` | 0.1 | 1 long made-up join(s) to check |
| 813 | `pelvoux-vallouise` | 0.1 | 1 long made-up join(s) to check |
| 814 | `song-mountain` | 0.1 | 1 long made-up join(s) to check |
| 815 | `trollhaugen` | 0.1 | 1 long made-up join(s) to check |
| 816 | `bear-mountain` | 0.1 | 1 long made-up join(s) to check |
| 817 | `boreal-mountain` | 0.1 | 1 long made-up join(s) to check |
| 818 | `chantecler` | 0.1 | 1 long made-up join(s) to check |
| 819 | `ehrwalder-alm` | 0.1 | 1 long made-up join(s) to check |
| 820 | `fendels` | 0.1 | 1 long made-up join(s) to check |
| 821 | `riksgransen` | 0.1 | 1 long made-up join(s) to check |
| 822 | `shawnee-mountain` | 0.1 | 1 long made-up join(s) to check |
| 823 | `sugar-mountain` | 0.1 | 1 long made-up join(s) to check |
| 824 | `weinebene` | 0.1 | 1 long made-up join(s) to check |
| 825 | `biberwier-marienberg` | 0.1 | 1 long made-up join(s) to check |
| 826 | `charlotte-pass` | 0.1 | 1 long made-up join(s) to check |
| 827 | `grasgehren` | 0.1 | 1 long made-up join(s) to check |
| 828 | `jarvsobacken` | 0.1 | 1 long made-up join(s) to check |
| 829 | `mont-serein` | 0.1 | 1 long made-up join(s) to check |
| 830 | `mt-la-crosse` | 0.1 | 1 long made-up join(s) to check |
| 831 | `nanshan` | 0.1 | 1 long made-up join(s) to check |
| 832 | `pass-powderkeg` | 0.1 | 1 long made-up join(s) to check |
| 833 | `skagahgdi-skisenter` | 0.1 | 1 long made-up join(s) to check |
| 834 | `west-mountain` | 0.1 | 1 long made-up join(s) to check |
| 835 | `winterplace` | 0.1 | 1 long made-up join(s) to check |
| 836 | `zadni-telnice` | 0.1 | 1 long made-up join(s) to check |
| 837 | `brule` | 0.1 | 1 long made-up join(s) to check |
| 838 | `buchensteinwand-pillersee` | 0.1 | 1 long made-up join(s) to check |
| 839 | `kandatsu-kogen-kandatsu-kogen-suki-ba` | 0.1 | 1 long made-up join(s) to check |
| 840 | `kompleks-pilsko-jontek` | 0.1 | 1 long made-up join(s) to check |
| 841 | `le-semnoz` | 0.1 | 1 long made-up join(s) to check |
| 842 | `norway-mountain` | 0.1 | 1 long made-up join(s) to check |
| 843 | `perfect-north-slopes` | 0.1 | 1 long made-up join(s) to check |
| 844 | `resort-hebei-10ae86` | 0.1 | 1 long made-up join(s) to check |
| 845 | `wilmot-mountain` | 0.1 | 1 long made-up join(s) to check |
| 846 | `beitostlen-skisenter` | 0.1 | 1 long made-up join(s) to check |
| 847 | `blacktail-mountain` | 0.1 | 1 long made-up join(s) to check |
| 848 | `center-brezovica` | 0.1 | 1 long made-up join(s) to check |
| 849 | `confin-san-bernardino` | 0.1 | 1 long made-up join(s) to check |
| 850 | `laurel-mountain` | 0.1 | 1 long made-up join(s) to check |
| 851 | `sauda-skisenter` | 0.1 | 1 long made-up join(s) to check |
| 852 | `sollereck` | 0.1 | 1 long made-up join(s) to check |
| 853 | `vuokatinrinteet` | 0.1 | 1 long made-up join(s) to check |
| 854 | `funasdalen` | 0.1 | 1 long made-up join(s) to check |
| 855 | `manganui` | 0.1 | 1 long made-up join(s) to check |
| 856 | `master-lesser-poland-voivodeship-eec299` | 0.1 | 1 long made-up join(s) to check |
| 857 | `montcalm` | 0.1 | 1 long made-up join(s) to check |
| 858 | `mount-racey` | 0.1 | 1 long made-up join(s) to check |
| 859 | `mt-brighton` | 0.1 | 1 long made-up join(s) to check |
| 860 | `oi-qaragai` | 0.1 | 1 long made-up join(s) to check |
| 861 | `pejo-3000` | 0.1 | 1 long made-up join(s) to check |
| 862 | `quechee` | 0.1 | 1 long made-up join(s) to check |
| 863 | `raggal` | 0.1 | 1 long made-up join(s) to check |
| 864 | `saint-bruno` | 0.1 | 1 long made-up join(s) to check |
| 865 | `sapporo-kokusai-skiing` | 0.1 | 1 long made-up join(s) to check |
| 866 | `sky-tavern` | 0.1 | 1 long made-up join(s) to check |
| 867 | `sommet-edelweiss` | 0.1 | 1 long made-up join(s) to check |
| 868 | `steeplechase-snowboard` | 0.1 | 1 long made-up join(s) to check |
| 869 | `whitetail` | 0.1 | 1 long made-up join(s) to check |
| 870 | `alpine-valley-wisconsin` | 0.1 | 1 long made-up join(s) to check |
| 871 | `black-river-basin` | 0.1 | 1 long made-up join(s) to check |
| 872 | `chestnut-mountain` | 0.1 | 1 long made-up join(s) to check |
| 873 | `detroit-mountain` | 0.1 | 1 long made-up join(s) to check |
| 874 | `dynaland` | 0.1 | 1 long made-up join(s) to check |
| 875 | `filzmoos-neuberg` | 0.1 | 1 long made-up join(s) to check |
| 876 | `hatley-pointe` | 0.1 | 1 long made-up join(s) to check |
| 877 | `hiihtokeskus-ukkohalla` | 0.1 | 1 long made-up join(s) to check |
| 878 | `holiday-mountain-new-york` | 0.1 | 1 long made-up join(s) to check |
| 879 | `jack-frost-mountain` | 0.1 | 1 long made-up join(s) to check |
| 880 | `massanutten` | 0.1 | 1 long made-up join(s) to check |
| 881 | `mont-habitant` | 0.1 | 1 long made-up join(s) to check |
| 882 | `osorakan-snow-park` | 0.1 | 1 long made-up join(s) to check |
| 883 | `resort-heilongjiang-c1de4b` | 0.1 | 1 long made-up join(s) to check |
| 884 | `resort-khanty-mansi` | 0.1 | 1 long made-up join(s) to check |
| 885 | `royal-mountain` | 0.1 | 1 long made-up join(s) to check |
| 886 | `schetteregg` | 0.1 | 1 long made-up join(s) to check |
| 887 | `shymbulak` | 0.1 | 1 long made-up join(s) to check |
| 888 | `spirit-mountain` | 0.1 | 1 long made-up join(s) to check |
| 889 | `treetops-sylvan` | 0.1 | 1 long made-up join(s) to check |
| 890 | `varingskollen` | 0.1 | 1 long made-up join(s) to check |
| 891 | `yuzawa-kogen` | 0.1 | 1 long made-up join(s) to check |
| 892 | `alpine-valley-michigan` | 0.1 | 1 long made-up join(s) to check |
| 893 | `asarigawa-onsen` | 0.1 | 1 long made-up join(s) to check |
| 894 | `bear-creek-mountain-slopes` | 0.1 | 1 long made-up join(s) to check |
| 895 | `center-stara-planina` | 0.1 | 1 long made-up join(s) to check |
| 896 | `grusch-danusa` | 0.1 | 1 long made-up join(s) to check |
| 897 | `harper-mountain` | 0.1 | 1 long made-up join(s) to check |
| 898 | `hochficht-bohmerwald` | 0.1 | 1 long made-up join(s) to check |
| 899 | `la-tuque` | 0.1 | 1 long made-up join(s) to check |
| 900 | `malino-brdo` | 0.1 | 1 long made-up join(s) to check |
| 901 | `paul-bunyan` | 0.1 | 1 long made-up join(s) to check |
| 902 | `prince-hotels-and-resorts-karuizawa` | 0.1 | 1 long made-up join(s) to check |
| 903 | `sundown-mountain` | 0.1 | 1 long made-up join(s) to check |
| 904 | `takasu-snow-park` | 0.1 | 1 long made-up join(s) to check |
| 905 | `abondance` | 0.1 | 1 long made-up join(s) to check |
| 906 | `bousquet-mountain` | 0.1 | 1 long made-up join(s) to check |
| 907 | `brusson` | 0.1 | 1 long made-up join(s) to check |
| 908 | `bugnenets-savagnieres` | 0.1 | 1 long made-up join(s) to check |
| 909 | `ebenalp-horn` | 0.1 | 1 long made-up join(s) to check |
| 910 | `gubaha` | 0.1 | 1 long made-up join(s) to check |
| 911 | `krasnoye-ozero` | 0.1 | 1 long made-up join(s) to check |
| 912 | `mount-kato` | 0.1 | 1 long made-up join(s) to check |
| 913 | `myoko-suginohara` | 0.1 | 1 long made-up join(s) to check |
| 914 | `park-snow-donovaly` | 0.1 | 1 long made-up join(s) to check |
| 915 | `sainte-anne-la-condamine` | 0.1 | 1 long made-up join(s) to check |
| 916 | `sogndal-skisenter` | 0.1 | 1 long made-up join(s) to check |
| 917 | `the-mountain-top-at-grand-geneva-spa` | 0.1 | 1 long made-up join(s) to check |
| 918 | `veterans-memorial` | 0.1 | 1 long made-up join(s) to check |
| 919 | `woods-valley` | 0.1 | 1 long made-up join(s) to check |
| 920 | `ani-mt-moriyoshi` | 0.1 | 1 long made-up join(s) to check |
| 921 | `big-boulder` | 0.1 | 1 long made-up join(s) to check |
| 922 | `echo-valley-nagano-prefecture` | 0.1 | 1 long made-up join(s) to check |
| 923 | `edelweis` | 0.1 | 1 long made-up join(s) to check |
| 924 | `embergeralm` | 0.1 | 1 long made-up join(s) to check |
| 925 | `geikopf` | 0.1 | 1 long made-up join(s) to check |
| 926 | `geilo-viken-5acf20` | 0.1 | 1 long made-up join(s) to check |
| 927 | `gransnow-okuibuki` | 0.1 | 1 long made-up join(s) to check |
| 928 | `hachikogen` | 0.1 | 1 long made-up join(s) to check |
| 929 | `honokidaira` | 0.1 | 1 long made-up join(s) to check |
| 930 | `jochgrimm-passo-oclini` | 0.1 | 1 long made-up join(s) to check |
| 931 | `meiho` | 0.1 | 1 long made-up join(s) to check |
| 932 | `mijanes-donezan` | 0.1 | 1 long made-up join(s) to check |
| 933 | `mount-peter` | 0.1 | 1 long made-up join(s) to check |
| 934 | `nordic-mountain` | 0.1 | 1 long made-up join(s) to check |
| 935 | `numajiri` | 0.1 | 1 long made-up join(s) to check |
| 936 | `radstadt-altenmarkt` | 0.1 | 1 long made-up join(s) to check |
| 937 | `resort-leningrad` | 0.1 | 1 long made-up join(s) to check |
| 938 | `shiga-kogen-kumanoyu` | 0.1 | 1 long made-up join(s) to check |
| 939 | `sobolinaya` | 0.1 | 1 long made-up join(s) to check |
| 940 | `soda-springs` | 0.1 | 1 long made-up join(s) to check |
| 941 | `tyrol-basin-and-snowboard` | 0.1 | 1 long made-up join(s) to check |
| 942 | `yamaboku-wild-snow-park` | 0.1 | 1 long made-up join(s) to check |
| 943 | `axalp` | 0.1 | 1 long made-up join(s) to check |
| 944 | `buck-hill` | 0.1 | 1 long made-up join(s) to check |
| 945 | `edelweiss` | 0.1 | 1 long made-up join(s) to check |
| 946 | `gautefall-skisenter` | 0.1 | 1 long made-up join(s) to check |
| 947 | `glen-eden` | 0.1 | 1 long made-up join(s) to check |
| 948 | `harpefossen-skisenter` | 0.1 | 1 long made-up join(s) to check |
| 949 | `hoch-imst` | 0.1 | 1 long made-up join(s) to check |
| 950 | `hockley-valley` | 0.1 | 1 long made-up join(s) to check |
| 951 | `isaberg-hestra` | 0.1 | 1 long made-up join(s) to check |
| 952 | `king-pine` | 0.1 | 1 long made-up join(s) to check |
| 953 | `lakeridge` | 0.1 | 1 long made-up join(s) to check |
| 954 | `madawaska-mountain` | 0.1 | 1 long made-up join(s) to check |
| 955 | `marunuma-kogen` | 0.1 | 1 long made-up join(s) to check |
| 956 | `mcintyre` | 0.1 | 1 long made-up join(s) to check |
| 957 | `nashoba-valley` | 0.1 | 1 long made-up join(s) to check |
| 958 | `northeast-slopes` | 0.1 | 1 long made-up join(s) to check |
| 959 | `palcall-tsumagoi-hotel` | 0.1 | 1 long made-up join(s) to check |
| 960 | `prali` | 0.1 | 1 long made-up join(s) to check |
| 961 | `resort-lviv` | 0.1 | 1 long made-up join(s) to check |
| 962 | `safsen` | 0.1 | 1 long made-up join(s) to check |
| 963 | `shiga-kogen-ichinose-family` | 0.1 | 1 long made-up join(s) to check |
| 964 | `ski-sundown` | 0.1 | 1 long made-up join(s) to check |
| 965 | `sogn-skisenter` | 0.1 | 1 long made-up join(s) to check |
| 966 | `sonntag-stein` | 0.1 | 1 long made-up join(s) to check |
| 967 | `tiffindell` | 0.1 | 1 long made-up join(s) to check |
| 968 | `tyin-filefjell` | 0.1 | 1 long made-up join(s) to check |
| 969 | `verena-2000` | 0.1 | 1 long made-up join(s) to check |
| 970 | `2in1-shirakaba-2-in-1` | 0.1 | 1 long made-up join(s) to check |
| 971 | `bittersweet` | 0.1 | 1 long made-up join(s) to check |
| 972 | `blue-hills` | 0.1 | 1 long made-up join(s) to check |
| 973 | `destne-v-orlickych-horach` | 0.1 | 1 long made-up join(s) to check |
| 974 | `eastlink-park` | 0.1 | 1 long made-up join(s) to check |
| 975 | `fairview-hill` | 0.1 | 1 long made-up join(s) to check |
| 976 | `geihoku-kokusai` | 0.1 | 1 long made-up join(s) to check |
| 977 | `gerlosstein-hainzenberg` | 0.1 | 1 long made-up join(s) to check |
| 978 | `glungezer` | 0.1 | 1 long made-up join(s) to check |
| 979 | `granite-gorge` | 0.1 | 1 long made-up join(s) to check |
| 980 | `iso-syote` | 0.1 | 1 long made-up join(s) to check |
| 981 | `klimpfjallsbackarna` | 0.1 | 1 long made-up join(s) to check |
| 982 | `los-puquios` | 0.1 | 1 long made-up join(s) to check |
| 983 | `rieseralm` | 0.1 | 1 long made-up join(s) to check |
| 984 | `serlesbahnen` | 0.1 | 1 long made-up join(s) to check |
| 985 | `sir-sam-s` | 0.1 | 1 long made-up join(s) to check |
| 986 | `skalanka` | 0.1 | 1 long made-up join(s) to check |
| 987 | `skiareal-novako` | 0.1 | 1 long made-up join(s) to check |
| 988 | `snow-creek` | 0.1 | 1 long made-up join(s) to check |
| 989 | `thunder-ridge` | 0.1 | 1 long made-up join(s) to check |
| 990 | `tussey-mountain` | 0.1 | 1 long made-up join(s) to check |
| 991 | `valcianska-dolina` | 0.1 | 1 long made-up join(s) to check |
| 992 | `yabuhara-kogen` | 0.1 | 1 long made-up join(s) to check |
| 993 | `zoblen-schattwald` | 0.1 | 1 long made-up join(s) to check |
| 994 | `antagnod` | 0.1 | 1 long made-up join(s) to check |
| 995 | `big-bear` | 0.1 | 1 long made-up join(s) to check |
| 996 | `centrum-drozdovo` | 0.1 | 1 long made-up join(s) to check |
| 997 | `centrum-kozinec` | 0.1 | 1 long made-up join(s) to check |
| 998 | `cockaigne` | 0.1 | 1 long made-up join(s) to check |
| 999 | `fussener-jochle-gran` | 0.1 | 1 long made-up join(s) to check |
| 1000 | `hickory-center` | 0.1 | 1 long made-up join(s) to check |
| 1001 | `howelson-hill` | 0.1 | 1 long made-up join(s) to check |
| 1002 | `kitashiga-komaruyama-kitashiga-komaruyam` | 0.1 | 1 long made-up join(s) to check |
| 1003 | `lus-la-jarjatte` | 0.1 | 1 long made-up join(s) to check |
| 1004 | `mont-orignal` | 0.1 | 1 long made-up join(s) to check |
| 1005 | `mt-holly-snowboard` | 0.1 | 1 long made-up join(s) to check |
| 1006 | `nesselwang-alpspitzbahnen` | 0.1 | 1 long made-up join(s) to check |
| 1007 | `oguna-hotaka` | 0.1 | 1 long made-up join(s) to check |
| 1008 | `skiarena-karlov` | 0.1 | 1 long made-up join(s) to check |
| 1009 | `slavske-zahar-berkut` | 0.1 | 1 long made-up join(s) to check |
| 1010 | `soszow` | 0.1 | 1 long made-up join(s) to check |
| 1011 | `stryn-vinterski` | 0.1 | 1 long made-up join(s) to check |
| 1012 | `telgart` | 0.1 | 1 long made-up join(s) to check |
| 1013 | `the-homestead` | 0.1 | 1 long made-up join(s) to check |
| 1014 | `vals` | 0.1 | 1 long made-up join(s) to check |
| 1015 | `vigo-di-fassa-ciampedie` | 0.1 | 1 long made-up join(s) to check |
| 1016 | `willard-mountain` | 0.1 | 1 long made-up join(s) to check |
| 1017 | `agnasbacken` | 0.1 | 1 long made-up join(s) to check |
| 1018 | `base-chunkurchak` | 0.1 | 1 long made-up join(s) to check |
| 1019 | `beech-mountain` | 0.1 | 1 long made-up join(s) to check |
| 1020 | `bike-spicak` | 0.1 | 1 long made-up join(s) to check |
| 1021 | `bublava` | 0.1 | 1 long made-up join(s) to check |
| 1022 | `chicopee` | 0.1 | 1 long made-up join(s) to check |
| 1023 | `coffee-mill` | 0.1 | 1 long made-up join(s) to check |
| 1024 | `goulier-neige` | 0.1 | 1 long made-up join(s) to check |
| 1025 | `haldenkopfle` | 0.1 | 1 long made-up join(s) to check |
| 1026 | `hidden-valley-highlands` | 0.1 | 1 long made-up join(s) to check |
| 1027 | `hilltop` | 0.1 | 1 long made-up join(s) to check |
| 1028 | `hohenbogen` | 0.1 | 1 long made-up join(s) to check |
| 1029 | `hyland-hills` | 0.1 | 1 long made-up join(s) to check |
| 1030 | `jeunesse-kurikoma` | 0.1 | 1 long made-up join(s) to check |
| 1031 | `les-pleiades` | 0.1 | 1 long made-up join(s) to check |
| 1032 | `monichkirchen-mariensee` | 0.1 | 1 long made-up join(s) to check |
| 1033 | `mont-grand-fonds-quebec-f5eaf0` | 0.1 | 1 long made-up join(s) to check |
| 1034 | `mount-southington` | 0.1 | 1 long made-up join(s) to check |
| 1035 | `paoli-peaks` | 0.1 | 1 long made-up join(s) to check |
| 1036 | `peuramaa` | 0.1 | 1 long made-up join(s) to check |
| 1037 | `pine-knob-snowboard` | 0.1 | 1 long made-up join(s) to check |
| 1038 | `resort-nizhny-novgorod` | 0.1 | 1 long made-up join(s) to check |
| 1039 | `resort-xinjiang-uyghur-1d4e49` | 0.1 | 1 long made-up join(s) to check |
| 1040 | `skypark-kurumayama-kogen-skypark` | 0.1 | 1 long made-up join(s) to check |
| 1041 | `snow-trails` | 0.1 | 1 long made-up join(s) to check |
| 1042 | `vent` | 0.1 | 1 long made-up join(s) to check |
| 1043 | `vradal-panorama` | 0.1 | 1 long made-up join(s) to check |
| 1044 | `yuzawa-nakazato` | 0.1 | 1 long made-up join(s) to check |
| 1045 | `47-hakuba-47` | 0.1 | 1 long made-up join(s) to check |
| 1046 | `blanche-takayama` | 0.1 | 1 long made-up join(s) to check |
| 1047 | `bortelid-skisenter` | 0.1 | 1 long made-up join(s) to check |
| 1048 | `campgaw-mountain` | 0.1 | 1 long made-up join(s) to check |
| 1049 | `camurac` | 0.1 | 1 long made-up join(s) to check |
| 1050 | `christmas-mountain` | 0.1 | 1 long made-up join(s) to check |
| 1051 | `de-du-mont-bellevue` | 0.1 | 1 long made-up join(s) to check |
| 1052 | `fu-s-snow` | 0.1 | 1 long made-up join(s) to check |
| 1053 | `grollerkopf-ubersaxen` | 0.1 | 1 long made-up join(s) to check |
| 1054 | `hahnenkamm` | 0.1 | 1 long made-up join(s) to check |
| 1055 | `harghita` | 0.1 | 1 long made-up join(s) to check |
| 1056 | `hidden-valley-missouri` | 0.1 | 1 long made-up join(s) to check |
| 1057 | `javorinka` | 0.1 | 1 long made-up join(s) to check |
| 1058 | `macugnaga-belvedere` | 0.1 | 1 long made-up join(s) to check |
| 1059 | `minowa` | 0.1 | 1 long made-up join(s) to check |
| 1060 | `mitterdorf` | 0.1 | 1 long made-up join(s) to check |
| 1061 | `miyagi-zao-shiroishi` | 0.1 | 1 long made-up join(s) to check |
| 1062 | `mizuho-highland` | 0.1 | 1 long made-up join(s) to check |
| 1063 | `mlade-buky` | 0.1 | 1 long made-up join(s) to check |
| 1064 | `nad-nadrazim-belveder` | 0.1 | 1 long made-up join(s) to check |
| 1065 | `niederalpl` | 0.1 | 1 long made-up join(s) to check |
| 1066 | `okutadami-maruyama` | 0.1 | 1 long made-up join(s) to check |
| 1067 | `powder-ridge` | 0.1 | 1 long made-up join(s) to check |
| 1068 | `powder-ridge-minnesota` | 0.1 | 1 long made-up join(s) to check |
| 1069 | `resort-jilin-8ee1c9` | 0.1 | 1 long made-up join(s) to check |
| 1070 | `riihivuori` | 0.1 | 1 long made-up join(s) to check |
| 1071 | `saint-gree-di-viola` | 0.1 | 1 long made-up join(s) to check |
| 1072 | `saint-hilaire-du-touvet` | 0.1 | 1 long made-up join(s) to check |
| 1073 | `sarn-heinzenberg` | 0.1 | 1 long made-up join(s) to check |
| 1074 | `siglufjordur` | 0.1 | 1 long made-up join(s) to check |
| 1075 | `sipark-matraszentistvan` | 0.1 | 1 long made-up join(s) to check |
| 1076 | `skiwelt-schoneck` | 0.1 | 1 long made-up join(s) to check |
| 1077 | `solheisen` | 0.1 | 1 long made-up join(s) to check |
| 1078 | `sotwiny-arena` | 0.1 | 1 long made-up join(s) to check |
| 1079 | `sunburst` | 0.1 | 1 long made-up join(s) to check |
| 1080 | `sunridge` | 0.1 | 1 long made-up join(s) to check |
| 1081 | `swiss-valley-lodge` | 0.1 | 1 long made-up join(s) to check |
| 1082 | `tanvaldsky-spicak` | 0.1 | 1 long made-up join(s) to check |
| 1083 | `vivaldi-park-skiworld` | 0.1 | 1 long made-up join(s) to check |
| 1084 | `washigatake` | 0.1 | 1 long made-up join(s) to check |
| 1085 | `365-imajo-365` | 0.1 | 1 long made-up join(s) to check |
| 1086 | `bryce` | 0.1 | 1 long made-up join(s) to check |
| 1087 | `cienkow` | 0.1 | 1 long made-up join(s) to check |
| 1088 | `echo-valley-washington` | 0.1 | 1 long made-up join(s) to check |
| 1089 | `fox-hill` | 0.1 | 1 long made-up join(s) to check |
| 1090 | `iwate-kogen-snow-park` | 0.1 | 1 long made-up join(s) to check |
| 1091 | `jiigatake-snow` | 0.1 | 1 long made-up join(s) to check |
| 1092 | `katashina-kogen` | 0.1 | 1 long made-up join(s) to check |
| 1093 | `krasnaya-glinka` | 0.1 | 1 long made-up join(s) to check |
| 1094 | `lagorai` | 0.1 | 1 long made-up join(s) to check |
| 1095 | `oslo-skisenter` | 0.1 | 1 long made-up join(s) to check |
| 1096 | `rathvel` | 0.1 | 1 long made-up join(s) to check |
| 1097 | `resort-north-ossetia-alania` | 0.1 | 1 long made-up join(s) to check |
| 1098 | `rhemes-notre-dame` | 0.1 | 1 long made-up join(s) to check |
| 1099 | `rros-alpinsenter-hummelfjell` | 0.1 | 1 long made-up join(s) to check |
| 1100 | `saint-cergue` | 0.1 | 1 long made-up join(s) to check |
| 1101 | `saint-george` | 0.1 | 1 long made-up join(s) to check |
| 1102 | `salla` | 0.1 | 1 long made-up join(s) to check |
| 1103 | `sanlaiva` | 0.1 | 1 long made-up join(s) to check |
| 1104 | `shinshu-matsumoto-nomugitoge` | 0.1 | 1 long made-up join(s) to check |
| 1105 | `skiarena-fackovske-sedlo` | 0.1 | 1 long made-up join(s) to check |
| 1106 | `sveitsin-hiihtokeskus` | 0.1 | 1 long made-up join(s) to check |
| 1107 | `tateyama-sanroku` | 0.1 | 1 long made-up join(s) to check |
| 1108 | `ulricehamn-skicenter` | 0.1 | 1 long made-up join(s) to check |
| 1109 | `winghills-shiratori` | 0.1 | 1 long made-up join(s) to check |
| 1110 | `winsport-canada-olympic-park` | 0.1 | 1 long made-up join(s) to check |
| 1111 | `alpe-devero` | 0.1 | 1 long made-up join(s) to check |
| 1112 | `amden-arvenbuel` | 0.1 | 1 long made-up join(s) to check |
| 1113 | `avers` | 0.1 | 1 long made-up join(s) to check |
| 1114 | `bachledova-dolina` | 0.1 | 1 long made-up join(s) to check |
| 1115 | `bankut-siklub` | 0.1 | 1 long made-up join(s) to check |
| 1116 | `bila-bila` | 0.1 | 1 long made-up join(s) to check |
| 1117 | `hornindal-skisenter` | 0.1 | 1 long made-up join(s) to check |
| 1118 | `kaimaktsalan` | 0.1 | 1 long made-up join(s) to check |
| 1119 | `kawaba-kawaba-suki-ba` | 0.1 | 1 long made-up join(s) to check |
| 1120 | `kyowa-snow-park` | 0.1 | 1 long made-up join(s) to check |
| 1121 | `las-araucarias-formerly-llaima` | 0.1 | 1 long made-up join(s) to check |
| 1122 | `long-lake` | 0.1 | 1 long made-up join(s) to check |
| 1123 | `maple-ridge` | 0.1 | 1 long made-up join(s) to check |
| 1124 | `milzkalns` | 0.1 | 1 long made-up join(s) to check |
| 1125 | `mont-du-lac` | 0.1 | 1 long made-up join(s) to check |
| 1126 | `monte-popolo-eben-im-pongau` | 0.1 | 1 long made-up join(s) to check |
| 1127 | `novinki` | 0.1 | 1 long made-up join(s) to check |
| 1128 | `postalm` | 0.1 | 1 long made-up join(s) to check |
| 1129 | `rangger-kopfl` | 0.1 | 1 long made-up join(s) to check |
| 1130 | `rein-in-taufers-riva-di-tures-rein-in-ta` | 0.1 | 1 long made-up join(s) to check |
| 1131 | `resort-hebei-aad9d1` | 0.1 | 1 long made-up join(s) to check |
| 1132 | `resort-henan` | 0.1 | 1 long made-up join(s) to check |
| 1133 | `resort-liaoning-ab0f23` | 0.1 | 1 long made-up join(s) to check |
| 1134 | `resort-sichuan-75041c` | 0.1 | 1 long made-up join(s) to check |
| 1135 | `san-bernadino-pian-cales` | 0.1 | 1 long made-up join(s) to check |
| 1136 | `san-vito-di-cadore` | 0.1 | 1 long made-up join(s) to check |
| 1137 | `sciistica-ventasso-laghi` | 0.1 | 1 long made-up join(s) to check |
| 1138 | `serre-eyraud` | 0.1 | 1 long made-up join(s) to check |
| 1139 | `silichy` | 0.1 | 1 long made-up join(s) to check |
| 1140 | `skiareal-horni-domky-lysa-hora` | 0.1 | 1 long made-up join(s) to check |
| 1141 | `stacja-narciarska-mae-ciche` | 0.1 | 1 long made-up join(s) to check |
| 1142 | `valdelen` | 0.1 | 1 long made-up join(s) to check |
| 1143 | `yuzawa-park-yuzawa-paku-suki-ba` | 0.1 | 1 long made-up join(s) to check |
| 1144 | `aizu-kogen-takahata` | 0.1 | 1 long made-up join(s) to check |
| 1145 | `appalachian-mountain` | 0.1 | 1 long made-up join(s) to check |
| 1146 | `auronzo` | 0.1 | 1 long made-up join(s) to check |
| 1147 | `badger-pass` | 0.1 | 1 long made-up join(s) to check |
| 1148 | `budor-skitrekk` | 0.1 | 1 long made-up join(s) to check |
| 1149 | `cannonsburg` | 0.1 | 1 long made-up join(s) to check |
| 1150 | `degersheim` | 0.1 | 1 long made-up join(s) to check |
| 1151 | `dry-hill` | 0.1 | 1 long made-up join(s) to check |
| 1152 | `elysian-gangchon` | 0.1 | 1 long made-up join(s) to check |
| 1153 | `greenpia-onuma` | 0.1 | 1 long made-up join(s) to check |
| 1154 | `hida-funayama-snow-arkopia` | 0.1 | 1 long made-up join(s) to check |
| 1155 | `kiental` | 0.1 | 1 long made-up join(s) to check |
| 1156 | `kirpichiki` | 0.1 | 1 long made-up join(s) to check |
| 1157 | `liepkalnis-lipowka` | 0.1 | 1 long made-up join(s) to check |
| 1158 | `little-hill` | 0.1 | 1 long made-up join(s) to check |
| 1159 | `malyovitsa` | 0.1 | 1 long made-up join(s) to check |
| 1160 | `miyagi-zao-shichikashuku` | 0.1 | 1 long made-up join(s) to check |
| 1161 | `nagyvillam-sipalya-visegrad` | 0.1 | 1 long made-up join(s) to check |
| 1162 | `nowa-osada` | 0.1 | 1 long made-up join(s) to check |
| 1163 | `oberholz-farner` | 0.1 | 1 long made-up join(s) to check |
| 1164 | `okunakayamakogen` | 0.1 | 1 long made-up join(s) to check |
| 1165 | `orava-snow` | 0.1 | 1 long made-up join(s) to check |
| 1166 | `paseky-nad-jizerou` | 0.1 | 1 long made-up join(s) to check |
| 1167 | `pelion-agriolefkes-centre` | 0.1 | 1 long made-up join(s) to check |
| 1168 | `shijinglong` | 0.1 | 1 long made-up join(s) to check |
| 1169 | `skalafell` | 0.1 | 1 long made-up join(s) to check |
| 1170 | `skilift-oberiberg` | 0.1 | 1 long made-up join(s) to check |
| 1171 | `snow-snake` | 0.1 | 1 long made-up join(s) to check |
| 1172 | `tengendai-kogen` | 0.1 | 1 long made-up join(s) to check |
| 1173 | `vallasen-hallandsas` | 0.1 | 1 long made-up join(s) to check |
| 1174 | `alpine-valley-ohio` | 0.1 | 1 long made-up join(s) to check |
| 1175 | `areal-kycerka` | 0.1 | 1 long made-up join(s) to check |
| 1176 | `ausblick-hill` | 0.1 | 1 long made-up join(s) to check |
| 1177 | `beijing-yuyang-international` | 0.1 | 1 long made-up join(s) to check |
| 1178 | `brandywine` | 0.1 | 1 long made-up join(s) to check |
| 1179 | `buron` | 0.1 | 1 long made-up join(s) to check |
| 1180 | `certov-javorniky` | 0.1 | 1 long made-up join(s) to check |
| 1181 | `chateraise-valley-koumi` | 0.1 | 1 long made-up join(s) to check |
| 1182 | `col-de-marcieu` | 0.1 | 1 long made-up join(s) to check |
| 1183 | `fideriser-heuberge` | 0.1 | 1 long made-up join(s) to check |
| 1184 | `figura-praded` | 0.1 | 1 long made-up join(s) to check |
| 1185 | `hagenberg` | 0.1 | 1 long made-up join(s) to check |
| 1186 | `hirugano-kogen` | 0.1 | 1 long made-up join(s) to check |
| 1187 | `hohwald-beatenberg` | 0.1 | 1 long made-up join(s) to check |
| 1188 | `iox-arosa` | 0.1 | 1 long made-up join(s) to check |
| 1189 | `jasenska-dolina` | 0.1 | 1 long made-up join(s) to check |
| 1190 | `jaunpass` | 0.1 | 1 long made-up join(s) to check |
| 1191 | `liftanlagen-oberwilhams` | 0.1 | 1 long made-up join(s) to check |
| 1192 | `norn-minakami` | 0.1 | 1 long made-up join(s) to check |
| 1193 | `nybroberget` | 0.1 | 1 long made-up join(s) to check |
| 1194 | `resort-beijing-343375` | 0.1 | 1 long made-up join(s) to check |
| 1195 | `resort-hebei-b2201b` | 0.1 | 1 long made-up join(s) to check |
| 1196 | `resort-hebei-d6b4a4` | 0.1 | 1 long made-up join(s) to check |
| 1197 | `shirakabako-royal-hill` | 0.1 | 1 long made-up join(s) to check |
| 1198 | `skiareal-kuncice` | 0.1 | 1 long made-up join(s) to check |
| 1199 | `snowcruse-onze` | 0.1 | 1 long made-up join(s) to check |
| 1200 | `takamine-mountain-park` | 0.1 | 1 long made-up join(s) to check |
| 1201 | `turufjell-skisenter` | 0.1 | 1 long made-up join(s) to check |
| 1202 | `volda-skisenter` | 0.1 | 1 long made-up join(s) to check |
| 1203 | `wolzenalp` | 0.1 | 1 long made-up join(s) to check |
| 1204 | `woodward` | 0.1 | 1 long made-up join(s) to check |
| 1205 | `fujimi-panorama` | 0.1 | 1 long made-up join(s) to check |
| 1206 | `fulufjellet-alpinsenter` | 0.1 | 1 long made-up join(s) to check |
| 1207 | `hocheck-erlebnisberg-oberaudorf` | 0.1 | 1 long made-up join(s) to check |
| 1208 | `juwel-reith-im-alpbachtal` | 0.1 | 1 long made-up join(s) to check |
| 1209 | `kliny` | 0.1 | 1 long made-up join(s) to check |
| 1210 | `kouty` | 0.1 | 1 long made-up join(s) to check |
| 1211 | `kristberg-silbertal` | 0.1 | 1 long made-up join(s) to check |
| 1212 | `le-granier` | 0.1 | 1 long made-up join(s) to check |
| 1213 | `makov` | 0.1 | 1 long made-up join(s) to check |
| 1214 | `makov-kasarne` | 0.1 | 1 long made-up join(s) to check |
| 1215 | `mulligan-s-hollow` | 0.1 | 1 long made-up join(s) to check |
| 1216 | `ojiro` | 0.1 | 1 long made-up join(s) to check |
| 1217 | `resort-beijing-050860` | 0.1 | 1 long made-up join(s) to check |
| 1218 | `rosswald` | 0.1 | 1 long made-up join(s) to check |
| 1219 | `sunnmrsalpane-skiarena-fjellseter` | 0.1 | 1 long made-up join(s) to check |
| 1220 | `vernar-studnicky` | 0.1 | 1 long made-up join(s) to check |
| 1221 | `victor-constant` | 0.1 | 1 long made-up join(s) to check |
| 1222 | `ward` | 0.1 | 1 long made-up join(s) to check |
| 1223 | `zacler-arrakis` | 0.1 | 1 long made-up join(s) to check |
| 1224 | `boston-mills` | 0.1 | 1 long made-up join(s) to check |
| 1225 | `naspa-garden-nasupa-suki-gaden` | 0.1 | 1 long made-up join(s) to check |
| 1226 | `sonnenbuhl` | 0.1 | 1 long made-up join(s) to check |
| 1227 | `fukui-izumi` | 0.1 | 1 long made-up join(s) to check |

### Items 13 to 19 (2026-12-14), listed, nothing fixed
Preview only, no map changed. Each needs a source the resort itself shows, or an owners' decision:
- 13 Bear Valley: 19 auto-built dead ends, no resort list or typed source. Listed.
- 14 Immenstadt: map has 0 runs and 2 lifts (4 lift ends loose). Needs runs added from a resort source. Listed.
- 15 Les Deux Alpes: 4 doubled pairs, mostly unnamed runs (Bellecombe and Whoops de Bellecombe are different features). No source says they are the same run. Listed.
- 16 Tignes - Val d'Isere: Col Pers (6 km) and the two Balme couloirs are freeride routes; no source on joins. Listed.
- 17 Deer Valley: Georgeanna, Tycoon, Molly's, Black Forest and Flat Iron dead ends need the resort map read at full size. Listed.
- 18 Snowbasin: Blackbird, Porky Nose, Kiko and the Sister's Bowl Traverse need the resort map read. Listed.
- 19 Wolf Creek: the resort's 2025-26 painted map (skimap 45863) shows Horseshoe Bowl, Alberta Peak, Sleeping Beauty Glades and Camino Del Monte Sol inside the area, reached by marked hike-to gates (pink "G" lines) along the ridge. "No lift reaches" is expected for these. Hike links need exact gate positions from a full-size read; left listed.

### Items 20 to 25 (2026-12-14), listed, nothing fixed
- 20 Snow Space Salzburg: the 5 runs no lift reaches are 15 to 160 m beginner bits beside lifts that are missing from the map (Beginnerlift Flachauwinkl and Kleinarl, Highliner I, Panorama Link and the shuttles). Adding lifts needs their positions from the resort's own map. Listed.
- 21 GrandValira: Daina ~ Speedcheck is a timed race course (zone "race") drawn on purpose over Daina, not a doubled run. The other pair (unnamed run 246 / Jardi de neu) and the Funicamp 1 lift ends have no source. Listed.
- 22 Saalbach Hinterglemm: the four dead ends (Wallegghof, Kendlhof, Eibing routes) are valley ski routes that end at farms or walking paths; the resort lists them as routes. Left as they are. Listed.
- 23 Espace Diamant: dead ends are old closed pistes (Epervier, Aigle, GBU: "ancienne") and Les Pres; no source for joins. Listed.
- 24 Crystal Mountain: Three Way Exit Chute, Pickhandle Ridge and the employee-housing runs need the resort map read. Listed.
- 25 Alpe d'Huez: 1 lift end, 1 doubled run; no source. Listed.

### Items 26 to 29 (2026-12-14), listed, nothing fixed
- 26 Arapahoe Basin: the 11 dead ends are East Wall and hike-to terrain (Steep Gully 1 to 5, Lightning Trees, Crags, Janitors Only, The Cellar, Bald Spot, Grand Portage). Their exits need the resort's trail map read at full size. Listed.
- 27 Wildkogel: Autobahn (way 1104058286, 1464 m) sits 83% on Pfeifferkoepfl ("Autobahn") (way 48214568, 2425 m); probably the same piste mapped twice, but no resort source names it, so no way is dropped. Listed.
- 28 Marmolada: Serrai di Sottoguda is a gorge route; the two loose lift ends are the Coston d'Antermoja lift ends, no resort list. Listed.
- 29 Zillertal Arena: five doubled pairs between unnamed runs and numbered pistes (33, 31b, 33a); no source. Listed.

### Items 30 to 48 (2026-12-14), listed, nothing fixed
No resort source settles any of these; each was checked with `check_connections.py` and the cause noted.
- 30 Anzere: five short unnamed runs (54 to 115 m) and Chemin de Probon end nowhere; two doubled pairs. Listed.
- 31 Feldberg: Wolfsgruebleweg (626 m), Hinterwaldabfahrt (98 m) and Dr.-Fredy-Stober-Strasse (12 m, a road) are not reached. The 12 m road looks like a mapping leftover; needs the resort's piste plan. Listed.
- 32 Kitzbuehel, 33 St. Anton, 34 La Molina, 35 Idre Fjaell: dead ends and climbing runs from the auto build; the whole-check column lists lifts joined on the ground but missing from the map. Adding lifts needs their positions from the resort. Listed.
- 36 Keystone, 37 Pila, 39 Montgenevre, 40 Solitude: dead ends and the "99" family at Montgenevre (99 bis bassa, 99 tris) need the resort map read. Listed.
- 38 Les Contamines: the Veleray lift (base and top) is cut off from the other lifts; the resort map is needed to see how it is reached. Listed.
- 41 Arai Snow, 44 Kasprowy Wierch, 45 Utah Olympic Park, 46 Hochfelln: the loose lift ends are gondola, cable car or training-chair bases with no piste coming down (Kasprowy Cable Car middle station, Arai Gondola base, Nordic and Freestyle chairs, Poschleitnlift). Probably true to the resorts, not map faults. Listed.
- 42 Mount Washington: Billabong and one 1,600 m unnamed run lead nowhere. Listed.
- 43 Palisades Tahoe: Lower 40 Gully, Lower 40 Gully South and Outer Outer Outer are out-of-bounds style names; Palisades is rating-checked, so these need the resort map. Listed.
- 47 Val Thorens: Le Lac de Lou, Boulevard Cumin and Bruyeres are long off-piste or valley routes. Listed.
- 48 Le Grand Domaine: Combe de Beaudin and Combe du Beaudin are 83% on the same ground over 1.8 km (probably one run named twice); the resort's own name is needed before one is dropped. Listed.

### Items 49 to 61 (2026-12-14), listed, nothing fixed
- 49 Areches Beaufort: Le Grand Rognoux, Perdrix and La Forclaz are not reached by a lift; need the resort map. Listed.
- 50 Telluride, 52 Courchevel-Meribel, 53 Verbier-4 Vallees, 54 Arosa Lenzerheide, 55 Planai-Hochwurzen, 57 Sun Peaks, 58 Mammoth: a few dead ends, climbing runs and doubled pairs from the auto build; no source names a fix. Listed.
- 51 Cardrona Alpine: WTC (366 m) and Mr. Anderson (563 m) are not reached. Needs the resort's map. Listed.
- 56 Saint-Luc - Chandolin: Prilett (873 m) and Prilet (810 m) look like one run spelled two ways, and "34 - Bisses" is 7 m; the resort's own spelling is needed. Listed.
- 59 Whitewater: False Signal (225 m) starts 151 m past its join. Listed.
- 60 Bad Kleinkirchheim: Ski- und Rodelweg Woellaner Nock is a toboggan and ski track; FIS K70 is a ski-jump hill run. Listed.
- 61 Cerro Catedral: La laguna (1,617 m) is a long route past its last join. Listed.

### Map-reading pass (owners chose this, 2026-12-14), most-visited first
- Wolf Creek: FIXED on `claude/quality-wolf-creek` (preview only). Hike links from Alberta Lift (top) to Horseshoe Bowl, Sleeping Beauty Glades and Camino Del Monte Sol, and from Treasure Stoke (top) to Alberta Peak, from the resort's 2025-26 map (marked hike-to gates inside the boundary). Runs no lift reaches 4 to 0. Walks are 1.0 to 1.6 km. The rebuild picked up fresh OpenStreetMap changes (185 to 191 runs), so do not push this map live as it is without a check.
- Deer Valley: read the 2026-27 map (skimap 49250). Black Forest, Tycoon and the other dead-end runs are real runs off Bald Mountain, but the painting does not show which run each one's bottom meets, so no join can be set. Still listed.
- Wildkogel: the resort map (skimap 41569) numbers its pistes and has no "Autobahn" label, so it cannot say whether Autobahn and Pfeifferkoepfl ("Autobahn") are one run. Still listed.
- Snowbasin: skimap has no winter trail map for the last two years (only summer and bike maps), so there is nothing from the resort to read. Still listed.
- Saint-Luc - Chandolin: the skimap area in the config (992) is the Grimentz-Zinal-Vercorin map; the summer bike leaflet and the Anniviers piste map do not show Saint-Luc's Prilett/Prilet. The config's skimap id looks wrong for Saint-Luc; a correct Saint-Luc piste map is needed. Still listed.
- Les Deux Alpes: the 2026-27 sector maps exist (skimap 49448 and sectors) but the doubled pairs are unnamed runs, which a map cannot name. Still listed.
- Le Grand Domaine: the 2026 map (skimap 43365) has no readable text layer; Beaudin spelling needs a full-size read. Still listed.
- Tignes - Val d'Isere: the dead ends are Col Pers and the two Balme couloirs (freeride routes), not run joins. Still listed.

### Items 62 to 100 (2026-12-14), not examined one by one
Scores are 4.5 to 7.3: one to five small items each (a doubled pair, a climbing run, a loose lift end, a short dead end). They are the same kinds already seen in items 13 to 61, where none could be settled without the resort's own map at full size. The single loose lift ends (Hassela, Nozawa Onsen, Kampenwand, Macugnaga-Moro, Severni svahy, Lavarone, Kongsberg) are most likely valley-station lifts with no piste coming down, as at Arai Snow and Kasprowy Wierch. No map changed.

## Resume note (2026-12-14)


Resume at item 30. Items 13-29 are listed above. Rebuilt Whistler, Powder Mountain and Banff builds carry fresh-OSM drift: do not push them live as they are.
