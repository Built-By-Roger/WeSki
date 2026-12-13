# Grindelwald First (grindelwald-first)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**54 runs (28 named, 40.4 km), 13 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name), Halfpipe
- info: 4 joins made automatically (look at the longest ones on the map)  
  None bottom ski 63 m; 21 Stählisboden-Kirche bottom ski 112 m; 13 ski 11 m; Pfingsteggbahn (bottom) ski 112 m
- info: audit: no rating: 2, stub: 2
- info: the resort's outline relation/3412583 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [8.0379, 46.6223, 8.0855, 46.6772] to [8.0281, 46.6103, 8.1005, 46.6817]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Pfingsteggbahn, Surface lift
- pass: reachable from the base: 54 of 54 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (grindelwald-first: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs grindelwald-first
