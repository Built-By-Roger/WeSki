# Dundret / Gallivare (dundret-gallivare)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**31 runs (12 named, 13.7 km), 8 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name)
- info: 3 joins made automatically (look at the longest ones on the map)  
  None top ski 57 m; None top ski 40 m; unnamed#19 ski 55 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (745695115, 607 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (714353655, 213 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: dead end: 1, no rating: 5
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [20.608, 67.0985, 20.6475, 67.1144] to [20.5879, 67.0885, 20.6595, 67.1189]
- pass: reachable from the base: 33 of 33 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs dundret-gallivare
