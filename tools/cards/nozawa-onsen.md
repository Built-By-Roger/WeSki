# 野沢温泉スキー場, Nozawa Onsen (nozawa-onsen)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**64 runs (39 named, 41.9 km), 17 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Mizunashi A 24 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  Hikage-no-kabe bottom ski 106 m
- info: audit: flat black: 1, run climbs: 2
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 64 of 64 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (nozawa-onsen: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs nozawa-onsen
