# Oak Mountain Ski Center (oak-mountain-center)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NY_FEMAR2_Central_2018_D19 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**21 runs (21 named, 9.8 km), 4 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Crosscut 12 m
- info: audit: run climbs: 1
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-74.3678, 43.5102, -74.3571, 43.5253] to [-74.3776, 43.5057, -74.3464, 43.5328]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tube Tow
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 21 of 21 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (oak-mountain-center: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs oak-mountain-center
