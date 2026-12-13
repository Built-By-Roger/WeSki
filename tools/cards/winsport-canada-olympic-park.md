# WinSport (Canada Olympic Park) (winsport-canada-olympic-park)

Built 2026-12-13 by tools/pipeline.py. Terrain: canada.

**12 runs (4 named, 3.0 km), 7 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  World Cup Mogul Pitch bottom walk 181 m
- info: audit: lift missing: 2
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tubing Carpet
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 12 of 12 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (winsport-canada-olympic-park: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs winsport-canada-olympic-park
