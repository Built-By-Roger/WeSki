# Powderhorn (powderhorn)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS CO MesaCo QL2 UTM12 2016 (gaps filled from CO_CONMGaps_D24, CO MesaCo QL2 UTM13 2015, 10 m national elevation model (1/3 arc-second)).

**60 runs (48 named, 37.6 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: the resort's outline relation/5617142 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 60 of 60 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs powderhorn
