# Platak (platak)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**33 runs (11 named, 8.9 km), 6 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Telekit
- info: 2 joins made automatically (look at the longest ones on the map)  
  Tešnje ski 347 m; unnamed#12 ski 194 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (85143601, 500 m): OpenStreetMap: backcountry, no name (not a resort run); Turistička (368581805, 99 m): OpenStreetMap: private
- info: audit: lift missing: 2, no rating: 4, stub: 1
- info: the resort's outline relation/3908738 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [14.5594, 45.4236, 14.5815, 45.4342] to [14.553, 45.4189, 14.592, 45.4424]
- pass: reachable from the base: 35 of 35 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs platak
