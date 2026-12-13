# Gurtis (gurtis)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**18 runs (2 named, 11.4 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  None top ski 68 m; unnamed#0 ski 67 m; unnamed#16 ski 227 m
- info: audit: dead end: 1, flat black: 1, run climbs: 1
- info: the resort's outline relation/10183583 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [9.6168, 47.1857, 9.6449, 47.2001] to [9.6093, 47.1812, 9.6548, 47.2161]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Bazora, Pultlift
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 18 of 18 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs gurtis
