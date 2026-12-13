# Loup Loup Ski Bowl (loup-loup-bowl)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS WA_CentralWildfire_D22 (gaps filled from WA_NorthCentral_2021_B21, 10 m national elevation model (1/3 arc-second)).

**18 runs (14 named, 10.1 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 18 of 18 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs loup-loup-bowl
