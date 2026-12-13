# Craigieburn Valley (craigieburn-valley)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**43 runs (13 named, 19.0 km), 3 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 34 of 43 run pieces  
  not reachable: ['The Remarkables', 'unnamed#0', 'unnamed#1', 'unnamed#2', 'unnamed#3', 'unnamed#30', 'unnamed#33', 'unnamed#34', 'unnamed#4']
- info: 13 joins made automatically (look at the longest ones on the map)  
  None top ski 78 m; None top ski 225 m; None top walk 70 m; None top walk 221 m; None bottom walk 48 m; None top ski 40 m; None top ski 40 m; Marty's top ski 44 m; Marty's bottom ski 105 m; None top ski 90 m; unnamed#31 ski 338 m; unnamed#22 ski 371 m; Marty's ski 203 m
- info: audit: dead end: 1, flat black: 1, run climbs: 3
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [171.685, -43.1214, 171.7118, -43.1006] to [171.6768, -43.1328, 171.7178, -43.0963]
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs craigieburn-valley
