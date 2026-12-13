# Аджигардак (Adzhigardak) (adzhigardak)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**15 runs (14 named, 14.4 km), 8 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Adzhigardak
- **LOOK**: 1 runs climb more than 12 m  
  Adzhigardak 49 m
- info: 3 joins made automatically (look at the longest ones on the map)  
  Adzhigardak bottom ski 344 m; 7а ski 208 m; №8 (top) ski 116 m
- info: audit: no rating: 1, run climbs: 1
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [57.327, 54.9704, 57.3751, 54.9975] to [57.3139, 54.9659, 57.383, 55.002]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): №10
- pass: reachable from the base: 15 of 15 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs adzhigardak
