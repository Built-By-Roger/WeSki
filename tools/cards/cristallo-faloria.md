# Cristallo - Faloria (cristallo-faloria)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**32 runs (16 named, 23.0 km), 7 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Faloria - Cortina 14 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  Faloria - Cortina bottom ski 145 m; Cortina – Mandres – Faloria (bottom) ski 145 m
- info: audit: run climbs: 2, run uphill: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 32 of 32 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs cristallo-faloria
