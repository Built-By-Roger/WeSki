# Skicentrum Petr Udatný (skicentrum-petr-udatny)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**2 runs (2 named, 0.5 km), 7 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)  
  Hranice 1 (C2) (top): no way back; Centrum 1 (C4) (top): no way back (a one-way lift that carries skiers both ways: two_way_lifts; a lift top with no run down: links; a private or club lift: isolated_lifts with a note)
- info: audit: run missing: 1
- info: the resort's outline relation/13933831 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Centrum 1, Hranice 1, Hranice 2, Rokytka
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 2 of 2 run pieces
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs skicentrum-petr-udatny
