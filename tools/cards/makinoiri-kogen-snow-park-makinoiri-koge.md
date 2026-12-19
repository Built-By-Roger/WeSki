# 牧の入高原スノーパーク, Makinoiri Kogen Snow Park, Makinoiri kōgen sunō pāku (makinoiri-kogen-snow-park-makinoiri-koge)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**13 runs (1 named, 6.7 km), 7 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 7 shown runs rated by guess  
  (no name)
- **LOOK**: reachable from the base: 12 of 13 run pieces  
  not reachable: ['ウッドランコース']
- info: 4 joins made automatically (look at the longest ones on the map)  
  None bottom walk 200 m; None top ski 86 m; unnamed#8 ski 40 m; unnamed#9 ski 284 m
- info: audit: dead end: 1, lift missing: 1, no rating: 12, run climbs: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Lift, パイオニアリフト
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (makinoiri-kogen-snow-park-makinoiri-koge: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs makinoiri-kogen-snow-park-makinoiri-koge
