# 菅平高原太郎スキー場, Sugadaira Taro Area (sugadaira-taro)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**21 runs (7 named, 10.3 km), 7 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  シーハイルコース
- info: audit: no rating: 3, run climbs: 1
- pass: reachable from the base: 21 of 21 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (sugadaira-taro: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs sugadaira-taro
