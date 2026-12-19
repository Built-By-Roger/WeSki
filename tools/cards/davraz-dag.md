# Davraz Dağı (davraz-dag)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**17 runs (11 named, 14.3 km), 7 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  13. Pist
- info: 1 joins made automatically (look at the longest ones on the map)  
  1. Pist bottom ski 95 m
- info: audit: no rating: 1
- info: the resort's outline relation/3913822 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Lift, Magic carpet
- pass: reachable from the base: 17 of 17 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (davraz-dag: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs davraz-dag
