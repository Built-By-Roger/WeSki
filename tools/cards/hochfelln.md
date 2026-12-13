# Hochfelln (hochfelln)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**7 runs (0 named, 3.1 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  unnamed#5 walk 23 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (452856254, 327 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Hochfelln-Seilbahnen Sektion 1 (rides both ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 8 of 8 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs hochfelln
