# Porcupine Mountains Winter Sports Complex (porcupine-mountains-winter-sports-comple)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS MI_FEMA_2019_C19 (gaps filled from MI Ottawa NF 2017, 10 m national elevation model (1/3 arc-second)).

**29 runs (20 named, 15.0 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: no rating: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 29 of 29 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs porcupine-mountains-winter-sports-comple
