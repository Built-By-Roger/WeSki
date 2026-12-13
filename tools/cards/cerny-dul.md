# Černý Důl (cerny-dul)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**1 runs (1 named, 0.6 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: lift missing: 1, run missing: 1
- info: the resort's outline relation/17566466 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Bönischovy Boudy, Family Express, Saxner
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 1 of 1 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs cerny-dul
