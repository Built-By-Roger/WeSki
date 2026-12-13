# Todtnauberg (todtnauberg)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**35 runs (16 named, 16.7 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 4 joins made automatically (look at the longest ones on the map)  
  Radschert-Skiroute bottom ski 62 m; None top ski 176 m; unnamed#36 ski 323 m; unnamed#36 ski 279 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1123912708, 401 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1123912691, 331 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: no rating: 1
- info: the resort's outline relation/8997549 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 37 of 37 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs todtnauberg
