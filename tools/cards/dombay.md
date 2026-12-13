# Домбай, Dombay (dombay)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**26 runs (12 named, 17.7 km), 13 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  unnamed#0 ski 187 m; Учебный склон ski 219 m
- info: 3 run pieces hidden (not on the resort's list and not a link)  
  (no name) (761294947, 305 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (319460541, 49 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (469940515, 24 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: run climbs: 1, steep green: 1
- info: the resort's outline relation/6930843 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 29 of 29 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs dombay
