# 白馬コルチナ, Hakuba Cortina, 白馬岩岳コルチナ (hakuba-cortina)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**21 runs (16 named, 14.0 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  None top walk 204 m; None bottom ski 214 m
- info: audit: lift missing: 1, no rating: 2, run climbs: 1, run missing: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 21 of 21 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs hakuba-cortina
