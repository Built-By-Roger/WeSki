# Full hand checks, eleventh part (#837)

Twelve more North American mountains, after `full-checks-j.md`. Every run on the live map was compared with our stored list of the resort's levels, and none differed. A
second reader then read each trail map from the resort's own site without seeing our list or our map. That found one run where a newer map is harder than our list:
Sous-bois La Caribou at Sommet Gabriel. The resort's typed run list was read as well where it has one. Then: joins and climbs (`check_connections.py`, `whole_check.py`),
lifts, and the emergency number from the resort's own pages. OpenStreetMap was not opened (paused), so missing runs are only listed. Nothing here was tried on a real
phone. Left out: Crotched Mountain (its site refuses us) and Boreal (its map sits on a server whose robots.txt closes everything).

| Mountain | Wrong before | Corrected | Still open |
| --- | --- | --- | --- |
| Massif du Sud (`touristique-du-massif-du-sud`) | no emergency number | 1-877-869-3676 ext. 0, printed on its trail map for opening hours | La Cloche, Le Boisé and Forêt du Sasquatch are one level easier at the resort than on ours; ours stay. Names: row 1008 |
| Trollhaugen (`trollhaugen`) | nothing | nothing | the three parks have no level on the map. No patrol number on the pages read |
| Beaver Valley (`beaver-valley`) | nothing | nothing | three blue runs are not drawn: row 1007. Paradise is blue in the map's list but drawn as a freestyle area. No patrol number on the pages read |
| Shawnee Mountain (`shawnee-mountain`) | the high-speed quad (246011923) showed a ride of 6 minutes 17 for 905 m; no patrol number | 3 minutes 1: the resort calls Tomahawk Express "high-speed". 570-807-0059, from its safety page | the short green Hiawatha is not drawn |
| Caberfae Peaks (`caberfae-peaks`) | nothing | nothing | three names: row 1004. No patrol number on the pages read |
| Bear Mountain (`bear-mountain`) | Midway Chair 5 (257995915) showed a ride of 5 minutes 10 | 2 minutes 29: the resort's trail map page calls it a "high-speed 6-seat lift" | the lower part of Park Run is green on the map, ours is blue and stays so. Patrol number confirmed |
| Camp Fortune (`camp-fortune`) | nothing | nothing | five runs and a lift are not drawn: row 1006. No patrol number on the pages read |
| Saskadena Six (`saskadena-six`) | nothing on the map; our ratings file left out six runs of the resort's list and had Porcupine one level too easy | file completed; Porcupine double black, as "Expert" in the list and as on the live map | row 1003. No patrol number on the pages read |
| Horseshoe (`horseshoe-valley`) | Burke's Launch (1136512340), a black run the resort does not show | hidden: on neither its map nor its run list; the map writes "Launch airbag training facility" there | row 1005. No patrol number on the pages read |
| Sommet Gabriel (`mont-gabriel`) | Sous-bois La Caribou (1435760103) and the second line of the same glade (1444830990) were single black | double black, as on the resort's trail map 2026-27; its list still says single black, so the harder is kept | La 15 (black) and the green snow park are not drawn. No patrol number on the pages read |
| Pass Powderkeg (`pass-powderkeg`) | nothing | nothing | the blue Peak-A-Boo is not drawn. No patrol number on the pages read |
| Peek'n Peak (`peek-n-peak`) | no patrol number | 716-355-4141 ext. 7358, printed on its 2026 trail map | Castle Lea is green on the map and in its list, ours is blue and stays so |

## Corrected maps

Trips from lift to lift compared with today's directions and with v1.3.0; the copies are made from the live maps of 2026-12-26. Lost: 0. More ground above the level:
none. Over 5 minutes longer: none. The result is the same in both versions.

| Mountain | Copy | Runs lost | Trips (today / v1.3.0) | More ground above the level | Over 5 minutes longer |
| --- | --- | --- | --- | --- | --- |
| Bear Mountain | `preview/saved/bear-mountain-chk2/` | 0 | 924 / 924 | none | none |
| Shawnee Mountain | `preview/saved/shawnee-mountain-chk/` | 0 | 612 / 760 | none | none |
| Horseshoe | `preview/saved/horseshoe-valley-chk/` | 0, one hidden | 364 / 364 | none | none |
| Sommet Gabriel | `preview/saved/mont-gabriel-chk/` | 0 | 180 / 180 | none | none |

No row in `docs/MOUNTAIN_CHECKLIST.md`: `touristique-du-massif-du-sud`, `trollhaugen`, `beaver-valley`, `shawnee-mountain`, `caberfae-peaks`, `bear-mountain`, `camp-fortune`, `saskadena-six`, `horseshoe-valley`, `mont-gabriel`, `pass-powderkeg`, `peek-n-peak`; their check is recorded in `tools/freshness/` only.
