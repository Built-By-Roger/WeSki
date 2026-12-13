# Mijoux - La Faucille (mijoux-la-faucille)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**29 runs (14 named, 13.6 km), 6 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: audit: no rating: 5, run missing: 3, stub: 1
- info: the resort's outline relation/8075214 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: reachable from the base: 29 of 29 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs mijoux-la-faucille
