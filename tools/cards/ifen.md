# Skigebiet Ifen (ifen)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**34 runs (10 named, 21.0 km), 4 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Olympia-Abfahrt 12 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  None bottom ski 166 m
- info: audit: run climbs: 1
- info: the resort's outline relation/4590484 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [10.1018, 47.3389, 10.1437, 47.3591] to [10.094, 47.3342, 10.1576, 47.3687]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 34 of 34 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs ifen
