# Sinaia (sinaia)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**37 runs (22 named, 31.0 km), 10 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: audit: lift missing: 1, no rating: 1, run climbs: 1, run missing: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Telecabina Sinaia - Cota 1400 (rides both ways)
- pass: reachable from the base: 37 of 37 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs sinaia
