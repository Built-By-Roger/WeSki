# Bödele (bodele)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**52 runs (23 named, 22.2 km), 12 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  10 ski 88 m; unnamed#35 ski 108 m
- info: audit: stub: 2
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [9.8001, 47.3951, 9.8481, 47.4265] to [9.794, 47.3909, 9.8625, 47.4279]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Alpenblick, Haglift, Haldenlift
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 52 of 52 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs bodele
