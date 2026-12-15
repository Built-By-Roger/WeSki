# ぴっぷスキー場, Pippu Ski Slopes, ぴっぷすきーじょう, Pippu SukĪjō (pippu-slopes-pippu-sukijo)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**30 runs (11 named, 10.7 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  None bottom ski 106 m; None top ski 41 m
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 30 of 30 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs pippu-slopes-pippu-sukijo
