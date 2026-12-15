# Arolla (arolla)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**24 runs (19 named, 23.8 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Chemin des Marmottes bottom walk 183 m
- info: audit: lift missing: 1, run missing: 2
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 24 of 24 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (arolla: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs arolla
