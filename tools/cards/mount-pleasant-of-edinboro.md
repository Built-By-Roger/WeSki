# Mount Pleasant of Edinboro (mount-pleasant-of-edinboro)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS PA_WesternPA_2019_D20 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**17 runs (14 named, 4.9 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tube Tow
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 17 of 17 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs mount-pleasant-of-edinboro
