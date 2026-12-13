# 金龙山滑雪场 (resort-inner-mongolia-1ebfc0)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**17 runs (17 named, 10.2 km), 4 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 16 shown runs rated by guess  
  1, 10, 11, 12, 13, 2, 3, 4, 5, 6, 7, 8, 9, U型场地, 初级雪道（东侧）, 空中技巧
- **LOOK**: reachable from the base: 9 of 17 run pieces  
  not reachable: ['10', '11', '12', '13', '6', '7', '8', '9']
- info: 5 joins made automatically (look at the longest ones on the map)  
  空中技巧 top walk 63 m; U型场地 top ski 53 m; 初级雪道（西侧） bottom ski 48 m; 初级雪道（东侧） bottom ski 48 m; 空中技巧 ski 123 m
- info: audit: no rating: 16
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Lift
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs resort-inner-mongolia-1ebfc0
