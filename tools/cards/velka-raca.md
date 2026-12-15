# Veľká Rača (velka-raca)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**27 runs (16 named, 12.4 km), 6 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Grúnik 18 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  Košariská I ski 3 m
- info: audit: run climbs: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 27 of 27 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs velka-raca
