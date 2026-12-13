# Estación de Esquí y Montaña de Sierra Nevada (estacion-de-esqui-y-montana-de-sierra-ne)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**169 runs (130 named, 107.6 km), 25 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Divisoria 14 m
- info: 4 joins made automatically (look at the longest ones on the map)  
  Enlace bottom ski 64 m; None top walk 124 m; Acceso a pista Half Pipe ski 124 m; Alfombra Mágica Mirlo Blanco (bottom) ski 120 m
- info: audit: run climbs: 2, steep green: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 169 of 169 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs estacion-de-esqui-y-montana-de-sierra-ne
