# Champex-Lac (champex-lac)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**15 runs (5 named, 5.3 km), 4 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 1 of 18 run pieces  
  not reachable: ['Combe 1', 'Combe 2', 'La Bleue', 'La Noire', 'unnamed#0', 'unnamed#10', 'unnamed#12', 'unnamed#13', 'unnamed#14', 'unnamed#15', 'unnamed#16', 'unnamed#17', 'unnamed#4', 'unnamed#7', 'unnamed#8']
- info: 5 joins made automatically (look at the longest ones on the map)  
  None top walk 121 m; La Bleue top ski 127 m; Combe 2 top walk 94 m; La Bleue bottom walk 199 m; None top walk 165 m
- info: 3 run pieces hidden (not on the resort's list and not a link)  
  (no name) (907769077, 501 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (907769076, 422 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (907769075, 352 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [7.0903, 46.0168, 7.1176, 46.0345] to [7.0691, 46.0134, 7.1231, 46.0386]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Lac
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs champex-lac
