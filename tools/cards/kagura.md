# かぐらエリア, Kagura Area (kagura)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**18 runs (10 named, 12.4 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  None top ski 38 m; None bottom walk 91 m; ゴンドラコース ski 64 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1026047671, 1977 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: lift missing: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Kagura Gondola
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 19 of 19 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs kagura
