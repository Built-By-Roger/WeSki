# 札幌藻岩山スキー場, Sapporo Moiwayama (sapporo-moiwayama)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**15 runs (1 named, 8.8 km), 6 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 0 of 15 run pieces  
  not reachable: ['Mt.Moiwa Kanko Road', 'unnamed#0', 'unnamed#1', 'unnamed#10', 'unnamed#11', 'unnamed#12', 'unnamed#13', 'unnamed#14', 'unnamed#2', 'unnamed#3', 'unnamed#4', 'unnamed#5', 'unnamed#7', 'unnamed#8', 'unnamed#9']
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Moiwayama Ropeway
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs sapporo-moiwayama
