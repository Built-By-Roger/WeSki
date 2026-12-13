# Nevis Range (nevis-range)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**44 runs (37 named, 19.6 km), 10 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 3 shown runs rated by guess  
  (no name), Nid Wall, Upper Traverse
- **LOOK**: 1 runs climb more than 12 m  
  Quad 15 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  Flight ski 52 m
- info: audit: lift missing: 2, no rating: 3, run climbs: 1, stub: 1
- info: the resort's outline relation/13283110 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-5.0036, 56.8192, -4.9511, 56.8548] to [-5.0118, 56.8099, -4.9333, 56.8593]
- pass: reachable from the base: 44 of 44 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs nevis-range
