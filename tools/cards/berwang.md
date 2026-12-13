# Berwang (berwang)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**77 runs (35 named, 32.1 km), 15 lifts. 4 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 75 of 77 run pieces  
  not reachable: ['Karlift', 'unnamed#22']
- **LOOK**: 1 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)  
  Magic carpet: does not climb (a one-way lift that carries skiers both ways: two_way_lifts; a lift top with no run down: links; a private or club lift: isolated_lifts with a note)
- **LOOK**: 1 runs climb more than 12 m  
  Bilig 23 m
- info: 5 joins made automatically (look at the longest ones on the map)  
  Verbindungsweg Mooslift - Karlift top ski 247 m; Rastkopf Steilhang ski 44 m; Hüttenhang ski 69 m; Almkopf blau ski 79 m; Verbindung Thanellerkarlift - Rastkopf ski 129 m
- info: audit: run climbs: 2, run missing: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Karlift, Magic carpet: does not climb
- pass: 0 shown runs rated by guess
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs berwang
