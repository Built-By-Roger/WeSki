# Sogn skisenter (sogn-skisenter)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**17 runs (9 named, 15.9 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  SGN-løypa top ski 49 m
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [7.1762, 61.3245, 7.2231, 61.3525] to [7.1673, 61.3203, 7.2393, 61.3577]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 17 of 17 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs sogn-skisenter
