# Kvitfjell (kvitfjell)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**85 runs (35 named, 43.0 km), 14 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  Pudderskogen
- info: audit: no rating: 2
- pass: reachable from the base: 85 of 85 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs kvitfjell
