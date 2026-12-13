# Bláfjöll (blafjoll)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**34 runs (6 named, 11.6 km), 13 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 1 joins made automatically (look at the longest ones on the map)  
  unnamed#32 ski 34 m
- info: audit: lift missing: 1, no rating: 7
- pass: reachable from the base: 34 of 34 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (blafjoll: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs blafjoll
