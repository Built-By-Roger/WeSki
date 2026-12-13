# Orcières Merlette (orcieres-merlette)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**104 runs (41 named, 49.4 km), 26 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 5 joins made automatically (look at the longest ones on the map)  
  Montagnou top ski 46 m; Camille Ricou bottom ski 67 m; Botte Croze ski 80 m; Snowpark (bottom) ski 132 m; Fontainon (top) ski 128 m
- info: audit: stub: 3
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Clot, ESF, Soleil, jardin des neiges
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 104 of 104 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (orcieres-merlette: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs orcieres-merlette
