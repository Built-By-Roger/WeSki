# Budor skitrekk (budor-skitrekk)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**10 runs (0 named, 3.9 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  None top ski 65 m; None bottom ski 99 m
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 10 of 10 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (budor-skitrekk: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs budor-skitrekk
