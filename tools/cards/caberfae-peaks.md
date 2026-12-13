# Caberfae Peaks (caberfae-peaks)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS MI Wexford 2016 (gaps filled from MI_13County_2015_C16, MI Lake 2016, MI Olga Lake Lot5 2016, 10 m national elevation model (1/3 arc-second)).

**26 runs (26 named, 7.8 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): East Peak Triple Chair, Taxi Surface Lift
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 26 of 26 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs caberfae-peaks
