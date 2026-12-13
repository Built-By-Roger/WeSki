# 志賀高原 丸池スキー場, Shiga Kogen Maruike (shiga-kogen-maruike)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**10 runs (4 named, 2.7 km), 2 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 3 joins made automatically (look at the longest ones on the map)  
  None top ski 232 m; None top walk 83 m; None bottom ski 150 m
- info: audit: lift missing: 1, no rating: 1, run missing: 2
- pass: reachable from the base: 10 of 10 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs shiga-kogen-maruike
