# Peek'n Peak (peek-n-peak)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS PA_WesternPA_2019_D20 (gaps filled from NY Southwest East 2017, 10 m national elevation model (1/3 arc-second)).

**25 runs (25 named, 9.4 km), 10 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Maid Marian's
- **LOOK**: reachable from the base: 22 of 25 run pieces  
  not reachable: ['Finsbury Field', "Nottingham's Notch", 'Willie Wynkin Woodlands']
- info: 1 joins made automatically (look at the longest ones on the map)  
  Race Arena bottom ski 42 m
- info: audit: no rating: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Chairlift 8
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs peek-n-peak
