# 白馬五竜, Hakuba Goryu (hakuba-goryu)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**19 runs (0 named, 11.8 km), 11 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 18 of 19 run pieces  
  not reachable: ['unnamed#6']
- info: 2 joins made automatically (look at the longest ones on the map)  
  None top ski 112 m; unnamed#2 ski 122 m
- info: audit: lift missing: 2
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs hakuba-goryu
