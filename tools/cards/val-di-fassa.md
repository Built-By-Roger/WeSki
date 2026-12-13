# Val di Fassa (val-di-fassa)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**133 runs (61 named, 71.9 km), 41 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 117 of 133 run pieces  
  not reachable: ['Campo Scuola Ciampedie', 'Ciampedie - Pian Pecei', 'Cigolade', 'Prà Martin', 'Thöni', 'Tomba', 'Vajolet 1', 'Vajolet 2', 'unnamed#10', 'unnamed#11', 'unnamed#55']
- info: 10 joins made automatically (look at the longest ones on the map)  
  Vajolet 1 bottom ski 112 m; Martinelli top ski 130 m; Canazei bottom walk 196 m; None top ski 39 m; Pian Frataces top ski 69 m; Pian Frataces bottom ski 47 m; Pian Frataces top ski 47 m; Pian Frataces bottom ski 69 m; Martinelli ski 42 m; Vajolet I (bottom) ski 112 m
- info: audit: lift missing: 1, stub: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Avisio, Camp Scuola Ciampediè, Col Rodella, Furcela de Saslonch - Langkofelschartenbahn - Forcella del Sassolungo, Magic carpet, Pian Peccei - Ciampedie, Pian Peccei - Pramartin, Sass Pordoi, Vajolet I, Vajolet II, Vigo - Catinaccio
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs val-di-fassa
