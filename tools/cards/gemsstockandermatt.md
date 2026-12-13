# Gemsstock–Andermatt (gemsstockandermatt)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**45 runs (23 named, 32.7 km), 8 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Mühle bottom walk 225 m; Lutersee ski 3 m
- info: audit: dead end: 3, run climbs: 2
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [8.5875, 46.5942, 8.6204, 46.6369] to [8.5561, 46.5752, 8.6696, 46.6413]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 45 of 45 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (gemsstockandermatt: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs gemsstockandermatt
