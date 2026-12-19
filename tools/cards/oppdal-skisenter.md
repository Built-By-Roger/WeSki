# Oppdal Skisenter (oppdal-skisenter)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**68 runs (28 named, 41.4 km), 15 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Håmmårløypa 12 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  Midtløypa ski 60 m; unnamed#55 ski 96 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (158756577, 1142 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: no rating: 1, run climbs: 1, stub: 2
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 69 of 69 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs oppdal-skisenter
