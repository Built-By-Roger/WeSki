# 星野リゾート 猫魔スキー場, Hoshino Resorts Nekoma Mountain (hoshino-resorts-nekoma-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**44 runs (34 named, 23.3 km), 13 lifts. 4 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Step Up Park South
- **LOOK**: reachable from the base: 42 of 44 run pieces  
  not reachable: ['Peak 1', 'Peak 3']
- **LOOK**: 1 runs climb more than 12 m  
  Excite 1 19 m
- info: 8 joins made automatically (look at the longest ones on the map)  
  Panorama Line top ski 71 m; Panorama Line bottom ski 93 m; Datto bottom ski 84 m; Deep 1 walk 18 m; Excite 2 ski 114 m; Peak 3 ski 298 m; Forest 1 ski 332 m; White Valley 1 ski 18 m
- info: audit: lift missing: 2, no rating: 2, run climbs: 1, steep green: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Deep Cat Chair, Devil Cat Chair, Excite Cat Chair, Forest Cat Chair, Friendly Cat Express
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (hoshino-resorts-nekoma-mountain: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs hoshino-resorts-nekoma-mountain
