# Pelvoux-Vallouise (pelvoux-vallouise)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**27 runs (20 named, 15.6 km), 7 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Boardercross
- info: audit: no rating: 1
- pass: reachable from the base: 27 of 27 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (pelvoux-vallouise: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs pelvoux-vallouise
