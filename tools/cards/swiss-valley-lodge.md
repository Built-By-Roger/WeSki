# Swiss Valley Ski Lodge (swiss-valley-lodge)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS MI Cass 2015 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**13 runs (13 named, 2.3 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  Beginner Park top ski 46 m; Hope It Snowed bottom ski 53 m; Easy Over ski 20 m
- info: audit: no rating: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 13 of 13 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (swiss-valley-lodge: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs swiss-valley-lodge
