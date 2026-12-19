# Camp Fortune (camp-fortune)

Built 2026-12-13 by tools/pipeline.py. Terrain: canada.

**31 runs (25 named, 12.2 km), 7 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Sparks ski 8 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (810840496, 137 m): OpenStreetMap: backcountry, no name (not a resort run)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 32 of 32 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs camp-fortune
