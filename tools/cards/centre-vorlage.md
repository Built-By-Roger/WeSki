# Centre Vorlage (centre-vorlage)

Built 2026-12-13 by tools/pipeline.py. Terrain: canada.

**23 runs (18 named, 7.2 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Radar bottom ski 72 m; Cream Puff ski 154 m
- info: audit: lift missing: 1, no rating: 3
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 23 of 23 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs centre-vorlage
