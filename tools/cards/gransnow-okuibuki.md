# グランスノー奥伊吹, Gransnow Okuibuki (gransnow-okuibuki)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**18 runs (11 named, 7.1 km), 11 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  オレンジトンネル (top) ski 110 m; オレンジトンネル (bottom) ski 125 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): スカイビューペア
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 18 of 18 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs gransnow-okuibuki
