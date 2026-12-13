# Stoos (stoos)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**32 runs (7 named, 19.3 km), 13 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: the resort's outline relation/5998395 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [8.6332, 46.9544, 8.6799, 46.9939] to [8.6266, 46.9495, 8.6921, 46.9974]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Luftseilbahn Morschach-Stoos (rides both ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 32 of 32 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs stoos
