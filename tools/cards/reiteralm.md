# Reiteralm (reiteralm)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**55 runs (30 named, 27.5 km), 13 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  Muldenliftabfahrt ski 3 m; Verbindungspisten ski 42 m; unnamed#49 ski 30 m
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 55 of 55 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs reiteralm
