# Blacktail Mountain (blacktail-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS MT_Statewide_Phase3_2021_B21 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**23 runs (21 named, 21.7 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Longbranch ski 77 m
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 23 of 23 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs blacktail-mountain
