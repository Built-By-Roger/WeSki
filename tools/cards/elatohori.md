# Elatohori (elatohori)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**14 runs (1 named, 10.9 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: run climbs: 1
- info: the resort's outline relation/3919192 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [22.1964, 40.2926, 22.213, 40.3202] to [22.1905, 40.288, 22.2266, 40.3247]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 14 of 14 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs elatohori
