# Monte Pora (monte-pora)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**46 runs (21 named, 15.6 km), 7 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Canalone del Vareno top ski 128 m; Raccordo Cima Pora - Vareno bottom walk 100 m
- info: audit: lift missing: 1, no rating: 1, stub: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): 1 Campo Scuola Vareno
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 46 of 46 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (monte-pora: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs monte-pora
