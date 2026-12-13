# Galsterberg (galsterberg)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**31 runs (11 named, 13.2 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Talabfahrt top ski 80 m; unnamed#24 ski 46 m
- info: audit: dead end: 1, no rating: 2
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [13.8552, 47.3726, 13.8787, 47.4087] to [13.8498, 47.3688, 13.8826, 47.4282]
- pass: reachable from the base: 31 of 31 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (galsterberg: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs galsterberg
