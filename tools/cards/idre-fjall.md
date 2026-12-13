# Idre Fjäll (idre-fjall)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**61 runs (38 named, 34.8 km), 24 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 60 of 61 run pieces  
  not reachable: ['unnamed#38']
- **LOOK**: 1 runs climb more than 12 m  
  Fäbodsvängen 15 m
- info: 9 joins made automatically (look at the longest ones on the map)  
  transport top ski 212 m; None bottom ski 44 m; Västbacken self timer top ski 42 m; None bottom ski 141 m; Ostbacken ski 32 m; Chocken walk 47 m; Askeliften 1 (top) ski 150 m; Askeliften 2 (top) ski 145 m; Askeliften (bottom) ski 125 m
- info: audit: no rating: 2, run climbs: 1
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs idre-fjall
