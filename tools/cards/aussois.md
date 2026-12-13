# Aussois (aussois)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**83 runs (25 named, 29.6 km), 10 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name), stade de compétition
- **LOOK**: 1 runs climb more than 12 m  
  Les Balmes 13 m
- info: audit: flat black: 1, no rating: 4, run climbs: 1, stub: 4
- pass: reachable from the base: 83 of 83 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs aussois
