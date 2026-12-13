# 志賀高原 サンバレースキー場, Shiga Kogen Sun Valley (shiga-kogen-sun-valley)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**7 runs (3 named, 2.7 km), 1 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- **LOOK**: reachable from the base: 6 of 7 run pieces  
  not reachable: ['unnamed#1']
- info: 4 joins made automatically (look at the longest ones on the map)  
  None bottom ski 75 m; 初級コース top ski 150 m; None bottom walk 113 m; None top ski 49 m
- info: audit: lift missing: 2, no rating: 1, run missing: 3
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [138.4791, 36.7097, 138.4923, 36.72] to [138.4701, 36.7057, 138.4994, 36.725]
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (shiga-kogen-sun-valley: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs shiga-kogen-sun-valley
