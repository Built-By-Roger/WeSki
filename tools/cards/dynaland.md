# ダイナランドスキー場, Dynaland (dynaland)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**21 runs (17 named, 12.1 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name), オトメツリーラン
- info: 2 joins made automatically (look at the longest ones on the map)  
  オトメツリーラン top ski 116 m; ラピッドコース top ski 46 m
- info: audit: no rating: 2, run missing: 1
- pass: reachable from the base: 21 of 21 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (dynaland: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs dynaland
