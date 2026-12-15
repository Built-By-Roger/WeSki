# Beaver Mountain (beaver-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS ID Franklin Bear 2017 (gaps filled from UT_FEMA_FS_FlamingGorge_2020_B20, 10 m national elevation model (1/3 arc-second)).

**57 runs (48 named, 33.6 km), 6 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name)
- **LOOK**: 1 runs climb more than 12 m  
  Backside 38 m
- info: 4 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1184001498, 1085 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1184001497, 761 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1422867888, 664 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1184001504, 454 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: dead end: 1, flat black: 1, no rating: 3, run climbs: 2
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-111.5714, 41.9585, -111.5326, 41.9863] to [-111.5767, 41.9421, -111.5281, 41.9933]
- pass: reachable from the base: 61 of 61 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs beaver-mountain
