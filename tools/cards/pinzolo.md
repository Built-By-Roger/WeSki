# Pinzolo (pinzolo)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**41 runs (20 named, 21.5 km), 13 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Plaza
- **LOOK**: 1 runs climb more than 12 m  
  Plaza 12 m
- info: audit: no rating: 2, run climbs: 1, stub: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Pinzolo Campiglio express II
- pass: reachable from the base: 41 of 41 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (pinzolo: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs pinzolo
