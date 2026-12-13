# Centro Ski Pucón (centro-pucon)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**15 runs (1 named, 10.6 km), 4 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 9 of 15 run pieces  
  not reachable: ['unnamed#1', 'unnamed#10', 'unnamed#11', 'unnamed#14', 'unnamed#3', 'unnamed#4']
- info: 3 joins made automatically (look at the longest ones on the map)  
  None top ski 92 m; unnamed#5 ski 187 m; Camino a Centro de Ski Pucón walk 52 m
- info: audit: lift missing: 3
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (centro-pucon: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs centro-pucon
