# Schilt (schilt)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**9 runs (0 named, 4.3 km), 2 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  unnamed#1 walk 179 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1418058179, 323 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: the resort's outline relation/9067972 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 10 of 10 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (schilt: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs schilt
