# Ski Sunne (sunne)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**12 runs (8 named, 6.9 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Akka bottom ski 44 m; None top ski 42 m
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [13.0053, 59.7963, 13.0401, 59.8067] to [12.9954, 59.7918, 13.0495, 59.8141]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 12 of 12 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs sunne
