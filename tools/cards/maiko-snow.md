# 舞子スノーリゾート, Maiko Snow (maiko-snow)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**29 runs (9 named, 18.2 km), 10 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  unnamed#16 ski 203 m
- info: 5 run pieces hidden (not on the resort's list and not a link)  
  (no name) (504461358, 964 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (504461347, 849 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1348680418, 569 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1348680419, 493 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1348680421, 254 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: flat black: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Lift, Nagamine No1 Quad, Nagamine No2 Quad, Okusoechi Pair, Okusoechi Quad, Shuttle Pair
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 34 of 34 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs maiko-snow
