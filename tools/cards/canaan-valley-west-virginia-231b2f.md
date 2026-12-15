# Canaan Valley (canaan-valley-west-virginia-231b2f)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS WV_FEMAHQ_2018_D18 (gaps filled from VA FEMA R3 Northeast 2016, 10 m national elevation model (1/3 arc-second)).

**45 runs (40 named, 14.1 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Lower Prosperity bottom ski 51 m; Ramble Cutback ski 56 m
- info: audit: run missing: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Magic carpet
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 45 of 45 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (canaan-valley-west-virginia-231b2f: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs canaan-valley-west-virginia-231b2f
