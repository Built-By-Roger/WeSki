# Björkliden (bjorkliden)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**40 runs (24 named, 23.3 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Björkliden Trouble Park
- info: 2 joins made automatically (look at the longest ones on the map)  
  None top ski 38 m; unnamed#32 ski 80 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (691077399, 134 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1149868306, 44 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: no rating: 1
- pass: reachable from the base: 42 of 42 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs bjorkliden
