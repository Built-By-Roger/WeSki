# 安比高原スキー場, Appi Kogen (appi-kogen)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**55 runs (28 named, 37.5 km), 8 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 51 of 55 run pieces  
  not reachable: ['Attack', 'Bravo', 'Inuwashi', 'Yamagara']
- info: 7 joins made automatically (look at the longest ones on the map)  
  Inuwashi top ski 96 m; Kitsutsuki top ski 58 m; Yamabato walk 142 m; unnamed#49 ski 112 m; Second No.1 ski 140 m; unnamed#13 ski 8 m; Attack ski 175 m
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs appi-kogen
