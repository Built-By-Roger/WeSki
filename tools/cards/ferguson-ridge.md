# Ferguson Ridge (ferguson-ridge)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS OR_UmatillaUnionMorrow_2021_D21 (gaps filled from OR_NorthEastGaps_D24, ID_NorthCentral_D22, OR Wallowa 2015, 10 m national elevation model (1/3 arc-second)).

**18 runs (17 named, 7.5 km), 2 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Gravity Trail 20 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  West Bowl walk 46 m
- info: audit: run climbs: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 18 of 18 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs ferguson-ridge
