# Riksgränsen (riksgransen)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**26 runs (15 named, 12.9 km), 6 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 64 of 70 run pieces  
  not reachable: ['unnamed#0', 'unnamed#1', 'unnamed#2', 'unnamed#3', 'unnamed#4', 'unnamed#5']
- info: 44 run pieces hidden (not on the resort's list and not a link)  
  (no name) (97207528, 2220 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (97207521, 1500 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1157359312, 1431 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1157359328, 1175 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1157359316, 1161 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (97207525, 1160 m): OpenStreetMap: backcountry, no nam
- info: audit: flat black: 3
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs riksgransen
