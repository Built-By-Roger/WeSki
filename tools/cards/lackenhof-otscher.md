# Lackenhof - Ötscher (lackenhof-otscher)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**18 runs (8 named, 14.4 km), 8 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: audit: no rating: 3
- pass: reachable from the base: 18 of 18 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (lackenhof-otscher: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs lackenhof-otscher
