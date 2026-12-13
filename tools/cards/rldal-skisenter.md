# Røldal Skisenter (rldal-skisenter)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**25 runs (1 named, 14.0 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  None top ski 157 m; None top ski 78 m; Røldalsfjellet bottom ski 150 m
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [6.7079, 59.8159, 6.7515, 59.8364] to [6.7, 59.8112, 6.7671, 59.8418]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 25 of 25 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs rldal-skisenter
