# Turufjell Skisenter (turufjell-skisenter)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**9 runs (1 named, 5.3 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  None top ski 60 m; unnamed#2 ski 90 m
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [9.4775, 60.4659, 9.5065, 60.4794] to [9.4688, 60.4547, 9.5569, 60.4838]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 9 of 9 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs turufjell-skisenter
