# Massif des Brasses (massif-des-brasses)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**44 runs (27 named, 19.2 km), 11 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 4 shown runs rated by guess  
  Jonction, Jontion Chaine d'or/Parking, P'ti Loup
- **LOOK**: 1 runs climb more than 12 m  
  Jonction 12 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  La Mouille bottom ski 38 m; Jonction avec le Téleski de la Pointe ski 25 m
- info: audit: lift missing: 2, no rating: 4, run climbs: 3, run missing: 1
- info: the resort's outline relation/5757130 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: reachable from the base: 44 of 44 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs massif-des-brasses
