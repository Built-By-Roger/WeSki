# Steep joins, third part: all live maps measured (2026-12-23)

Follows `steep-joins.md` (branch `claude/hand-check-aerial`) and `steep-joins-ne2.md`. Same measure: a made-up join of 40 m or more
whose straight line crosses 20 m or more of ground over 35°, told to a black skier without a warning. Measured on the 1,278 live maps
the other two lists do not treat; the remaining 68 of the 1,346 are theirs.

- **Corrected: 42 joins on 26 maps** (23 taken out, 19 with a level of their own). Coordinates (longitude, latitude), builds and live builds:
  `steep-joins-ny.json`, in the form of ne2's list.
- **Taken out:** another way exists and no way is lost at any level. Nearly always a drawn run, sometimes after a gentle link. Not so at
  Yuzawa Kogen (a path of 262 m goes round, up to 33°), at Klínovec (the join climbed 31 m from the lift foot; the lift goes there),
  at Jackson Hole's Paint Brush and Crested Butte's two joins into Teocalli Bowl (only with a lift; those two were 388 and 595 m straight
  across gullies).
- **Own level:** the only way, or the other way is just as steep. Expert from 60 % over 30 m or over ground of about 42°, else black. Nothing is
  drawn. Expert as well at Aspen Highlands' and Crystal Mountain's traverses that only lead from one expert run to another.
