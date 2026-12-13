# Brauneck (brauneck)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**88 runs (20 named, 35.7 km), 18 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  Weltcuphang bottom ski 146 m; Jaudenhang walk 37 m; Weltcupexpress (bottom) ski 146 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (778647365, 305 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (778647370, 282 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: lift missing: 1, overlap: 5, run missing: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 90 of 90 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs brauneck
