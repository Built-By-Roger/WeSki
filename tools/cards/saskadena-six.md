# Saskadena Six (saskadena-six)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS VT_Statewide_A23 (gaps filled from VT Connecticut River 2016, 10 m national elevation model (1/3 arc-second)).

**40 runs (25 named, 10.4 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: run missing: 1, stub: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 40 of 40 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs saskadena-six
