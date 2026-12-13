# Andes Tower Hills (andes-tower-hills)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS MN_DouglasCounty_A22 (gaps filled from MN_RiverWest_B23, 10 m national elevation model (1/3 arc-second)).

**19 runs (16 named, 4.4 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: no rating: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tube Lifts
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 19 of 19 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (andes-tower-hills: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs andes-tower-hills
