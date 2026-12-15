# Dry Hill (dry-hill)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NY_LakeOntarioShoreline_A23 (gaps filled from NY_Hudson_D22, NY GreatLakes Phase2 L3 2014, 10 m national elevation model (1/3 arc-second)).

**10 runs (9 named, 2.5 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Bump Run bottom ski 39 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Snowtube tow
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 10 of 10 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs dry-hill
