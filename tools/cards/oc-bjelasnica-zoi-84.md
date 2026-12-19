# OC Bjelašnica ZOI '84 (oc-bjelasnica-zoi-84)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**31 runs (19 named, 15.8 km), 9 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Olimpijski spust /Vrh top walk 83 m; unnamed#28 ski 68 m
- info: audit: no rating: 3, steep green: 1
- info: the resort's outline relation/3908636 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: reachable from the base: 31 of 31 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs oc-bjelasnica-zoi-84
