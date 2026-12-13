# Nevados de Chillán (Formerly Termas de Chillán) (nevados-de-chillan-formerly-termas-de-ch)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**51 runs (31 named, 31.7 km), 11 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 51 of 52 run pieces  
  not reachable: ['unnamed#21']
- **LOOK**: 2 runs climb more than 12 m  
  Bosque Nevado 13 m; Carpinteros 12 m
- info: 3 joins made automatically (look at the longest ones on the map)  
  None top ski 49 m; None bottom ski 44 m; unnamed#48 ski 92 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (461813871, 1302 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: lift missing: 2, run climbs: 3
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-71.4304, -36.9125, -71.395, -36.8782] to [-71.4391, -36.9167, -71.3808, -36.8724]
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs nevados-de-chillan-formerly-termas-de-ch
