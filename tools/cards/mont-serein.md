# Mont Serein (mont-serein)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**25 runs (9 named, 10.1 km), 8 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 5 run pieces hidden (not on the resort's list and not a link)  
  (no name) (262388481, 399 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (262392945, 367 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (262396859, 218 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (262389003, 158 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (262392947, 146 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: the resort's outline relation/15099521 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 30 of 30 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs mont-serein
