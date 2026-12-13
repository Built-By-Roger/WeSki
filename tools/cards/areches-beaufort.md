# Arêches Beaufort (areches-beaufort)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**77 runs (40 named, 41.2 km), 15 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 74 of 77 run pieces  
  not reachable: ['La Forclaz', 'Le Grand Rognoux', 'Perdrix']
- info: 1 joins made automatically (look at the longest ones on the map)  
  Boulevard de Liaison bottom walk 249 m
- info: audit: no rating: 1, stub: 3
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (areches-beaufort: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs areches-beaufort
