# Prali (prali)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**17 runs (7 named, 11.9 km), 4 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 1 of 17 run pieces  
  not reachable: ['Bacias', 'Bric Rond', 'Ciatlet', 'Oro', 'Pra Rond', 'Rossa Gran Saret', 'unnamed#10', 'unnamed#11', 'unnamed#15', 'unnamed#16', 'unnamed#3', 'unnamed#4', 'unnamed#5', 'unnamed#7', 'unnamed#8', 'unnamed#9']
- info: 1 joins made automatically (look at the longest ones on the map)  
  Pista Baby ski 66 m
- info: the resort's outline relation/3965876 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Baby Ghigo
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (prali: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs prali
