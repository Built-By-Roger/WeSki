# Hochkeil (hochkeil)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**25 runs (11 named, 17.5 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Roßwies Alternative ski 5 m; Knappensteig ski 17 m
- info: audit: run missing: 1
- info: the resort's outline relation/16275501 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [13.1128, 47.3974, 13.2116, 47.418] to [13.1061, 47.389, 13.226, 47.4206]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 25 of 25 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs hochkeil
