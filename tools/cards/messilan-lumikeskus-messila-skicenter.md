# Messilän Lumikeskus, Messilä Skicenter (messilan-lumikeskus-messila-skicenter)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**29 runs (10 named, 6.9 km), 9 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Messilä Skicenter
- info: 1 joins made automatically (look at the longest ones on the map)  
  unnamed#23 ski 7 m
- info: audit: no rating: 1
- pass: reachable from the base: 29 of 29 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs messilan-lumikeskus-messila-skicenter
