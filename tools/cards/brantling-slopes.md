# Brantling Ski Slopes (brantling-slopes)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NY_FingerLakes_2020_A20 (gaps filled from NY_LakeOntarioShoreline_A23, NY GreatLakes Phase2 L3 2014, 10 m national elevation model (1/3 arc-second)).

**9 runs (9 named, 1.6 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Zig Zag bottom ski 40 m; Highline ski 61 m
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 9 of 9 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs brantling-slopes
