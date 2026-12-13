# Skiarena Jizerky (skiarena-jizerky)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**28 runs (17 named, 10.5 km), 18 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 13 of 28 run pieces  
  not reachable: ['Dětské hřiště u Arniky I', 'Dětský sever I', 'Dětský sever II', 'Dětský u Arniky II', 'Jih', 'Loučky I', 'Loučky II', 'Přemostění', 'U Arniky I', 'U Arniky II', 'unnamed#0', 'unnamed#11', 'unnamed#12']
- info: 2 joins made automatically (look at the longest ones on the map)  
  Přemostění top ski 44 m; Přemostění bottom ski 44 m
- info: audit: lift missing: 2, stub: 1
- info: the resort's outline relation/18543248 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Loučky I, Loučky II, Weber, Zalomený, Špičák 1 - lanová dráha, Špičák I - pod lesem, Špičák I - přibližovák, Špičák II - dětský vlek, Špičák II - lanová dráha, Špičák II - zalomený
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs skiarena-jizerky
