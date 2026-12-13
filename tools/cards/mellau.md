# Mellau (mellau)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**52 runs (25 named, 24.1 km), 10 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Speed-Strecke (Geschwindigkeitsmessung)
- **LOOK**: 1 runs climb more than 12 m  
  Giebler Eck 16 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  Talabfahrt Zufahrt bottom ski 111 m
- info: audit: dead end: 1, flat black: 1, no rating: 1, run climbs: 1, stub: 1
- info: the resort's outline relation/19792987 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [9.8548, 47.3103, 9.8985, 47.3501] to [9.8417, 47.3029, 9.9066, 47.3546]
- pass: reachable from the base: 52 of 52 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs mellau
