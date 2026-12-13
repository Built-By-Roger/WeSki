# Großer Arber, Velký Javor (groer-arber-velky-javor)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**22 runs (11 named, 11.0 km), 10 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Osthang (G)
- info: 3 joins made automatically (look at the longest ones on the map)  
  Förderband 1 (top) ski 129 m; Förderband 3 (bottom) ski 133 m; Förderband 2 (top) ski 130 m
- info: audit: flat black: 1, no rating: 3
- pass: reachable from the base: 22 of 22 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs groer-arber-velky-javor
