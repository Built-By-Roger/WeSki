# Kals-Matrei (kals-matrei)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**146 runs (14 named, 52.5 km), 15 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 4 shown runs rated by guess  
  (no name)
- **LOOK**: 1 runs climb more than 12 m  
  21 15 m
- info: audit: flat black: 1, lift missing: 1, no rating: 10, run climbs: 1
- pass: reachable from the base: 146 of 146 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs kals-matrei
