# 富良野スキー場, Furano ski resort, ふらのスキー場 (furano)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**63 runs (28 named, 30.8 km), 10 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- **LOOK**: 1 runs climb more than 12 m  
  Training B 14 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (667041756, 362 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (667041761, 306 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: no rating: 1, overlap: 1, run climbs: 1
- pass: reachable from the base: 65 of 65 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs furano
