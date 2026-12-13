# 函館七飯スノーパーク, Hakodate Nanae Snowpark (hakodate-nanae-snowpark)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**13 runs (2 named, 14.4 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 13 of 13 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs hakodate-nanae-snowpark
