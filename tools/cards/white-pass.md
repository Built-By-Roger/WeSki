# White Pass (white-pass)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS WA_CentralWildfire_D22 (gaps filled from WA Western South 2016, 10 m national elevation model (1/3 arc-second)).

**72 runs (68 named, 44.7 km), 8 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Holiday top ski 56 m; Donut ski 154 m
- info: audit: flat black: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 72 of 72 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (white-pass: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs white-pass
