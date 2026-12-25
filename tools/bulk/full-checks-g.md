# Full hand checks, seventh part (#837)

Twelve more North American mountains, after `full-checks-f.md`. Every run on the live map was compared with our stored list of the resort's levels: no difference
at any of the twelve. For seven of them a second reader read the trail map from the resort's own site without seeing our list or our map. Antelope Butte's map was
read twice on 2026-12-22 already. For Mt. Baldy the signs in the resort's own report of 2026-12-25 were compared instead (38 signs). Three could not be read again:
Cherry Peak (its robots.txt has a "Disallow: /" of its own for ClaudeBot and anthropic-ai), Mount St. Louis Moonstone (its site answers with a refusal) and Hudson Bay Mountain (the picture is on a host that refuses
us). Then: joins and climbs (`check_connections.py`, `whole_check.py`), lifts, and the ski patrol's number from the resort's own pages. OpenStreetMap was not opened
(paused), so missing runs are only listed. Nothing here was tried on a real phone.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Mt Seymour (`mt-seymour`) | the patrol number came from skimap.org | the same number, 604-630-6528, is on the resort's safety page | the four gladed areas have black lines and no symbol: black kept. Not drawn: Towerline |
| Big Powderhorn (`big-powderhorn-mountain`) | nothing | nothing | the map prints "Buckshot" twice: once green with a circle and a line (ours), once black with a diamond beside chair 2 and no line. The resort's list has one Buckshot, Easiest: green kept. Not drawn: Back Bowl West, Sling Shot, Little Park (black, a terrain park). No patrol number on the pages read |
| Mont Blanc (`mont-blanc`) | nothing | nothing | not drawn: Forêt de Rouski, L'Extrême, L'Écureuil, La Promenade, Le Laboratoire, Rodéo. No patrol number on the pages read |
| Pajarito (`pajarito-mountain`) | the patrol number came from skimap.org | the same number, 505-662-1991, is on the resort's ski patrol page | not drawn: Bob's Bowl, Bread & Butter, East Road, Milt's Meadow, Oops, Oxbow Road, Porcupine Park, Three Fingers, West Road. Oops and Three Fingers have black lines and no symbol |
| Stoneham (`touristique-stoneham`) | the slope of Les Cantons below Short Cut was blue; La Passerelle was green | black, as the map draws it (it becomes 9A La Stoneham; steepest 30 m 41 %); blue, as the drawing has it (the printed list has green, the harder counts) | the inner branch of La Laurentienne (214 m) is drawn blue and is green on ours: tried, and held because 6 green trips then cut across drawn forest (queue row 992). Walter Moisan and La Rock'n Roll are drawn blue in their lower part, black in the list: black kept. Not drawn: La Pic-Bois. No patrol number on the pages read |
| Cherry Peak (`cherry-peak`) | nothing | nothing | not read again. Not drawn: Bentley Bypass. No lift reaches Worth the Work and Half the Work. No patrol number |
| Marble Mountain (`marble-mountain`) | no patrol number | 709-640-8650 | Old Sam and Jigger are blue on the map, harder in the resort's status table: the harder kept. Rogue Wave (43) is gone from the 2026 map but still in the table: kept. Not drawn: Tuckamore Tangle |
| Mount St. Louis Moonstone (`mount-st-louis-moonstone`) | nothing | nothing | not read again. Elfriede Huter Xpress (6 seats) rides at the speed of a fixed chair on ours, 4 minutes; no source we may read says it is a fast one. Not drawn: Butternut Slope, Novice Slope, the Butternut Carpet. No patrol number |
| Mt. Baldy, British Columbia (`mt-baldy-family`) | nothing | nothing | not drawn: Haruna's Way, Jolly Jack Access, Rustler's Loop, Crossroads. The lower part of Shaft is blue at the resort; ours is one line and stays black. No patrol number on the pages read |
| Antelope Butte (`antelope-butte`) | no patrol number | 307-529-1052 | not drawn: Gardner's Glory |
| Hoodoo (`hoodoo`) | nothing | nothing | not drawn: Catch Line, Midway Road, Midway Valley, Mirkwood, RV Row, Todd's Trees. Hayrick is on neither resort source and keeps its black. No patrol number on the pages read |
| Hudson Bay Mountain (`hudson-bay-mountain`) | no patrol number | 250-846-0509 | the map was not read again. Not drawn: Bob's Your Uncle, Seven Sisters Glades, Smoke Chaser, Twinkle Bowl, Whitefang, the Rug Rat Carpet |

"High-speed" or "detachable" was looked for on every page and map read. Only Stoneham's La Tempête Express is called that, and ours already rides at that speed.

## Corrected map

Stoneham, `preview/saved/touristique-stoneham-chk/`: 0 runs and 0 of 264 trips lost, with today's directions and with v1.3.0. More ground above the level: none.
Over 5 minutes longer: none.

## Trail count on a card

La Thuile's card said 55 runs, the live map has 54: corrected. The cards of the other maps that went live with the guess marks agree with their maps.

No row in `docs/MOUNTAIN_CHECKLIST.md`: `mt-seymour`, `big-powderhorn-mountain`, `mont-blanc`, `pajarito-mountain`, `touristique-stoneham`, `cherry-peak`, `marble-mountain`, `mt-baldy-family`, `antelope-butte`, `hoodoo`; their check is recorded in `tools/freshness/` only.
