# Brunni-Holzegg-Rotenflue (brunni-holzegg-rotenflue)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**35 runs (6 named, 15.8 km), 9 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 34 of 35 run pieces  
  not reachable: ['unnamed#5']
- info: 3 joins made automatically (look at the longest ones on the map)  
  Skiroute 22 Zwäcken-Brunni bottom ski 192 m; unnamed#2 ski 12 m; unnamed#21 ski 181 m
- info: audit: lift missing: 3, run climbs: 1, run missing: 1, stub: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Magic carpet
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs brunni-holzegg-rotenflue
