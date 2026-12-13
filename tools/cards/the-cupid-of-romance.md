# スノーリゾート ロマンスの神様, The Cupid of Romance (the-cupid-of-romance)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**25 runs (11 named, 11.0 km), 5 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name)
- **LOOK**: reachable from the base: 22 of 25 run pieces  
  not reachable: ['ウッドランコース', 'パイオニアコース']
- info: 2 joins made automatically (look at the longest ones on the map)  
  ヤマビココース bottom ski 45 m; ヤマビココース walk 118 m
- info: audit: no rating: 11
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [138.396, 36.8042, 138.4124, 36.8302] to [138.3907, 36.7946, 138.4175, 36.8345]
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs the-cupid-of-romance
