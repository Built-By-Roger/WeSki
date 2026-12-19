# Centro de Ski Chapa Verde (centro-de-chapa-verde)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**26 runs (26 named, 26.0 km), 6 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  El Chapa, Enlace Indio-Atajo
- **LOOK**: 1 runs climb more than 12 m  
  Murallones 19 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  La Cimarra bottom ski 39 m; La Virgen bottom ski 116 m
- info: audit: flat black: 1, no rating: 2, run climbs: 1
- pass: reachable from the base: 26 of 26 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (centro-de-chapa-verde: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs centro-de-chapa-verde
