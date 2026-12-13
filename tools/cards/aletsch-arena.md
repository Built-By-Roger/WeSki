# Aletsch Arena (aletsch-arena)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**225 runs (74 named, 98.4 km), 40 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 4 shown runs rated by guess  
  Blausee Trail, Tunnel Piste
- **LOOK**: 2 runs climb more than 12 m  
  48a 22 m; Die Abfahrt 36 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  Blausee Trail ski 11 m; Bettmersee ski 39 m
- info: audit: no rating: 6, run climbs: 5, stub: 3
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Betten - Bettmeralp (rides both ways), Betten Dorf - Bettmeralp (rides both ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Mörel-Greich-Riederalp
- pass: reachable from the base: 225 of 225 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs aletsch-arena
