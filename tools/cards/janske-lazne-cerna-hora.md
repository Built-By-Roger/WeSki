# Janské Lázně - Černá hora (janske-lazne-cerna-hora)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**35 runs (17 named, 17.9 km), 17 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 30 of 35 run pieces  
  not reachable: ['SkiTour', 'Sport 1', 'Sport 2', 'Sport 3']
- **LOOK**: 1 runs climb more than 12 m  
  SkiTour 12 m
- info: 4 joins made automatically (look at the longest ones on the map)  
  SkiTour top walk 239 m; SkiTour bottom ski 231 m; Ford Černohorská top ski 60 m; Ford Černohorská bottom ski 59 m
- info: audit: lift missing: 1, run climbs: 1
- info: the resort's outline relation/17566465 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Kolínská bouda, Lučiny, Sport 1, Sport 2, Černá bouda
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs janske-lazne-cerna-hora
