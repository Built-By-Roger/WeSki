# Bluewood (bluewood)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS WA 3 County QL2 2017 (gaps filled from OR_UmatillaUnionMorrow_2021_D21, WA 3 County QL1 2017, 10 m national elevation model (1/3 arc-second)).

**43 runs (37 named, 23.6 km), 4 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Vinter's Ridge 15 m
- info: 8 joins made automatically (look at the longest ones on the map)  
  Proposed Lift Line top ski 117 m; None top walk 120 m; None top ski 134 m; None top ski 159 m; Vinter Bowl top ski 80 m; Vinters 1 top walk 118 m; Vinter's Ridge walk 178 m; unnamed#36 ski 230 m
- info: audit: flat black: 1, run climbs: 1
- info: the resort's outline relation/4780217 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-117.8607, 46.0678, -117.8451, 46.0858] to [-117.8772, 46.0618, -117.8324, 46.0903]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 43 of 43 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs bluewood
