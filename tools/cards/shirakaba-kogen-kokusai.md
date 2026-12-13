# 白樺高原国際スキー場, Shirakaba Kogen Kokusai Ski, しらかばこうげんこくさいすきいじょ (shirakaba-kogen-kokusai)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**15 runs (2 named, 10.6 km), 4 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 10 of 15 run pieces  
  not reachable: ['unnamed#2', 'unnamed#3', 'unnamed#9', '夢の平線', '林道夢の平線']
- info: 3 joins made automatically (look at the longest ones on the map)  
  林道夢の平線 top ski 40 m; None bottom ski 41 m; 夢の平線 ski 54 m
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [138.2687, 36.121, 138.2902, 36.1336] to [138.2639, 36.1177, 138.298, 36.1449]
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (shirakaba-kogen-kokusai: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs shirakaba-kogen-kokusai
