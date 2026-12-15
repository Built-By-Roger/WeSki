# Mt. Baldy (mt-baldy)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS CA LosAngeles 2016 (gaps filled from CA_LosAngeles_B23, San_Bernadino_County_Flood_Control_Lidar, CA SoCal Wildfires B1 2018, 10 m national elevation model (1/3 arc-second)).

**33 runs (27 named, 15.1 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: flat black: 2, no rating: 2
- info: the resort's outline relation/4642894 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-117.625, 34.2625, -117.6027, 34.2845] to [-117.6305, 34.258, -117.5935, 34.2893]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 33 of 33 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs mt-baldy
