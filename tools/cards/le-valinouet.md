# Le Valinouet (le-valinouet)

Built 2026-12-13 by tools/pipeline.py. Terrain: canada.

**39 runs (34 named, 28.1 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  La Ruisseau 14 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  La Gautier top ski 61 m
- info: audit: run climbs: 1
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-70.9148, 48.6408, -70.881, 48.6582] to [-70.9218, 48.6347, -70.8699, 48.6629]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 39 of 39 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs le-valinouet
