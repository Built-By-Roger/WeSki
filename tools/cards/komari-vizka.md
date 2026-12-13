# Komáří vížka (komari-vizka)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**11 runs (5 named, 1.7 km), 4 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 0 of 11 run pieces  
  not reachable: ['Cvičná louka', 'Dětský svah', 'Hrana', 'Lyžařská škola', 'Slalomák', 'unnamed#0', 'unnamed#6', 'unnamed#9']
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Lanová dráha Komáří Vížka
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (komari-vizka: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs komari-vizka
