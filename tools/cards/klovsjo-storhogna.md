# Klövsjö / Storhogna (klovsjo-storhogna)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**40 runs (22 named, 19.6 km), 17 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 5 shown runs rated by guess  
  (no name), Valles skogsbrant
- **LOOK**: 1 runs climb more than 12 m  
  Sol 12 m
- info: audit: no rating: 5, run climbs: 1, stub: 1
- pass: reachable from the base: 40 of 40 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs klovsjo-storhogna
