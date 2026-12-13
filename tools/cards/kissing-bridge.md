# Kissing Bridge (kissing-bridge)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NY_3County_2019_A19 (gaps filled from NY Southwest B2 2017, 10 m national elevation model (1/3 arc-second)).

**35 runs (35 named, 15.8 km), 8 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Twister Terrain Park
- info: 10 joins made automatically (look at the longest ones on the map)  
  Rooster Run top ski 67 m; Twister Terrain Park bottom ski 47 m; North Shuttle bottom ski 43 m; Moment Of Truth bottom ski 93 m; Coal Chute bottom ski 110 m; Black Jack bottom ski 55 m; Crazy 8's top ski 43 m; Dealers Choice top ski 73 m; Glen "Woods" ski 174 m; Shindig ski 17 m
- info: audit: no rating: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Rope Tow 1
- pass: reachable from the base: 35 of 35 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs kissing-bridge
