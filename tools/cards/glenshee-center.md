# Glenshee Ski Center (glenshee-center)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**49 runs (12 named, 29.2 km), 22 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 49 of 49 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (glenshee-center: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs glenshee-center
