# Ski Area San Pellegrino - Falcade (san-pellegrino-falcade)

Built 2026-12-13 by tools/pipeline.py. Terrain: reused from the work folder.

**79 runs (40 named, 52.8 km), 17 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: run missing: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 79 of 79 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (san-pellegrino-falcade: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs san-pellegrino-falcade
