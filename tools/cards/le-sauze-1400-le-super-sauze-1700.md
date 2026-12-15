# Le Sauze 1400 / Le Super-Sauze 1700 (le-sauze-1400-le-super-sauze-1700)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**123 runs (45 named, 49.1 km), 19 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Accroland 16 m
- info: 3 joins made automatically (look at the longest ones on the map)  
  None top ski 82 m; None top walk 59 m; Pré Clos ski 6 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (535282450, 1339 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (535281760, 1177 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: flat black: 1, lift missing: 2, run climbs: 2
- info: the resort's outline relation/19550313 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 125 of 125 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs le-sauze-1400-le-super-sauze-1700
