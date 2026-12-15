# Hickory Ski Center (hickory-center)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NY_NH_Gaps_D24 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**15 runs (15 named, 5.6 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-73.8213, 43.4642, -73.8086, 43.4784] to [-73.8275, 43.4597, -73.7952, 43.4829]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 15 of 15 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (hickory-center: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs hickory-center
