# Auron (auron)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**69 runs (41 named, 60.8 km), 20 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Jardin des Neiges (bottom) ski 119 m; Tapis 3 (bottom) ski 132 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Télériou (rides both ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 69 of 69 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (auron: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs auron
