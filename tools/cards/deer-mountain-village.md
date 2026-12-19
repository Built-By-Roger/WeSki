# Deer Mountain Village (deer-mountain-village)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS SD_BlackHills_D23 (gaps filled from SD NRCS Fugro B2 2017, 10 m national elevation model (1/3 arc-second)).

**51 runs (50 named, 14.6 km), 3 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Racer's Cliff
- info: audit: no rating: 1, run missing: 1
- pass: reachable from the base: 51 of 51 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs deer-mountain-village
