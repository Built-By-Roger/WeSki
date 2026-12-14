# Proctor Ski area (proctor)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NH CT River North L6 p3 2015 (gaps filled from NH_Coastal_2019_B19, NH CT RiverNorthL6 2015, 10 m national elevation model (1/3 arc-second)).

**0 runs (0 named, 0.0 km), 2 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 5 run pieces hidden (not on the resort's list and not a link)  
  Doc's Run (770747193, 705 m): OpenStreetMap: private; Blackwater Trail (770747192, 396 m): OpenStreetMap: private; Burden Trail (770747191, 360 m): OpenStreetMap: private; (no name) (1362926932, 145 m): OpenStreetMap: private; (no name) (770747190, 137 m): OpenStreetMap: private
- info: audit: no rating: 1
- info: the resort's outline relation/20014296 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 5 of 5 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs proctor
