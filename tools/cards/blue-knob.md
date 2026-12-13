# Blue Knob (blue-knob)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS PA_Northcentral_2019_B19 (gaps filled from PA_WesternPA_2019_D20, 10 m national elevation model (1/3 arc-second)).

**36 runs (30 named, 12.9 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  East Wall Traverse bottom ski 55 m
- info: audit: flat black: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 36 of 36 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs blue-knob
