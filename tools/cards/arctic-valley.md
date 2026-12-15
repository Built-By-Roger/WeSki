# Arctic Valley (arctic-valley)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS 10 m national elevation model (1/3 arc-second).

**21 runs (18 named, 9.6 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 5 joins made automatically (look at the longest ones on the map)  
  Windy Corner top walk 146 m; Randy Bowl top ski 234 m; Saddle top ski 61 m; Lefty ski 336 m; Thompson Run ski 50 m
- info: audit: flat black: 1
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-149.5445, 61.2397, -149.4964, 61.2523] to [-149.5521, 61.2359, -149.4909, 61.2641]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 21 of 21 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs arctic-valley
