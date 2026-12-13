# La Clusaz (la-clusaz)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**151 runs (78 named, 96.5 km), 51 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  None bottom ski 52 m; None bottom ski 52 m; unnamed#76 ski 148 m
- info: audit: no rating: 1, run missing: 1, steep green: 1, stub: 1
- info: the resort's outline relation/5994241 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 151 of 151 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs la-clusaz
