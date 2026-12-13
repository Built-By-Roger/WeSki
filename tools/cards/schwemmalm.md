# Schwemmalm (schwemmalm)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**32 runs (9 named, 19.0 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  None bottom ski 40 m; unnamed#3 ski 66 m; Asmol ski 71 m
- info: the resort's outline relation/9470551 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Schwemmalmbahn - Cabinovia Malga Guazza (rides both ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 32 of 32 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (schwemmalm: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs schwemmalm
