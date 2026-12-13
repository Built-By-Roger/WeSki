# Smučišča Mariborsko Pohorje (smucisca-mariborsko-pohorje)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**63 runs (12 named, 30.2 km), 16 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 55 of 63 run pieces  
  not reachable: ['Cojzarica', 'Cojzerica', 'Pisker', 'unnamed#0', 'Žigart']
- info: 1 joins made automatically (look at the longest ones on the map)  
  None bottom walk 235 m
- info: audit: run climbs: 2, stub: 2
- info: the resort's outline relation/4594932 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Areh, Sedežnica Pisker II, Vlečnica Cojzarica I, Vlečnica Cojzarica II, Štirisedežnica Ruška, Žigart
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs smucisca-mariborsko-pohorje
