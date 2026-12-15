# Masik Ryong (Masik Pass) (masik-ryong-masik-pass)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**24 runs (1 named, 16.3 km), 8 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- **LOOK**: reachable from the base: 23 of 24 run pieces  
  not reachable: ["Beginner's Mid Slope"]
- info: audit: no rating: 1, run climbs: 2, run missing: 2
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [127.233, 39.04, 127.2572, 39.0671] to [127.2272, 39.0334, 127.2703, 39.0716]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Magic carpet, Surface lift
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs masik-ryong-masik-pass
