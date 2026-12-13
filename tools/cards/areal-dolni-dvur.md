# Ski areál Dolní Dvůr (areal-dolni-dvur)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**5 runs (3 named, 0.8 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 5 of 5 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (areal-dolni-dvur: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs areal-dolni-dvur