- **Sources:** terrain and our own drawn runs only; no resort map. Judged twice, the second time blind from the pictures (two readers, half
  each). Where a reader was stricter, the stricter answer was taken for Aspen Highlands, Kirkwood (Boylermaker to Bogie's Slide),
  Crystal Mountain (Lower Field to Divider Chute) and Jackson Hole (South Hoback). Where a reader could not see a way round in the
  picture, it was looked up in the map's own directions.
- **Runs cut off** (`tools/check_lost_runs.mjs`): none on 25 of the 26. At Snowbasin, Mt. Ogden Bowl loses its way (see below).
- **Snowbasin, Mt. Ogden Chute to Mt. Ogden Bowl (57°, 114 m of drop): taken out** (build 517da7304c7b). The resort's 2025-26 map, read by
  two readers in ne1's session, draws no line into the bowl, only control gates on its edge. The run stays on the map without directions
  ("no way" in `tests/fixtures/connections/snowbasin.json`; the test that accepts this note is on `claude/hand-check-ne1`).
- **To look at with a resort map:** Crystal Mountain, Otto Bahn to O-Meadows (56°). No session has a map of it. Both readers of the pictures
  would take it out, but then no way leads to that run. It warns as expert now.
- **Left as they are:** Jay Peak (edge of a plateau; the reader was unsure), Kranjska Gora 2, Madarao and Schlick 2000 (level along a bank).
  Joins that lead only to hidden runs: Crystal Mountain (Greg's Gulch), Jackson Hole (1293308186), Pra Loup (one).

| map | from | to | length | steepest ground | over 35° | steepest 30 m | what was done |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `big-sky` | Lone Tree Face, Horseshoe, 1461440209 | Obsidian | 103 m | 42° | 42 m | 36 % | taken out |
| `big-sky` | Yeti Traverse, top of Lone Peak Tram | Big Couloir | 97 m | 50° | 33 m | 100 % | taken out |
| `big-sky` | 1366368874 | Zucchini Patch | 42 m | 36° | 29 m | 55 % | own level: black |
| `mt-bachelor` | West Ridge | Cirque Bowl | 93 m | 51° | 22 m | 83 % | own level: expert |
| `mt-baldy` | Snowball Point, top of Chair 2 | Bentley's Dream | 106 m | 40° | 35 m | 77 % | taken out |
| `skiareal-klinovec` | Jáchymovská, foot of Mapy.com Express | Lázeňská | 73 m | 36° | 38 m | 53 % | taken out |
| `montgenevre` | top of Chalmettes | La Treversée, 720944697 | 88 m | 39° | 28 m | 62 % | taken out |
| `montgenevre` | 100 alta bis | Valle dei Mandarini | 214 m | 36° | 22 m | 57 % | own level: black |
| `park-city` | top of Ninety-Nine 90 Express | Moraine, Fantasy Ridge | 65 m | 41° | 29 m | 82 % | taken out |
| `yuzawa-kogen` | 1238347548 | foot of Lift | 125 m | 39° | 24 m | 71 % | taken out |
| `ankogel-mallnitz` | top of Ankogelbahn 1 | 101865393 | 85 m | 37° | 28 m | 56 % | taken out |
| `crested-butte-mountain` | Schofield Road | Jack in the Box Glades | 388 m | 38° | 58 m | 50 % | taken out |
| `crested-butte-mountain` | Schofield Road | Schnoid's | 595 m | 45° | 78 m | 93 % | taken out |
| `crested-butte-mountain` | North Face Cliffs | High Life | 187 m | 47° | 36 m | 79 % | own level: expert |
| `crystal-mountain` | Otto Bahn | O-Meadows | 190 m | 56° | 76 m | 126 % | own level: expert |
| `crystal-mountain` | Lower Field | Divider Chute | 46 m | 36° | 46 m | 7 % | own level: expert |
| `crystal-mountain` | Upper Otto Bahn | Bruce's Bowl | 90 m | 46° | 24 m | 88 % | own level: expert |
| `crystal-mountain` | Otto Bahn | Left Angle Trees | 54 m | 39° | 38 m | 65 % | own level: expert |
| `crystal-mountain` | top of Chair 6 | Upper Field | 101 m | 37° | 32 m | 57 % | own level: black |
| `crystal-mountain` | Upper Field | Rabbit Ears | 67 m | 37° | 28 m | 69 % | own level: expert |
| `jackson-hole` | Horn's Hole Traverse, Expert Chutes | Paint Brush | 210 m | 37° | 28 m | 41 % | taken out |
| `jackson-hole` | South Hoback | 1363957790 | 190 m | 37° | 22 m | 17 % | own level: black |
| `kashimayari-snow` | 丸山ゲレンデコース, top of 7th Pair Lift | 丸山バイパスAコース | 47 m | 39° | 23 m | 69 % | taken out |
| `les-contamines` | Retour Lay | foot of Montjoie | 68 m | 37° | 21 m | 71 % | taken out |
| `mont-blanc` | top of Quad Nord | Beaujolais | 73 m | 42° | 22 m | 84 % | taken out |
| `piancavallo` | 256589776, top of Seggiovia Tremol 1 | Variante Salomon | 66 m | 41° | 23 m | 76 % | taken out |
| `sugar-bowl` | top of Crow's Peak | Crow's Nest Glades | 267 m | 38° | 26 m | 56 % | own level: black |
| `whitewater` | Jann's Gully | Goat's | 94 m | 45° | 96 m | 9 % | own level: expert |
| `whitewater` | Goat Trees | Jann's Gully | 318 m | 47° | 266 m | 21 % | own level: expert |
| `kirkwood-mountain` | Larry's Lip | One Man Chute | 58 m | 45° | 48 m | 94 % | own level: expert |
| `kirkwood-mountain` | Boylermaker | Bogie's Slide | 198 m | 36° | 44 m | 18 % | own level: black |
| `snowbasin` | Mt. Ogden Chute | Mt. Ogden Bowl | 193 m | 57° | 137 m | 120 % | taken out |
| `sugarloaf` | top of Timberline | Hard Track, High Rigger (Back Side), Adrenaline Rush | 458 m | 40° | 30 m | 79 % | taken out |
| `sugarloaf` | top of Timberline | Hard Track, Awesome | 529 m | 38° | 56 m | 78 % | taken out |
| `damuls-mellau` | top of Sunnegg | Skiroute Sunnegg Nord | 109 m | 40° | 28 m | 78 % | taken out |
| `itoigawa-seaside-valley` | 455172553, 455172554, top of Lift | 455172550 | 78 m | 36° | 22 m | 50 % | taken out |
| `kristberg-silbertal` | top of Sattellift | 131677003 | 82 m | 39° | 24 m | 77 % | taken out |
| `leysin` | 48740097, 98328693 | 63407968, 98328720, foot of Brion - Les Fers | 82 m | 40° | 24 m | 80 % | taken out |
| `leysin` | 98328693 | 63407968, 98328720, foot of Brion - Les Fers | 81 m | 39° | 22 m | 74 % | taken out |
| `willamette-pass` | Where's Waldo | SDN | 55 m | 38° | 24 m | 74 % | own level: expert |
| `willamette-pass` | top of Peak 2 Lift | SDN | 63 m | 38° | 24 m | 71 % | own level: expert |
| `aspen-highlands` | Flip's Leap | Ballroom | 66 m | 41° | 46 m | 15 % | own level: expert |
