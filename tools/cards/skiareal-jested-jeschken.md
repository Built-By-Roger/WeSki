# Skiareál Ještěd, Jeschken (skiareal-jested-jeschken)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**21 runs (1 named, 10.9 km), 7 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Ještěd top walk 241 m; Lift (top) ski 130 m
- info: the resort's outline relation/3604785 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [14.9878, 50.7155, 15.0174, 50.7389] to [14.9742, 50.711, 15.0245, 50.7434]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 21 of 21 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs skiareal-jested-jeschken
