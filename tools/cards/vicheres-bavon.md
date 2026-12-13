# Vichères-Bavon (vicheres-bavon)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**23 runs (8 named, 14.9 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  None top ski 60 m; None bottom ski 131 m; unnamed#17 ski 198 m
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [7.1394, 45.9705, 7.1665, 45.9945] to [7.134, 45.9664, 7.1726, 46.0093]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 23 of 23 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs vicheres-bavon
