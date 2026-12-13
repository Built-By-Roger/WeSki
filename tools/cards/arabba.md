# Arabba (arabba)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**78 runs (32 named, 39.2 km), 17 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Antercrëp top walk 145 m; Belvedere I ski 49 m
- info: audit: run missing: 5, stub: 2
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 78 of 78 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs arabba
