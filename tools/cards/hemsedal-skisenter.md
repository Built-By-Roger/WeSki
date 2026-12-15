# Hemsedal skisenter (hemsedal-skisenter)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**104 runs (54 named, 49.8 km), 23 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 6 joins made automatically (look at the longest ones on the map)  
  None top ski 75 m; None top walk 65 m; None bottom ski 77 m; None top ski 67 m; Storeliløypa bottom ski 115 m; Bergaløypa ski 59 m
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 104 of 104 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs hemsedal-skisenter
