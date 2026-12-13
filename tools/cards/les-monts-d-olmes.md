# Les Monts d'Olmes (les-monts-d-olmes)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**39 runs (13 named, 15.9 km), 12 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 1 joins made automatically (look at the longest ones on the map)  
  None bottom ski 143 m
- info: audit: no rating: 5, stub: 1
- info: the resort's outline relation/4638678 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: reachable from the base: 39 of 39 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs les-monts-d-olmes
