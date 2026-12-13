# Cimone, Area sciistica Monte Cimone (cimone-sciistica-monte-cimone)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**56 runs (27 named, 29.3 km), 11 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 51 of 56 run pieces  
  not reachable: ['Cervarola Nord', 'Delle Aquile', 'Delle Marmotte', 'unnamed#14', 'unnamed#15']
- info: 5 joins made automatically (look at the longest ones on the map)  
  Delle Marmotte top walk 164 m; Delle Marmotte bottom walk 204 m; Esperia bottom ski 39 m; Cervarola Nord bottom ski 46 m; Baggiolara II ski 273 m
- info: audit: lift missing: 7, no rating: 2, run missing: 1
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [10.6863, 44.1949, 10.7295, 44.2255] to [10.6754, 44.1858, 10.7415, 44.2361]
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs cimone-sciistica-monte-cimone
