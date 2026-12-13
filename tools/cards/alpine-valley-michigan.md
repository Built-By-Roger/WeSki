# Alpine Valley (alpine-valley-michigan)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS MI 31Co Oakland 2016 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**20 runs (20 named, 4.1 km), 10 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 4 joins made automatically (look at the longest ones on the map)  
  Hidden Splendor top walk 123 m; The Mogul ski 54 m; Solitude ski 10 m; Secret Spot ski 124 m
- info: audit: lift missing: 3
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Rope 6, Rope 7
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 20 of 20 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs alpine-valley-michigan
