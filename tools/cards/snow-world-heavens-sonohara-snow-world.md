# ヘブンスそのはらSNOW WORLD, Heavens Sonohara Snow World (snow-world-heavens-sonohara-snow-world)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**6 runs (5 named, 4.5 km), 6 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  りんどうコース 14 m
- info: audit: run climbs: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Heavens Sonohara Gondola
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 6 of 6 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs snow-world-heavens-sonohara-snow-world
