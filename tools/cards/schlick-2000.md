# Schlick 2000 (schlick-2000)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**95 runs (34 named, 27.8 km), 14 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Galtalm-Abfahrt bottom ski 40 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1349638030, 128 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: run missing: 1, stub: 2
- info: the resort's outline relation/5974835 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [11.2881, 47.1348, 11.3475, 47.1623] to [11.2762, 47.1301, 11.3546, 47.1677]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 96 of 96 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs schlick-2000
