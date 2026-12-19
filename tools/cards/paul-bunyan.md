# Paul Bunyan (paul-bunyan)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS WI_Oshkosh_3Rivers_2018_D19 (gaps filled from WI_Statewide_2021_B21, WI Forest 2016, WI Forest TL 2016, 10 m national elevation model (1/3 arc-second)).

**20 runs (9 named, 2.8 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tubing Tow
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 20 of 20 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs paul-bunyan
