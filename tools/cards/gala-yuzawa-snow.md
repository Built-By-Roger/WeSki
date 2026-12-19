# ガーラ湯沢スノーリゾート, Gala Yuzawa Snow (gala-yuzawa-snow)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**43 runs (19 named, 18.4 km), 11 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 4 shown runs rated by guess  
  (no name)
- info: 3 joins made automatically (look at the longest ones on the map)  
  Batman top ski 41 m; unnamed#29 ski 89 m; 下山コース ファルコン ski 86 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (504457823, 761 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1235733889, 363 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: no rating: 5, run climbs: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Landau
- pass: reachable from the base: 45 of 45 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs gala-yuzawa-snow
