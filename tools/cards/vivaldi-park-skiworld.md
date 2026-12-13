# 비발디파크, Vivaldi Park Skiworld (vivaldi-park-skiworld)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**13 runs (9 named, 6.2 km), 9 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 4 joins made automatically (look at the longest ones on the map)  
  Blues ski 290 m; Techno ski 38 m; Hip-hop ski 40 m; Lift (top) ski 126 m
- info: audit: no rating: 2
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 13 of 13 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs vivaldi-park-skiworld
