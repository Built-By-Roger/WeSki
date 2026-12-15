# Sonnenkopf (sonnenkopf)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**59 runs (23 named, 38.7 km), 12 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Kuhtäli 17 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  Skiroute Klösterle Dorfmitte bottom ski 204 m; Waldabfahrt ski 16 m
- info: audit: dead end: 1, run climbs: 1, stub: 1
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [10.0361, 47.0978, 10.094, 47.1339] to [10.0303, 47.094, 10.1265, 47.1375]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Fuchslochlift
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 59 of 59 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs sonnenkopf
