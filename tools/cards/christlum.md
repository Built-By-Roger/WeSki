# Christlum (christlum)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**33 runs (7 named, 13.9 km), 9 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name)
- info: 4 joins made automatically (look at the longest ones on the map)  
  None bottom ski 185 m; None top ski 185 m; None top ski 163 m; Gföllalmgraben ski 15 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (30103096, 743 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: dead end: 1, no rating: 2
- pass: reachable from the base: 34 of 34 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs christlum
