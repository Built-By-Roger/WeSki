# Splügen-Tambo (splugen-tambo)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**56 runs (16 named, 20.1 km), 7 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Bodmenstafel - Tal ski 15 m
- info: audit: flat black: 1, run missing: 1, stub: 3
- info: the resort's outline relation/8993452 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 56 of 56 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (splugen-tambo: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs splugen-tambo
