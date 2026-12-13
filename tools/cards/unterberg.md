# Unterberg (unterberg)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**23 runs (11 named, 12.0 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (84286404, 697 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: dead end: 1, no rating: 2, stub: 2
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [15.8137, 47.928, 15.8396, 47.9466] to [15.808, 47.9231, 15.8678, 47.9505]
- pass: reachable from the base: 24 of 24 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs unterberg
