# Kranjska Gora (kranjska-gora)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**75 runs (3 named, 21.2 km), 15 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 76 of 78 run pieces  
  not reachable: ['unnamed#0', 'unnamed#1']
- info: 3 run pieces hidden (not on the resort's list and not a link)  
  (no name) (562001364, 198 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (583281477, 132 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (583281479, 16 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: lift missing: 1, run climbs: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Slatna
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs kranjska-gora
