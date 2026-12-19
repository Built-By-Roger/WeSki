# Ax 3 Domaines (ax-3-domaines)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**95 runs (34 named, 51.6 km), 24 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: lift missing: 3, no rating: 4, overlap: 1, stub: 2
- info: the resort's outline relation/2927215 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Baou
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 95 of 95 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs ax-3-domaines
