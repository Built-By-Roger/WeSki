# Herlíkovice (herlikovice)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**31 runs (8 named, 10.5 km), 10 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 30 of 31 run pieces  
  not reachable: ['unnamed#25']
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [15.5711, 50.6492, 15.609, 50.6632] to [15.5639, 50.6413, 15.6161, 50.6677]
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (herlikovice: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs herlikovice
