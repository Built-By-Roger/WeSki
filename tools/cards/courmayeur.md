# Courmayeur (courmayeur)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**100 runs (33 named, 45.4 km), 24 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Ghiacciaio Toula 15 m
- info: 3 joins made automatically (look at the longest ones on the map)  
  Ghiacciaio Toula top walk 201 m; Raccordo Piste Plan Checrouit top ski 38 m; Magic carpet (bottom) ski 145 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1501346555, 3267 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (95749068, 163 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: dead end: 1, run climbs: 2
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [6.906, 45.7677, 6.9747, 45.8496] to [6.8782, 45.759, 6.9809, 45.8542]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Courmayeur (rides both ways), Val Veny (rides both ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Skyway Monte Bianco
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 102 of 102 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs courmayeur
