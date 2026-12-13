# Feldis (feldis)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**8 runs (6 named, 8.5 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: run missing: 1
- info: the resort's outline relation/9053171 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [9.3978, 46.7889, 9.4603, 46.8009] to [9.3913, 46.7833, 9.4705, 46.8114]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Luftseilbahn Rhäzüns-Feldis, Ponylift
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 8 of 8 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (feldis: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs feldis
