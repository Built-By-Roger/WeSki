# Sasquatch Mountain (sasquatch-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: canada.

**40 runs (38 named, 18.8 km), 5 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  J.J's
- **LOOK**: 1 runs climb more than 12 m  
  Baby Bowl Hike 13 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  Baby Bowl Hike ski 265 m
- info: audit: flat black: 2, no rating: 1, run climbs: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Littlefoot Carpet Lift
- pass: reachable from the base: 40 of 40 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs sasquatch-mountain
