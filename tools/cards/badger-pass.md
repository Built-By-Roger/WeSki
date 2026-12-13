# Badger Pass (badger-pass)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS CA_SouthernSierra_2020_B20 (gaps filled from CA_SierraNevada_B22, CA_YosemiteNP_2019_D19, 10 m national elevation model (1/3 arc-second)).

**10 runs (10 named, 5.8 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  Red Fox top ski 48 m; Gray Owl ski 18 m; Bruin ski 3 m
- info: the resort's outline relation/3169070 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 10 of 10 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs badger-pass
