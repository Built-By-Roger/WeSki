# Ebenalp-Horn (ebenalp-horn)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**19 runs (0 named, 9.3 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  unnamed#0 ski 6 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1421617526, 261 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: the resort's outline relation/19451117 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Luftseilbahn Wasserauen-Ebenalp (rides both ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Skilift Horn, Surface lift
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 20 of 20 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs ebenalp-horn
