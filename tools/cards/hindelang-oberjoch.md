# Hindelang Oberjoch (hindelang-oberjoch)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**40 runs (19 named, 25.4 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 runs climb more than 12 m  
  Ochsenalpe 38 m; Iselerkar 26 m
- info: audit: run climbs: 2, stub: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 40 of 40 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs hindelang-oberjoch
