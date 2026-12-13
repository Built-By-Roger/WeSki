# Ski Ward (ward)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS MA_CentralEastern_2021_B21 (gaps filled from MA ME MA QL2 UTM19 L1 2015, MA NE CMGP Sandy Z19 A1 2015, MA NE CMGP Sandy Z19 2013, 10 m national elevation model (1/3 arc-second)).

**8 runs (8 named, 1.7 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 8 of 8 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs ward
