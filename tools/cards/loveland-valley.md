# Loveland Valley (loveland-valley)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS CO_DRCOG_2020_B20 (gaps filled from CO Central Western 2016, 10 m national elevation model (1/3 arc-second)).

**8 runs (7 named, 5.1 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 8 of 8 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs loveland-valley
