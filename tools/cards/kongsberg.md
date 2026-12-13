# Kongsberg (kongsberg)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**16 runs (7 named, 9.7 km), 9 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (31181145, 623 m): OpenStreetMap: backcountry, no name (not a resort run)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 17 of 17 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs kongsberg
