# Full hand checks, twelfth part (#837)

Twelve more North American mountains, after `full-checks-k.md`. Every run on the live map was compared with our stored list of the resort's levels, and none differed. A
second reader then read each trail map from the resort's own site without seeing our list or our map. That found one run where our list itself was too easy: La Débarque at
Vallée Bleue. The resort's typed run list was read as well where it has one. Then: joins and climbs (`check_connections.py`, `whole_check.py`), lifts, and the patrol number
from the resort's own pages. OpenStreetMap was not opened (paused), so missing runs are only listed. Nothing here was tried on a real phone.

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Timberline Mountain (`timberline-mountain`) | the 6-Person Chair (867797056) showed a ride of 8 minutes 31 for 1,227 m | 4 minutes 5: the resort's home page calls it "the first high speed 6-pack in the state" | No patrol number on the pages read |
| White Pine (`white-pine`) | nothing | nothing | names and two missing runs: row 1009. No patrol number on the pages read |
| Winterplace (`winterplace`) | nothing | nothing | a carpet, and Panorama and Glades: row 1010. No patrol number on the pages read |
| Canyon Ski Resort (`canyon-red-deer`) | nothing | nothing | Deerfoot (971533251) is green in the map's drawing and a black diamond in its key. Ours stays green, as decided on 2026-12-23, until that is looked at again. Row 1011. No patrol number on the pages read |
| Mont Cascades (`mont-cascades`) | nothing | nothing | No patrol number on the pages read |
| Wintergreen (`wintergreen`) | the patrol number had a source outside the resort | the same number, 434-325-8365, now from the resort's own safety page | Ridgely's Hideaway and Tequila are not drawn on the map |
| Brimacombe (`brimacombe`) | nothing | nothing | No patrol number on the pages read |
| Labrador Mountain (`labrador-mountain`) | nothing | nothing | a rope tow is missing: row 1012; Upper Crossover's gap: row 393. No patrol number on the pages read |
| Song Mountain (`song-mountain`) | nothing | nothing | Unlucky has no sign on the map. Row 1012. No patrol number on the pages read |
| Vallée Bleue (`vallee-bleue`) | La Débarque (1432491554) was single black: a reading of 2026-12-23 had made it easier | double black, as in the key and the drawing of the resort's 2025 map | Sous-Chaise is not drawn. No patrol number on the pages read |
| Lost Valley (`lost-valley`) | no patrol number | 207-784-1561, from its safety page | Deer Run is green on the map and "Intermediate" in the list; ours is blue and stays so. Possum and the glades: row 1013 |
| Timber Ridge (`timber-ridge`) | nothing | nothing | No patrol number on the pages read |

## Corrected maps

Trips from lift to lift compared with today's directions and with v1.3.0; the copies are made from the live maps of 2026-12-26. Lost: 0. More ground above the level:
none. Over 5 minutes longer: none. The result is the same in both versions.

| Mountain | Copy | Runs lost | Trips (today / v1.3.0) | More ground above the level | Over 5 minutes longer |
| --- | --- | --- | --- | --- | --- |
| Timberline Mountain | `preview/saved/timberline-mountain-chk/` | 0 | 112 / 112 | none | none |
| Vallée Bleue | `preview/saved/vallee-bleue-chk2/` | 0 | 60 / 60 | none | none |

No row in `docs/MOUNTAIN_CHECKLIST.md`: `timberline-mountain`, `white-pine`, `winterplace`, `canyon-red-deer`, `mont-cascades`, `wintergreen`, `brimacombe`, `labrador-mountain`, `song-mountain`, `vallee-bleue`, `lost-valley`, `timber-ridge`; their check is recorded in `tools/freshness/` only.
