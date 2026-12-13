# Mont Adstock (mont-adstock)

Built 2026-12-13 by tools/pipeline.py. Terrain: canada.

**54 runs (27 named, 11.7 km), 1 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 8 joins made automatically (look at the longest ones on the map)  
  Yeti top walk 103 m; Belzébuth top ski 105 m; Belzébuth bottom ski 79 m; Rougarou top ski 116 m; Rougarou bottom ski 79 m; Sasquatch top ski 88 m; Belzébuth walk 219 m; Sasquatch ski 109 m
- info: audit: dead end: 2, run missing: 1, stub: 7
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-71.2023, 46.0252, -71.183, 46.037] to [-71.215, 46.021, -71.177, 46.0414]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 54 of 54 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs mont-adstock
