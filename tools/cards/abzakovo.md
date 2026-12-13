# Абзаково (Abzakovo) (abzakovo)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**19 runs (12 named, 14.7 km), 8 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 5 shown runs rated by guess  
  (no name), Трасса №10, Трасса №12, Трасса №13, Трасса №4
- info: 2 joins made automatically (look at the longest ones on the map)  
  Трасса №11 bottom ski 45 m; Трасса №1 ski 21 m
- info: audit: no rating: 5
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [58.6012, 53.7898, 58.6322, 53.8169] to [58.5921, 53.7811, 58.6386, 53.8207]
- pass: reachable from the base: 19 of 19 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs abzakovo
