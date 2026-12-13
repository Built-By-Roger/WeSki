# ホワイトピアたかす, WhitePIA Takasu (whitepia-takasu)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**20 runs (13 named, 8.8 km), 4 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 3 shown runs rated by guess  
  (no name), スネークストリート, パノラマ
- info: audit: lift missing: 1, no rating: 4
- pass: reachable from the base: 20 of 20 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs whitepia-takasu
