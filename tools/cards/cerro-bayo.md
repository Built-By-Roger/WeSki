# Cerro Bayo (cerro-bayo)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**47 runs (31 named, 20.4 km), 13 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  9
- info: 1 joins made automatically (look at the longest ones on the map)  
  None bottom walk 86 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1362076075, 323 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: no rating: 1
- pass: reachable from the base: 48 of 48 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs cerro-bayo
