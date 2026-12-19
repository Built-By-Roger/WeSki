# Winterplace (winterplace)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS VA_FEMA-NRCS_SouthCentral_2017_D17 (gaps filled from WV_FEMAR3_Southcentral_2018_D19, WV FEMA R3 East 2016, 10 m national elevation model (1/3 arc-second)).

**25 runs (25 named, 8.3 km), 10 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Lift 1 (bottom) ski 134 m
- info: the resort's outline relation/5884205 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-81.1271, 37.588, -81.112, 37.6038] to [-81.1328, 37.5832, -81.1026, 37.6083]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 25 of 25 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs winterplace
