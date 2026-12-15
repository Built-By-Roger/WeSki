# 木曽福島スキー場, Kisofukushima Ski Resort, きそふくしますきーじょう (kisofukushima)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**14 runs (9 named, 7.8 km), 4 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 13 of 14 run pieces  
  not reachable: ['道官林道']
- info: audit: stub: 1
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs kisofukushima
