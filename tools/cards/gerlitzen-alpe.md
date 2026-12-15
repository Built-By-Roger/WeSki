# Gerlitzen Alpe (gerlitzen-alpe)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**98 runs (46 named, 41.7 km), 20 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  6 Walderlebnis Umfahrung Kanzelhöhe 12 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  Skiroute 32 zur Kammerhütte top ski 232 m; Skiroute 32 zur Kammerhütte ski 301 m
- info: audit: dead end: 3, no rating: 1, run climbs: 2
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [13.8937, 46.6568, 13.9401, 46.7329] to [13.8857, 46.6523, 13.9675, 46.7374]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 98 of 98 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs gerlitzen-alpe
