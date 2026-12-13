# Centre de Ski Le Relais (centre-de-le-relais)

Built 2026-12-13 by tools/pipeline.py. Terrain: canada.

**33 runs (31 named, 17.8 km), 7 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  Lac-Beauport (256389488, 882 m): OpenStreetMap: private
- info: the resort's outline relation/22784686 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-71.3076, 46.9302, -71.2892, 46.944] to [-71.3143, 46.9211, -71.28, 46.9486]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 34 of 34 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs centre-de-le-relais
