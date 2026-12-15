# Krvavec (krvavec)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**38 runs (21 named, 16.0 km), 13 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 3 shown runs rated by guess  
  (no name), INTERSPORT proga
- **LOOK**: 1 runs climb more than 12 m  
  Panorama 13 m
- info: audit: no rating: 5, run climbs: 1
- info: the resort's outline relation/4594387 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Kabinska žičnica Krvavec (rides both ways)
- pass: reachable from the base: 38 of 38 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs krvavec
