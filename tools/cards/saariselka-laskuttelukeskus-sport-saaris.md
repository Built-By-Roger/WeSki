# Ski Saariselkä, Laskuttelukeskus Ski & Sport Resort Saariselkä (saariselka-laskuttelukeskus-sport-saaris)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**23 runs (14 named, 11.7 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 3 shown runs rated by guess  
  (no name)
- info: 3 joins made automatically (look at the longest ones on the map)  
  None bottom walk 238 m; None top ski 39 m; unnamed#2 ski 265 m
- info: audit: dead end: 1, no rating: 5
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Surface lift
- pass: reachable from the base: 23 of 23 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs saariselka-laskuttelukeskus-sport-saaris
