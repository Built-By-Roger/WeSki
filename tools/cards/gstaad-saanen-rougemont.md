# Gstaad - Saanen - Rougemont (gstaad-saanen-rougemont)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**37 runs (11 named, 35.8 km), 10 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  79 17 m
- info: audit: no rating: 1, run climbs: 2
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 37 of 37 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (gstaad-saanen-rougemont: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs gstaad-saanen-rougemont
