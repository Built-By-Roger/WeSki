# Serre-Chevalier (serre-chevalier)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**299 runs (113 named, 154.2 km), 70 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 5 joins made automatically (look at the longest ones on the map)  
  Vallons bottom ski 40 m; None top ski 122 m; None bottom ski 47 m; Haut 1 (bottom) ski 145 m; Haut 2 (bottom) ski 148 m
- info: audit: no rating: 6, run missing: 4, stub: 5
- info: the resort's outline relation/3160540 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 299 of 299 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs serre-chevalier
