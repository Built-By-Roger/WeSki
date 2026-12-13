# Autrans - Grand domaine la Sure (autrans-grand-domaine-la-sure)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**32 runs (14 named, 15.1 km), 7 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 30 of 32 run pieces  
  not reachable: ['Chatelans', 'Égarlettes']
- info: 3 joins made automatically (look at the longest ones on the map)  
  Route de la Molière top ski 42 m; None bottom ski 62 m; unnamed#23 ski 145 m
- info: audit: dead end: 1, lift missing: 1
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (autrans-grand-domaine-la-sure: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs autrans-grand-domaine-la-sure
