# Ibergeregg-Handgruobi (ibergeregg-handgruobi)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**17 runs (8 named, 10.9 km), 5 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 15 of 17 run pieces  
  not reachable: ['Ibergeregg-Grossenboden', 'Skisafari Illgau-St. Karl-Handgruobi']
- **LOOK**: 1 runs climb more than 12 m  
  Skisafari Illgau-St. Karl-Handgruobi 25 m
- info: 6 joins made automatically (look at the longest ones on the map)  
  None bottom ski 42 m; Zwäckenhöhe-Grossenboden top ski 174 m; None top walk 97 m; None bottom ski 51 m; unnamed#6 ski 198 m; unnamed#12 ski 242 m
- info: audit: lift missing: 1, run climbs: 1, run missing: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Handgruobi-Grossenboden
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs ibergeregg-handgruobi
