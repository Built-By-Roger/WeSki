# Aillon-Margériaz (aillon-margeriaz)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**43 runs (23 named, 21.6 km), 10 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  La Forêt bottom ski 51 m; La Forêt top ski 52 m
- info: audit: no rating: 3, stub: 2
- info: the resort's outline relation/3922976 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 43 of 43 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (aillon-margeriaz: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs aillon-margeriaz
