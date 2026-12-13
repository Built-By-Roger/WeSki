# Горнолыжная база "Каракол", Ski resort "Karakol" (karakol)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**46 runs (12 named, 24.5 km), 5 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 7 shown runs rated by guess  
  (no name)
- **LOOK**: 2 runs climb more than 12 m  
  Панорама фрирайд 26 m; Панорама 18 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  None top ski 172 m
- info: audit: flat black: 1, no rating: 9, run climbs: 2, steep green: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Lift
- pass: reachable from the base: 46 of 46 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs karakol
