# Pragelato (pragelato)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**8 runs (4 named, 5.2 km), 2 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 1 of 21 run pieces  
  not reachable: ['Belotte', 'Clot della Soma', 'Smeraldo', 'unnamed#0', 'unnamed#1', 'unnamed#10', 'unnamed#11', 'unnamed#12', 'unnamed#13', 'unnamed#14', 'unnamed#15', 'unnamed#2', 'unnamed#3', 'unnamed#4', 'unnamed#7', 'unnamed#8']
- **LOOK**: 2 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)  
  Trampolini (in disuso) (base): not reachable: no way back; Trampolini (in disuso) (top): not reachable: no way back (a one-way lift that carries skiers both ways: two_way_lifts; a lift top with no run down: links; a private or club lift: isolated_lifts with a note)
- info: 4 joins made automatically (look at the longest ones on the map)  
  None top walk 54 m; None bottom ski 118 m; Clot della Soma walk 214 m; Clot della Soma ski 74 m
- info: 13 run pieces hidden (not on the resort's list and not a link)  
  (no name) (520788582, 2180 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (520788583, 2028 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (531621969, 1724 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (519099967, 1662 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (531621970, 1614 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (520788581, 1192 m): OpenStreetMap: backcountry, no nam
- info: audit: dead end: 1, lift missing: 4, run climbs: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Trampolini
- pass: 0 shown runs rated by guess
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs pragelato
