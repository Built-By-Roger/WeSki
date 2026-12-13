# Spring Mountain (spring-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS PA_17County_D24 (gaps filled from PA_3_County_South_Central_2018_D18, DE DelawareValley HD 2015, MD-PA SandySupp 2014, 10 m national elevation model (1/3 arc-second)).

**8 runs (7 named, 3.3 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 8 of 8 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (spring-mountain: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs spring-mountain
