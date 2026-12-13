# Драгобрат, Drahobrat (drahobrat)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**23 runs (0 named, 9.9 km), 14 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)  
  Журавель (учбовий) (base): not reachable: no way back; Журавель (учбовий) (top): not reachable: no way back (a one-way lift that carries skiers both ways: two_way_lifts; a lift top with no run down: links; a private or club lift: isolated_lifts with a note)
- info: 1 joins made automatically (look at the longest ones on the map)  
  unnamed#15 ski 5 m
- info: 9 run pieces hidden (not on the resort's list and not a link)  
  (no name) (262033858, 1217 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (759193678, 979 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (158661974, 881 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1365376271, 444 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (553264250, 417 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (158661971, 384 m): OpenStreetMap: backcountry, no name (n
- info: audit: run climbs: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Бугель "ОАЗА 1", Бугель "ОАЗА", Журавель, Мультиліфт "ОАЗА"
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 32 of 32 run pieces
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs drahobrat
