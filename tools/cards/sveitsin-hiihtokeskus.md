# Sveitsin Hiihtokeskus (sveitsin-hiihtokeskus)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**12 runs (10 named, 3.1 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Banaani
- info: audit: no rating: 1
- pass: reachable from the base: 12 of 12 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (sveitsin-hiihtokeskus: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs sveitsin-hiihtokeskus
