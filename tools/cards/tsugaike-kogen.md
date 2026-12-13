# 栂池高原, Tsugaike Kogen (tsugaike-kogen)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**36 runs (11 named, 34.3 km), 15 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 5 shown runs rated by guess  
  (no name)
- info: 3 joins made automatically (look at the longest ones on the map)  
  None top walk 167 m; None top ski 49 m; Kane-no-naru-oka Slope ski 39 m
- info: audit: lift missing: 1, no rating: 5
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tsugaike Ropeway
- pass: reachable from the base: 36 of 36 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs tsugaike-kogen
