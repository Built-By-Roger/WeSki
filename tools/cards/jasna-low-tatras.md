# Jasna Low Tatras (jasna-low-tatras)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**230 runs (42 named, 51.2 km), 25 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 229 of 230 run pieces  
  not reachable: ['unnamed#52']
- info: 1 joins made automatically (look at the longest ones on the map)  
  Lutonského ski 69 m
- info: audit: no rating: 1, overlap: 1, run climbs: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Pošta Connecting and Sledding Lift
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (jasna-low-tatras: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs jasna-low-tatras
