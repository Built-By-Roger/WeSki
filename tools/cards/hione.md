# 하이원스키장, HiOne Ski (hione)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**18 runs (18 named, 19.5 km), 9 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Valley Gondola (top) ski 119 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): High1 Gondola
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 18 of 18 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (hione: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs hione
