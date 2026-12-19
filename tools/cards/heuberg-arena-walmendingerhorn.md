# Skigebiet Heuberg Arena/Walmendingerhorn (heuberg-arena-walmendingerhorn)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**75 runs (20 named, 30.3 km), 15 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Talabfahrt Walmendingerhorn 14 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  None bottom ski 123 m
- info: audit: run climbs: 1
- info: the resort's outline relation/18841710 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [10.1138, 47.3152, 10.1814, 47.3577] to [10.1029, 47.3107, 10.1883, 47.3623]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Jedermannlift, Surface lift
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 75 of 75 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs heuberg-arena-walmendingerhorn
