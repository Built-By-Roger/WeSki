# Skiarena Steibis (skiarena-steibis)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**36 runs (6 named, 16.3 km), 14 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Zum Kirchhang 16 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  None bottom ski 39 m
- info: audit: run climbs: 3
- info: the resort's outline relation/14359225 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Dreistarlift, Schindelberglift
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 36 of 36 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs skiarena-steibis
