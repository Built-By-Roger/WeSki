# 会津高原たかつえスキー場, Aizu Kogen Takatsue (aizu-kogen-takatsue)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**15 runs (14 named, 10.4 km), 10 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  ジャイアントコース 16 m
- info: 6 joins made automatically (look at the longest ones on the map)  
  チャレンジコース bottom ski 81 m; パノラマコース bottom ski 88 m; パラダイスコース bottom ski 81 m; マウンテンコース bottom ski 48 m; パノラマコース ski 115 m; Sky Road 1 (bottom) ski 117 m
- info: audit: run climbs: 1, steep green: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 15 of 15 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs aizu-kogen-takatsue
