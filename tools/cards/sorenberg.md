# Sörenberg (sorenberg)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**64 runs (11 named, 35.5 km), 17 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  6c 14 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  Magic carpet (bottom) ski 113 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (905199378, 155 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: run climbs: 2, run missing: 2
- info: same counts as the previous build
- info: the resort's outline relation/5637888 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 65 of 65 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
