# Jahorina olimpijski centar, Olympic Center Jahorina, Јахорина олимпијски центар (jahorina-olimpijski-centar-olympic-cente)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**101 runs (48 named, 27.9 km), 22 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)  
  Magic carpet: does not climb (a one-way lift that carries skiers both ways: two_way_lifts; a lift top with no run down: links; a private or club lift: isolated_lifts with a note)
- **LOOK**: 1 runs climb more than 12 m  
  [9] Ski put 12 m
- info: 6 joins made automatically (look at the longest ones on the map)  
  6a bottom ski 113 m; [1] top ski 51 m; 6 ski 173 m; 6a ski 128 m; (G) Prača walk 39 m; (6) Skočine (Prača) sixseat (top) ski 112 m
- info: audit: run climbs: 1, run missing: 1, stub: 1
- info: the resort's outline relation/10350897 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Magic carpet: does not climb
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 101 of 101 run pieces
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs jahorina-olimpijski-centar-olympic-cente
