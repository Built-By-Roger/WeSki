# Strandafjellet skisenter (strandafjellet-skisenter)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**35 runs (0 named, 20.9 km), 7 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  None top ski 76 m; unnamed#20 ski 49 m
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [6.806, 62.2774, 6.8628, 62.3115] to [6.7964, 62.2719, 6.8824, 62.3163]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 35 of 35 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs strandafjellet-skisenter
