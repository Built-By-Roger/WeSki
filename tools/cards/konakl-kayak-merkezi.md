# Konaklı Kayak Merkezi (konakl-kayak-merkezi)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**15 runs (0 named, 22.4 km), 4 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 3 shown runs rated by guess  
  (no name)
- **LOOK**: reachable from the base: 11 of 15 run pieces  
  not reachable: ['unnamed#11', 'unnamed#12', 'unnamed#13', 'unnamed#7']
- info: 1 joins made automatically (look at the longest ones on the map)  
  None top walk 142 m
- info: audit: no rating: 3, run climbs: 1
- info: the resort's outline relation/3913777 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [41.1883, 39.7654, 41.2246, 39.7943] to [41.1811, 39.7605, 41.2341, 39.8002]
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs konakl-kayak-merkezi
