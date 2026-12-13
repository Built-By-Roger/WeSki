# Horseshoe Valley (horseshoe-valley)

Built 2026-12-13 by tools/pipeline.py. Terrain: canada.

**27 runs (25 named, 8.5 km), 7 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Roundup bottom ski 66 m; Pinto ski 5 m
- info: audit: no rating: 2
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Magic carpet
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 27 of 27 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (horseshoe-valley: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs horseshoe-valley
