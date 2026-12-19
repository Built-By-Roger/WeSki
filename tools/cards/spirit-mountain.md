# Spirit Mountain (spirit-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS MN_LakeSuperior_2021_B21 (gaps filled from WI_12County_B22, 10 m national elevation model (1/3 arc-second)).

**21 runs (20 named, 8.5 km), 8 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Scissor Bill top ski 51 m
- info: audit: no rating: 1
- info: the resort's outline relation/18019724 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tubing Hill Handle Tow
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 21 of 21 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs spirit-mountain
