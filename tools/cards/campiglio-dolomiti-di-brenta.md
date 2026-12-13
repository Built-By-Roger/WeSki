# Campiglio Dolomiti di Brenta (campiglio-dolomiti-di-brenta)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**85 runs (44 named, 56.6 km), 21 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 6 joins made automatically (look at the longest ones on the map)  
  Nambino bottom ski 76 m; Belvedere bottom walk 210 m; Nambino top ski 47 m; Pozza vecia bottom ski 50 m; None top ski 56 m; None top ski 53 m
- info: audit: no rating: 1, run missing: 2, stub: 3
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Pinzolo Campiglio express III
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 85 of 85 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs campiglio-dolomiti-di-brenta
