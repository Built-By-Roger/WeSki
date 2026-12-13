# Rinerhorn (rinerhorn)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**41 runs (4 named, 24.5 km), 7 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (154483815, 1702 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (478619601, 795 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: run climbs: 1
- info: the resort's outline relation/9062014 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 43 of 43 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs rinerhorn
