# Kartepe (kartepe)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**15 runs (0 named, 9.4 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 5 joins made automatically (look at the longest ones on the map)  
  None bottom ski 76 m; None top ski 82 m; None bottom ski 82 m; None top ski 116 m; unnamed#5 ski 159 m
- info: the resort's outline relation/3913817 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 15 of 15 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs kartepe
