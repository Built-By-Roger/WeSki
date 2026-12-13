# Vrátna (vratna)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**29 runs (15 named, 11.7 km), 13 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 19 of 29 run pieces  
  not reachable: ['Oštiepková mulda', 'Pod lanovkou', 'Snilovské sedlo', 'Turistická', 'Veterná', 'unnamed#6', 'unnamed#7', 'unnamed#8']
- info: audit: run climbs: 1, stub: 1
- info: the resort's outline relation/4815046 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): 8-MGD Chleb, Oštiepková mulda, Snilovské sedlo
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (vratna: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs vratna
