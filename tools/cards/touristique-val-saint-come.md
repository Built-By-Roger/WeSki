# Station touristique Val Saint-Côme (touristique-val-saint-come)

Built 2026-12-13 by tools/pipeline.py. Terrain: canada.

**49 runs (31 named, 19.5 km), 3 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 10 shown runs rated by guess  
  (no name), L'Entre Deux, La Grande Allée, La Vas Y Mollo, Le Point de Mire, Le Serpentin, Les Épinettes
- info: 1 joins made automatically (look at the longest ones on the map)  
  La Nicolas Fontaine top walk 66 m
- info: audit: no rating: 21
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-73.8864, 46.2686, -73.8628, 46.2828] to [-73.8946, 46.2634, -73.8564, 46.2913]
- pass: reachable from the base: 49 of 49 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs touristique-val-saint-come
