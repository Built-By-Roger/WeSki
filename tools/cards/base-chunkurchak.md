# Горнолыжная база Чункурчак, Ski base Chunkurchak (base-chunkurchak)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**14 runs (0 named, 9.0 km), 6 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: audit: flat black: 1, no rating: 1
- pass: reachable from the base: 14 of 14 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (base-chunkurchak: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs base-chunkurchak
