# Snow King Mountain (snow-king-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS WY_North_Converse_2020_D20 (gaps filled from WY GrandTetonElkRefuge 2014, 10 m national elevation model (1/3 arc-second)).

**49 runs (34 named, 21.3 km), 9 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  East 'S' Chute ski 42 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): King Tubes tow
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 49 of 49 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (snow-king-mountain: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs snow-king-mountain
