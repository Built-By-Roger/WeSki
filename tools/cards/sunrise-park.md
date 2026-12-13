# Sunrise Park (sunrise-park)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS AZ_USFSR3_D23 (gaps filled from AZ_USFS_3DEP_Processing_2019_D20, 10 m national elevation model (1/3 arc-second)).

**53 runs (50 named, 42.4 km), 7 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 6 joins made automatically (look at the longest ones on the map)  
  Aspen Trail bottom ski 106 m; Apache Pass bottom walk 186 m; Nastar bottom ski 64 m; None bottom ski 110 m; Lodgeview top ski 104 m; Jackson's Alley ski 119 m
- info: audit: flat black: 1
- info: the resort's outline relation/3185443 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-109.5756, 33.9385, -109.5558, 33.9756] to [-109.5867, 33.9325, -109.5488, 33.9803]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 53 of 53 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs sunrise-park
