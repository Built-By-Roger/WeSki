# Full hand checks, tenth part (#837)

Twelve more North American mountains, after `full-checks-i.md`. Every run on the live map was compared with our stored list of the resort's levels. One run differs:
That Road at Mont Ripley, which we keep harder. A second reader read each trail map from the resort's own site without seeing our list or our map, and the resort's typed
run list was read as well where it has one. Then: joins and climbs (`check_connections.py`, `whole_check.py`), lifts, and the emergency number from the resort's own
pages. OpenStreetMap was not opened (paused), so missing runs are only listed. Nothing here was tried on a real phone. Left out: Blue Knob, Hidden Valley (Pennsylvania)
and Mont-Édouard (their sites refuse us), Snow Summit (stays as it is), Misery Mountain (its site is suspended) and Pine Creek (its map sits on a server that refuses us).

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Snow Ridge (`snow-ridge`) | nothing | nothing | the two parks have no level on the map; South Park stays black with a guess mark (row 419). Snowy Meadows is not drawn. No patrol number on the pages read |
| Wisp (`wisp`) | nothing | nothing | the black Central Park is not drawn. Patrol number confirmed |
| Whaleback (`whaleback-mountain`) | nothing | nothing | Ishmael's Alley is not on the map: row 1002. No patrol number on the pages read |
| Elk Mountain (`elk-mountain`) | nothing | nothing | Tunkhannock, Wyalusing, Chippewa and Tecumseh have one black diamond on the map and stand under "Expert", the hardest of three groups, in the list; ours are double black and stay so. No patrol number on the pages read |
| Mt. Baldy (`mt-baldy`) | nothing | nothing | Shortcut and Robin's Run are between blue and black on the map and on ours; Skyline has the same sign, ours is black and stays so. Not drawn: Spring Ridge, Bifurcate, Chappie's Chutes, South Trees. No patrol number on the pages read |
| Snow Valley (`snow-valley-mountain`) | no emergency number | 909-939-4290, from the resort's safety page | "bunny slope" shows double black: row 998 |
| Mont Ripley (`mont-ripley`) | Shake Glades, a black glade the resort does not show | hidden: on neither its map nor its run list | That Road, Speakeasy, Trestle Runout: row 997. Deer Track Trail is green on the map and blue in the list: blue kept. No patrol number on the pages read |
| Diamond Peak (`diamond-peak`) | no patrol number | 775-832-1225, from the resort's safety page and its map | two names: row 999. The lettered glade zones are not drawn |
| Garceau (`garceau`) | nothing | nothing | two parts of Marcel-Gauthier are blue at the resort, ours are black: row 1001. Sortilège and Kamikaze lie in its unpatrolled zone, reached on touring skis; ours are double black. No patrol number on the pages read |
| June Mountain (`june-mountain`) | nothing | nothing | ten runs of the resort's list are not drawn (row 708 for Surprise). Patrol number confirmed |
| Shames (`shames-mountain`) | nothing on the map; our ratings file had Junior's Jingle as a single black and left out Hangover | both double black in the file, as the map prints them and as the live map shows them, so that a rebuild keeps them | row 1000. No patrol number on the pages read |
| Mont Ste-Marie (`mont-ste-marie`) | nothing | nothing | Libération and Prestige (snow parks) and the short Sous-bois are not drawn; Bypass has no name on the map and keeps its guess mark. No patrol number on the pages read |

Snow Summit also gets its number, 909-866-2447: it stands beside Snow Valley's on the same page.

## Corrected map

Trips from lift to lift compared with today's directions and with v1.3.0, the same result in both; the copy is made from the live map of 2026-12-26.

| Mountain | Copy | Runs lost | Trips lost | More ground above the level | Over 5 minutes longer |
| --- | --- | --- | --- | --- | --- |
| Mont Ripley | `preview/saved/mont-ripley-chk/` | 0, one hidden | 0 of 112 | none | none |

No row in `docs/MOUNTAIN_CHECKLIST.md`: `snow-ridge`, `wisp`, `whaleback-mountain`, `elk-mountain`, `mt-baldy`, `snow-valley-mountain`, `mont-ripley`, `diamond-peak`, `garceau`, `june-mountain`, `shames-mountain`, `mont-ste-marie`; their check is recorded in `tools/freshness/` only.
