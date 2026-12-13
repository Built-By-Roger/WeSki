# Sulden (sulden)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**50 runs (21 named, 37.2 km), 11 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  11 Marlet 77 m
- info: audit: dead end: 1, run climbs: 1, run missing: 1
- info: the resort's outline relation/11683931 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [10.5661, 46.4883, 10.6289, 46.5306] to [10.5525, 46.4794, 10.6381, 46.5434]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 50 of 50 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs sulden
