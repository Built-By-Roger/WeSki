# Black Mountain of Maine (black-mountain-of-maine)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS ME_WesternMtns_B24 (gaps filled from NH_Umbagog_LiDAR_2016_D16, ME_Western_ME_LiDAR_2016_B16, 10 m national elevation model (1/3 arc-second)).

**29 runs (22 named, 14.1 km), 3 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 3 shown runs rated by guess  
  (no name)
- **LOOK**: reachable from the base: 25 of 34 run pieces  
  not reachable: ['Bagaduce', 'Moxie', 'Saco', 'Wisserunsett', 'unnamed#23', 'unnamed#24', 'unnamed#25', 'unnamed#26', 'unnamed#27']
- info: 2 joins made automatically (look at the longest ones on the map)  
  unnamed#18 walk 115 m; Lower Rapid ski 22 m
- info: 5 run pieces hidden (not on the resort's list and not a link)  
  (no name) (863792947, 499 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (863826875, 329 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (863826876, 258 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (773909736, 236 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (773909735, 144 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: no rating: 9
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs black-mountain-of-maine
