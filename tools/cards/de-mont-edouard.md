# Station de ski Mont-Édouard (de-mont-edouard)

Built 2026-12-13 by tools/pipeline.py. Terrain: canada.

**35 runs (29 named, 19.2 km), 2 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  L'Otissienne, La Joinquerose
- info: audit: flat black: 1, no rating: 2
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-70.3059, 48.1376, -70.2662, 48.1729] to [-70.3063, 48.1273, -70.2662, 48.1745]
- pass: reachable from the base: 35 of 35 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs de-mont-edouard
