# Powder Ridge (powder-ridge-minnesota)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS MN_CentralMissRiver_B22 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**13 runs (13 named, 3.8 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Powder Puff ski 13 m
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 13 of 13 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (powder-ridge-minnesota: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs powder-ridge-minnesota
