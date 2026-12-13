# Skiareál Strážné (skiareal-strazne)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**10 runs (2 named, 2.0 km), 6 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 5 of 10 run pieces  
  not reachable: ['Kolonka', 'Popelka', 'unnamed#2', 'unnamed#3']
- info: 1 joins made automatically (look at the longest ones on the map)  
  None top ski 56 m
- info: audit: lift missing: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Kotva, Pod Starou školou
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs skiareal-strazne
