# Estació d'esquí Port del Comte (estacio-d-esqui-port-del-comte)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**37 runs (26 named, 27.8 km), 13 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Debutants 2
- info: audit: no rating: 1
- pass: reachable from the base: 37 of 37 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs estacio-d-esqui-port-del-comte
