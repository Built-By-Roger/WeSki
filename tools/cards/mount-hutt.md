# Mount Hutt (mount-hutt)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**47 runs (32 named, 20.7 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  Lex's Way
- info: audit: no rating: 10
- pass: reachable from the base: 47 of 47 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs mount-hutt
