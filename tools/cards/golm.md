# Golm (golm)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**53 runs (5 named, 28.1 km), 9 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: no rating: 1
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [9.8277, 47.0574, 9.8803, 47.0939] to [9.8221, 47.0537, 9.911, 47.0967]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 53 of 53 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs golm
