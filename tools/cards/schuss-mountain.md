# Schuss Mountain (schuss-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS MI_FEMA_2019_C19 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**38 runs (36 named, 8.7 km), 8 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  Sally's Valley bottom walk 52 m; Snowbourn bottom ski 51 m; Salsa bottom ski 40 m
- info: audit: stub: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 38 of 38 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs schuss-mountain
