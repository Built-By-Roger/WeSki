# Фанпарк Бобровый лог (Fanpark Bobrovy Log) (fanpark-bobrovy-log)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**18 runs (15 named, 10.4 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 15 of 18 run pieces  
  not reachable: ['unnamed#0', 'unnamed#1', 'unnamed#14']
- info: 3 joins made automatically (look at the longest ones on the map)  
  14 top ski 100 m; 14 bottom ski 116 m; unnamed#1 ski 14 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Каштак
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs fanpark-bobrovy-log
