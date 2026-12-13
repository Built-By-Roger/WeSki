# Braunwald (braunwald)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**6 runs (2 named, 1.1 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 39 of 46 run pieces  
  not reachable: ['unnamed#32', 'unnamed#33', 'unnamed#34', 'unnamed#35', 'unnamed#36', 'unnamed#6', 'unnamed#8']
- info: 2 joins made automatically (look at the longest ones on the map)  
  None top walk 239 m; unnamed#3 walk 235 m
- info: 40 run pieces hidden (not on the resort's list and not a link)  
  (no name) (96493576, 2034 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (330982522, 1377 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (96493573, 1072 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (25957195, 1051 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (96493574, 922 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (900442909, 629 m): OpenStreetMap: backcountry, no name (not
- info: audit: dead end: 1, lift missing: 4
- info: the resort's outline relation/9051525 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [8.9851, 46.9259, 9.0064, 46.9622] to [8.9715, 46.9259, 9.0154, 46.9755]
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs braunwald
