# Pebble Creek (pebble-creek)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS ID_SouthernID_2018_D19 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**60 runs (51 named, 25.5 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: flat black: 1
- info: the resort's outline relation/4851664 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-112.1671, 42.7682, -112.1412, 42.7843] to [-112.1733, 42.7551, -112.1322, 42.7888]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 60 of 60 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs pebble-creek
