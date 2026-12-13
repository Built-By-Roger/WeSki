# Tūroa (turoa)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**31 runs (23 named, 18.4 km), 7 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- **LOOK**: 1 runs climb more than 12 m  
  Once Only 13 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  unnamed#2 ski 9 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1499502803, 349 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: no rating: 1, run climbs: 1
- info: the resort's outline relation/11082909 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: reachable from the base: 32 of 32 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs turoa
