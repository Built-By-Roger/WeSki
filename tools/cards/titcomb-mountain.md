# Titcomb Mountain (titcomb-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS ME_WesternMtns_B24 (gaps filled from ME_Western_ME_LiDAR_2016_B16, 10 m national elevation model (1/3 arc-second)).

**16 runs (16 named, 4.8 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: run missing: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 16 of 16 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (titcomb-mountain: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs titcomb-mountain
