# Slavske - Menchil (slavske-menchil)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**16 runs (0 named, 5.4 km), 2 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 8 of 16 run pieces  
  not reachable: ['unnamed#0', 'unnamed#11', 'unnamed#12', 'unnamed#13', 'unnamed#2', 'unnamed#3', 'unnamed#4', 'unnamed#5']
- info: 1 joins made automatically (look at the longest ones on the map)  
  Бугель "Грабовець" (top) ski 111 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Бугель "Грабовець"
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (slavske-menchil: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs slavske-menchil
