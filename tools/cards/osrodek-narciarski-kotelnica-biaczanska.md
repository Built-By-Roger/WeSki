# Ośrodek Narciarski Kotelnica Białczańska, Kotelnica Białczańska (osrodek-narciarski-kotelnica-biaczanska)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**49 runs (40 named, 26.7 km), 22 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  None bottom ski 49 m; Trasa zjazdowa 5 bottom ski 54 m; Trasa zjazdowa 5 top ski 55 m
- info: audit: run missing: 11
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Chair lift VII "Kaniówka", Magic carpet 11, T-bar 10, T-bar 12, T-bar 13, T-bar 8, T-bar 9
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 49 of 49 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs osrodek-narciarski-kotelnica-biaczanska
