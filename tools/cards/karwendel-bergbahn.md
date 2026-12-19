# Karwendel Bergbahn (karwendel-bergbahn)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**15 runs (8 named, 9.7 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: lift missing: 1
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [11.6826, 47.418, 11.7152, 47.44] to [11.6762, 47.4137, 11.7284, 47.4444]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 15 of 15 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs karwendel-bergbahn
