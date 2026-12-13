# Манжерок (Manzherok) (manzherok)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**53 runs (47 named, 54.5 km), 12 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)  
  "Легенда 390": does not climb (a one-way lift that carries skiers both ways: two_way_lifts; a lift top with no run down: links; a private or club lift: isolated_lifts with a note)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Поток walk 38 m; Тайга ski 13 m
- info: audit: no rating: 1
- info: the resort's outline way/742790547 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): "Легенда 1000", "Легенда 390", "Легенда 390": does not climb, "Легенда 610", Перевал 1100, Перевал 890
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 53 of 53 run pieces
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs manzherok
