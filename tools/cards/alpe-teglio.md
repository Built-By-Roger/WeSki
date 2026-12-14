# Alpe Teglio (alpe-teglio)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**34 runs (7 named, 10.1 km), 1 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 8 of 34 run pieces  
  not reachable: ['Alpe Teglio', 'Amore', 'Del Sole', 'Fontanacce', 'Saline', 'San Valentino', 'unnamed#10', 'unnamed#13', 'unnamed#14', 'unnamed#17', 'unnamed#18', 'unnamed#2', 'unnamed#21', 'unnamed#25', 'unnamed#9']
- info: 4 joins made automatically (look at the longest ones on the map)  
  Fontanacce top ski 58 m; None top ski 54 m; None bottom ski 50 m; unnamed#30 walk 237 m
- info: audit: lift missing: 2, stub: 1
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs alpe-teglio
