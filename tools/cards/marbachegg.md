# Marbachegg (marbachegg)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**21 runs (0 named, 6.5 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  None top ski 81 m; unnamed#16 ski 300 m
- info: 3 run pieces hidden (not on the resort's list and not a link)  
  (no name) (548908742, 1774 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (662318163, 634 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (662318164, 407 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: no rating: 4
- info: the resort's outline relation/9206148 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 24 of 24 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs marbachegg
