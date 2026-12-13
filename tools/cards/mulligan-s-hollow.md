# Mulligan's Hollow (mulligan-s-hollow)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS MI_31County_2016_A16 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**8 runs (8 named, 1.0 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: the resort's outline relation/18581535 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 8 of 8 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs mulligan-s-hollow
