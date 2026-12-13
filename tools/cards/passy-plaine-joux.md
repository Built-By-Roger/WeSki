# Passy - Plaine Joux (passy-plaine-joux)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**20 runs (11 named, 9.8 km), 7 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 5 joins made automatically (look at the longest ones on the map)  
  Martre bottom ski 94 m; Blanchot bottom ski 48 m; Tetras walk 251 m; unnamed#15 ski 229 m; Bambi (bottom) ski 133 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Arc en ciel
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 20 of 20 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (passy-plaine-joux: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs passy-plaine-joux
