# Serlesbahnen (serlesbahnen)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**16 runs (6 named, 5.9 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  5 Besserbrunnen ski 71 m
- info: audit: stub: 2
- info: the resort's outline relation/5975040 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [11.3761, 47.1428, 11.4075, 47.1663] to [11.3695, 47.1383, 11.4134, 47.1736]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 16 of 16 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs serlesbahnen
