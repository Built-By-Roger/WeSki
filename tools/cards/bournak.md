# Bouřňák (bournak)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**17 runs (6 named, 5.4 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: lift missing: 1, run missing: 1
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [13.7024, 50.6775, 13.7212, 50.6965] to [13.6907, 50.673, 13.7284, 50.701]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 17 of 17 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs bournak
