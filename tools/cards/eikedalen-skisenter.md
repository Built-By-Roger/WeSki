# Eikedalen skisenter (eikedalen-skisenter)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**19 runs (7 named, 13.2 km), 9 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 3 shown runs rated by guess  
  (no name)
- info: 1 joins made automatically (look at the longest ones on the map)  
  unnamed#13 ski 3 m
- info: audit: no rating: 3
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [5.8922, 60.3999, 5.9325, 60.4243] to [5.8832, 60.3924, 5.9349, 60.4275]
- pass: reachable from the base: 19 of 19 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs eikedalen-skisenter
