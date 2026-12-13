# Howelson Hill (howelson-hill)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS CO_CONMGaps_D24 (gaps filled from CO_NorthwestCO_2020_D20, 10 m national elevation model (1/3 arc-second)).

**15 runs (14 named, 5.9 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 15 of 15 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (howelson-hill: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs howelson-hill
