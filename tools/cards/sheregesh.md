# Шерегеш, Sheregesh (sheregesh)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**123 runs (33 named, 72.5 km), 24 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name), Асыр №2
- **LOOK**: reachable from the base: 113 of 126 run pieces  
  not reachable: ['unnamed#17', 'unnamed#18', 'Асыр', 'Асыр №1', 'Асыр №2', 'Асыр №3', 'Сектор Е Утуя', 'Сектор Е № 6f', 'Сектор Е № 7f', 'Сектор Е № 8', 'Сектор Е № 8f']
- info: 3 joins made automatically (look at the longest ones on the map)  
  Сектор Е № 1 ski 5 m; Freestyle (top) ski 117 m; QUIKSILVER парк (top) ski 113 m
- info: 3 run pieces hidden (not on the resort's list and not a link)  
  (no name) (471108285, 696 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (467949055, 688 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (467969972, 561 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: flat black: 2, no rating: 3, steep green: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Gesh Fly (rides both ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Асыр, Центральная, Шермонт
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs sheregesh
