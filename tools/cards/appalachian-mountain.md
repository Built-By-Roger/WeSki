# Appalachian Mountain (appalachian-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NC_Phase5_2018_A18 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**10 runs (10 named, 1.7 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 4 joins made automatically (look at the longest ones on the map)  
  Appal Jam top ski 43 m; Upper Big Appal ski 13 m; Strudel ski 16 m; Appaltizer ski 4 m
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 10 of 10 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (appalachian-mountain: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs appalachian-mountain
