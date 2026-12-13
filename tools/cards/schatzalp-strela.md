# Schatzalp/Strela (schatzalp-strela)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**15 runs (4 named, 7.6 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Bobbahnstrasse bottom ski 94 m
- info: the resort's outline relation/9326270 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [9.7925, 46.7944, 9.8254, 46.8157] to [9.7859, 46.7925, 9.841, 46.8202]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 15 of 15 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (schatzalp-strela: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs schatzalp-strela
