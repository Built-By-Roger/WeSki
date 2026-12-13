# Straja (straja)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**20 runs (8 named, 9.0 km), 10 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 20 of 21 run pieces  
  not reachable: ['Baloo']
- info: 2 joins made automatically (look at the longest ones on the map)  
  Lupului bottom ski 97 m; None top ski 61 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (307502140, 1052 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: no rating: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Telescaun Baloo
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs straja
