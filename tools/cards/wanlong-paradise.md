# Wanlong Paradise Resort, 万龙度假天堂 (wanlong-paradise)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**35 runs (31 named, 31.5 km), 9 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  20 Hidden Dragon
- info: 3 joins made automatically (look at the longest ones on the map)  
  Queen's Lane (Wanlong – Yunding Link Trail) bottom ski 96 m; 26 Cloud Dragon ski 21 m; 31 Yellow Dragon ski 20 m
- info: audit: no rating: 1, run missing: 3
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Lift
- pass: reachable from the base: 35 of 35 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (wanlong-paradise: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs wanlong-paradise
