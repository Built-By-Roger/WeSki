# Airolo Pesciüm (airolo-pescium)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**31 runs (20 named, 20.8 km), 8 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  (01) Ravina-Airolo top ski 78 m; (01) Ravina-Airolo bottom ski 78 m
- info: the resort's outline relation/9053669 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [8.5882, 46.4994, 8.6279, 46.5267] to [8.5815, 46.4942, 8.6394, 46.5313]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 31 of 31 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs airolo-pescium
