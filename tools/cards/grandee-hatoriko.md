# グランディ羽鳥湖スキーリゾート, Grandee Hatoriko (grandee-hatoriko)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**18 runs (12 named, 13.3 km), 4 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Grandee Hatoriko Ski Resort
- info: 1 joins made automatically (look at the longest ones on the map)  
  * bottom ski 94 m
- info: audit: dead end: 1, no rating: 1
- pass: reachable from the base: 18 of 18 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (grandee-hatoriko: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs grandee-hatoriko
