# Dwie Doliny Muszyna-Wierchomla (dwie-doliny-muszyna-wierchomla)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**26 runs (0 named, 9.5 km), 10 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 12 of 26 run pieces  
  not reachable: ['unnamed#14', 'unnamed#15', 'unnamed#16', 'unnamed#17', 'unnamed#18', 'unnamed#19', 'unnamed#21', 'unnamed#22', 'unnamed#23', 'unnamed#24', 'unnamed#25', 'unnamed#6', 'unnamed#7', 'unnamed#9']
- info: 2 joins made automatically (look at the longest ones on the map)  
  None bottom ski 130 m; None top ski 85 m
- info: the resort's outline relation/4718160 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Frycek, Płatek, Surface lift, Szczawnik I, Szczawnik II
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs dwie-doliny-muszyna-wierchomla
