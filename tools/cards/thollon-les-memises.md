# Thollon-les-Mémises (thollon-les-memises)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**63 runs (23 named, 18.3 km), 16 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Les Lanches bottom ski 227 m; Espace ludique walk 27 m
- info: audit: stub: 1
- info: the resort's outline relation/5759134 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 63 of 63 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs thollon-les-memises
