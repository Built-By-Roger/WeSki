# 草津温泉スキー場, Kusatsu Onsen (kusatsu-onsen)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**14 runs (4 named, 5.6 km), 7 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 3 shown runs rated by guess  
  (no name)
- info: 9 joins made automatically (look at the longest ones on the map)  
  しゃくなげコース bottom ski 76 m; None top ski 49 m; 夏道コース top ski 145 m; 夏道コース bottom ski 59 m; しゃくなげコース top ski 76 m; None bottom ski 45 m; None bottom ski 181 m; 夏道コース ski 120 m; しゃくなげ高速クワッド (bottom) ski 128 m
- info: audit: no rating: 3
- pass: reachable from the base: 14 of 14 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs kusatsu-onsen
