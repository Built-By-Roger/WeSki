# Bachledova dolina (bachledova-dolina)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**11 runs (8 named, 7.4 km), 11 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Tatrapoma P (bottom) ski 118 m
- info: audit: lift missing: 1, run missing: 3
- info: the resort's outline relation/14599895 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 11 of 11 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs bachledova-dolina
