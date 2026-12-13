# Bosco Gurin – Grossalp (bosco-gurin-grossalp)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**23 runs (13 named, 18.5 km), 4 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Zum Stägdschi 18 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  unnamed#12 ski 95 m
- info: audit: lift missing: 1, run climbs: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 23 of 23 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs bosco-gurin-grossalp
