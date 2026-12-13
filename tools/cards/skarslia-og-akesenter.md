# Skarslia Ski- og Akesenter (skarslia-og-akesenter)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**10 runs (1 named, 3.1 km), 2 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Skarslia Ski- og Akesenter
- info: 4 joins made automatically (look at the longest ones on the map)  
  None top ski 83 m; None bottom ski 78 m; None top ski 46 m; unnamed#7 ski 124 m
- info: audit: no rating: 2
- pass: reachable from the base: 10 of 10 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs skarslia-og-akesenter
