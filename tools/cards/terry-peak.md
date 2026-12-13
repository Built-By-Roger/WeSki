# Terry Peak (terry-peak)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS SD_BlackHills_D23 (gaps filled from SD NRCS Fugro B2 2017, 10 m national elevation model (1/3 arc-second)).

**28 runs (26 named, 15.3 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 5 joins made automatically (look at the longest ones on the map)  
  Maringo bottom walk 84 m; Maringo bottom ski 49 m; Blizzard top ski 43 m; Avalanche top ski 43 m; Avalanche ski 225 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Coeur Wharf Express
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 28 of 28 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs terry-peak
