# Raggal (raggal)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**22 runs (1 named, 6.7 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  None bottom ski 101 m; None bottom walk 133 m
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 22 of 22 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (raggal: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs raggal
