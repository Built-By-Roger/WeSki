# Frabosa Soprana (frabosa-soprana)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**31 runs (5 named, 18.7 km), 7 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Lanza Villa 17 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  None top walk 61 m; unnamed#13 ski 266 m
- info: audit: dead end: 1, run climbs: 1
- info: the resort's outline relation/3545207 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [7.7884, 44.2459, 7.8186, 44.2871] to [7.7772, 44.2414, 7.8249, 44.2916]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 31 of 31 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (frabosa-soprana: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs frabosa-soprana
