# Galtür (galtur)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**56 runs (4 named, 29.7 km), 9 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 2 joins made automatically (look at the longest ones on the map)  
  18 ski 31 m; unnamed#17 ski 108 m
- info: 8 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1161400261, 933 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1161400264, 850 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1243556472, 676 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1161400253, 593 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1243556470, 355 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (135324750, 232 m): OpenStreetMap: backcountry, no name
- info: audit: no rating: 1
- pass: reachable from the base: 64 of 64 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (galtur: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs galtur
