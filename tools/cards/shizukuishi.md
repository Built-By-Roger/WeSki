# 雫石スキー場, Shizukuishi (shizukuishi)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**22 runs (0 named, 17.8 km), 6 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 22 of 23 run pieces  
  not reachable: ['unnamed#22']
- info: 3 joins made automatically (look at the longest ones on the map)  
  None bottom ski 140 m; unnamed#2 ski 57 m; unnamed#19 ski 27 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (876385963, 2940 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: lift missing: 2, run climbs: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Lift
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs shizukuishi
