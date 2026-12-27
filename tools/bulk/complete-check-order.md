# Complete check with aerial photos: which mountain next

Started 2026-12-27 (#837). New here is only the photo step (`tools/align_trails.py`, step 9 of `hand-check-method.md`): do the runs lie on their cuts, are the lifts in their place, is there a run with no cut at all. The mountains are those in the USA, Switzerland, France, Austria and Japan whose aerial check is not recorded as done, in the order of `hand-check-priority.md` (its first 120, then runs + 3 x lifts). "Shift only": the record shows a test of the whole map's offset, but no run looked at.

**Photo hosts, robots.txt read 2026-12-27** (`node tools/dev/robots.mjs <host>`):

| Country | Host | Answer |
| --- | --- | --- |
| USA | imagery.nationalmap.gov | **stop:** 403 |
| Switzerland | wms.geo.admin.ch | **stop:** a web page instead of robots.txt |
| France | data.geopf.fr | none (404): open |
| Austria | mapsneu.wien.gv.at | none (404): open |
| Japan | cyberjapandata.gsi.go.jp | none (404): open |

No photo is asked for from a closed host. US and Swiss mountains wait until the owner has decided about those two hosts' terms of use.

| Country | Aerial check recorded | Still open |
| --- | --- | --- |
| USA | 114 | 213 |
| Switzerland | 8 | 83 |
| France | 27 | 76 |
| Austria | 35 | 69 |
| Japan | 51, and 2 "edges only" | 78 |

"Edges only": Madarao (`madarao-kogen-mountain`), **edges only, photo older than the runs** (`aerial-check-japan-1.md`). It is not counted as done: the middle waits for a newer photo. Pippu (`pippu-slopes-pippu-sukijo`), **edges only, photo older than the runs** (`aerial-check-japan-3.md`): the photo of its east half is older than the 6th lift and its runs.

The counts were read by a program from the checklist, the priority table and the freshness records; read a mountain's own row before you start on it. Left out: Tignes - Val d'Isère (another session has it) and 22 mountains from M to Z with no ratings file on main yet (another session is on them).

## The order (first 60 still open)

| # | Mountain | Country | So far | Now |
| --- | --- | --- | --- | --- |
| 20 | Zermatt – Cervinia (`zermatt`) | Switzerland | not done | waits: photo host closed to us |
| 21 | Courchevel – Méribel (`courchevel-meribel`) | France | not done | done 2026-12-27, nothing moved (`aerial-check-1.md`) |
| 22 | Val Thorens (`val-thorens`) | France | not done | done 2026-12-27, nothing moved (`aerial-check-1.md`) |
| 28 | Kitzbühel (KitzSki) (`kitzski`) | Austria | not done | done 2026-12-27, nothing moved (`aerial-check-1.md`) |
| 55 | Kirkwood Mountain (`kirkwood-mountain`) | USA | not done | waits: photo host closed to us |
| 56 | Sugar Bowl (`sugar-bowl`) | USA | shift only | waits: photo host closed to us |
| 61 | Aspen Mountain (`aspen-mountain`) | USA | not done | waits: photo host closed to us |
| 62 | Aspen Highlands (`aspen-highlands`) | USA | not done | waits: photo host closed to us |
| 63 | Saalbach Hinterglemm (`saalbach`) | Austria | shift only | done 2026-12-27, nothing moved (`aerial-check-1.md`) |
| 64 | SkiWelt (`skiwelt`) | Austria | shift only | done 2026-12-27, nothing moved (`aerial-check-austria-1.md`) |
| 65 | La Plagne (`la-plagne`) | France | shift only | done 2026-12-27, nothing moved (`aerial-check-france-1.md`) |
| 66 | Les Arcs (`les-arcs`) | France | shift only | done 2026-12-27, nothing moved (`aerial-check-france-1.md`) |
| 67 | Alpe d'Huez (`alpe-d-huez-grand-domaine`) | France | shift only | done 2026-12-27, nothing moved (`aerial-check-france-1.md`) |
| 70 | Sölden (`solden`) | Austria | shift only | done 2026-12-27, nothing moved (`aerial-check-austria-1.md`) |
| 71 | Mt. Hood Meadows (`mt-hood-meadows`) | USA | shift only | waits: photo host closed to us |
| 72 | Whitefish Mountain (`whitefish-mountain`) | USA | shift only | waits: photo host closed to us |
| 73 | Powder Mountain (`powder-mountain`) | USA | shift only | waits: photo host closed to us |
| 79 | Espace Diamant (`espace-diamant`) | France | shift only | done 2026-12-27, nothing moved (`aerial-check-france-1.md`) |
| 81 | Les Sybelles (`les-sybelles`) | France | shift only | done 2026-12-27, nothing moved (`aerial-check-france-1.md`) |
| 82 | Le Grand Massif (`le-grand-massif`) | France | shift only | done 2026-12-27, nothing moved (`aerial-check-france-1.md`) |
| 83 | Serre-Chevalier (`serre-chevalier`) | France | shift only | done 2026-12-27, nothing moved (`aerial-check-france-1.md`) |
| 84 | Arosa Lenzerheide (`arosa-lenzerheide`) | Switzerland | shift only | waits: photo host closed to us |
| 85 | Le Grand Domaine (`le-grand-domaine`) | France | shift only | done 2026-12-27, nothing moved (`aerial-check-france-1.md`) |
| 122 | Wolf Creek (`wolf-creek`) | USA | not done | waits: photo host closed to us |
| 130 | Domaine skiable Valberg (`valberg`) | France | not done | done 2026-12-27, nothing moved (`aerial-check-france-2.md`) |
| 132 | Nassfeld, Mokrine (`nassfeld-mokrine`) | Austria | not done | done 2026-12-27, nothing moved (`aerial-check-austria-1.md`) |
| 135 | Bad Kleinkirchheim (`bad-kleinkirchheim`) | Austria | not done | done 2026-12-27, nothing moved (`aerial-check-austria-1.md`) |
| 143 | Le Grand-Bornand (`le-grand-bornand`) | France | not done | done 2026-12-27, nothing moved (`aerial-check-france-2.md`) |
| 163 | Chamrousse (`chamrousse-isere-13e89a`) | France | shift only | done 2026-12-27, nothing moved (`aerial-check-france-2.md`) |
| 167 | Les 7 Laux (`les-7-laux`) | France | shift only | done 2026-12-27, nothing moved (`aerial-check-france-2.md`) |
| 168 | Skiregion Dachstein West (`skiregion-dachstein-west`) | Austria | not done | done 2026-12-27, nothing moved (`aerial-check-austria-1.md`) |
| 184 | Le Lioran (`le-lioran`) | France | not done | done 2026-12-27, nothing moved (`aerial-check-france-2.md`) |
| 216 | Hintertuxer Gletscher (`hintertuxer-gletscher`) | Austria | not done | done 2026-12-27, nothing moved (`aerial-check-austria-1.md`) |
| 220 | Lost Trail (`lost-trail`) | USA | not done | waits: photo host closed to us |
| 222 | Boyne Mountain (`boyne-mountain`) | USA | shift only | waits: photo host closed to us |
| 224 | Saint-Luc - Chandolin (`saint-luc-chandolin`) | Switzerland | not done | waits: photo host closed to us |
| 225 | White Pass (`white-pass`) | USA | not done | waits: photo host closed to us |
| 226 | Eldora (`eldora`) | USA | not done | waits: photo host closed to us |
| 227 | Hakuba Happo One (`hakuba-happo-one`) | Japan | not done | done 2026-12-27, one run moved (`aerial-check-japan-1.md`) |
| 228 | Katschberg-Aineck (`katschberg-aineck`) | Austria | not done | done 2026-12-27, nothing moved (`aerial-check-austria-1.md`) |
| 231 | Seven Springs Mountain (`seven-springs-mountain`) | USA | not done | waits: photo host closed to us |
| 235 | Engelberg Titlis (`engelberg-titlis`) | Switzerland | not done | waits: photo host closed to us |
| 241 | Timberline Lodge (`timberline-lodge`) | USA | not done | waits: photo host closed to us |
| 257 | Mürren/Schilthorn (`murren-schilthorn`) | Switzerland | not done | waits: photo host closed to us |
| 262 | Blue Mountain (`blue-mountain-pennsylvania`) | USA | shift only | waits: photo host closed to us |
| 265 | Pizol (`pizol`) | Switzerland | not done | waits: photo host closed to us |
| 267 | Schönried - Saanenmöser - Zweisimmen - St. Stephan (`schonried-saanenmoser-zweisimmen-st-step`) | Switzerland | not done | waits: photo host closed to us |
| 269 | Cascade Mountain (`cascade-mountain`) | USA | not done | waits: photo host closed to us |
| 270 | Granite Peak (`granite-peak`) | USA | not done | waits: photo host closed to us |
| 272 | Mission Ridge (`mission-ridge`) | USA | not done | waits: photo host closed to us |
| 274 | Anzère (`anzere`) | Switzerland | not done | waits: photo host closed to us |
| 277 | Montana Snowbowl (`montana-snowbowl`) | USA | not done | waits: photo host closed to us |
| 279 | Red Lodge Mountain (`red-lodge-mountain`) | USA | not done | waits: photo host closed to us |
| 280 | Turracher Höhe (`turracher-hohe`) | Austria | not done | done 2026-12-27, nothing moved (`aerial-check-austria-2.md`) |
| 281 | Welch Village (`welch-village`) | USA | not done | waits: photo host closed to us |
| 283 | Ski Cooper (`cooper`) | USA | not done | waits: photo host closed to us |
| 284 | Skigebiet Hinterstoder (`hinterstoder`) | Austria | not done | done 2026-12-27, nothing moved (`aerial-check-austria-2.md`) |
| 286 | La Bresse - Hohneck (`la-bresse-hohneck`) | France | not done | done 2026-12-27, nothing moved (`aerial-check-france-2.md`) |
| 287 | Sandia Peak (`sandia-peak`) | USA | not done | waits: photo host closed to us |
| 288 | Superbagnères (`superbagneres`) | France | not done | done 2026-12-27, nothing moved (`aerial-check-france-2.md`) |
