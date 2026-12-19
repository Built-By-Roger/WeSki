# Kittelfjäll (kittelfjall)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**49 runs (32 named, 27.1 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 4 joins made automatically (look at the longest ones on the map)  
  Transport bottom ski 116 m; Släpp 1 top ski 65 m; Majbacken bottom ski 228 m; Transport ski 194 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1110121921, 220 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1110121922, 85 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: dead end: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 51 of 51 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs kittelfjall
