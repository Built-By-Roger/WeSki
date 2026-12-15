# Sangiacomo Cardini (sangiacomo-cardini)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**52 runs (25 named, 19.0 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Raccordo Zig Zag 26 m
- info: 5 joins made automatically (look at the longest ones on the map)  
  Mozzi bottom ski 91 m; Slalom bottom ski 58 m; Pineta bottom walk 81 m; Raccordo Mozzi top ski 149 m; Liset walk 244 m
- info: audit: lift missing: 3, no rating: 1, run climbs: 1, stub: 3
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 52 of 52 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs sangiacomo-cardini
