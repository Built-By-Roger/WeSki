# Biel - Kinzig (biel-kinzig)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**13 runs (10 named, 7.3 km), 9 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 9 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)  
  Luftseilbahn Eierschwand-Ruogig (base): no way back; Luftseilbahn Eierschwand-Ruogig (top): no way back; Luftseilbahn Brügg-Eierschwand (top): no way back; Luftseilbahn Witerschwanden-Eggenbergli (base): not reachable: no way back; Luftseilbahn Witerschwanden-Eggenbergli (top): not reachable: no way back; Luftseilbahn Witerschwanden-Acherberg (base): not reachable: no way back; Luftseilbahn Witerschwanden-Acherberg (top): not reachable: no way back; Luftseilbahn Acherberg-Kessel (base): not reac (a one-way lift that carries skiers both ways: two_way_lifts; a lift top with no run down: links; a private or club lift: isolated_lifts with a note)
- **LOOK**: 1 runs climb more than 12 m  
  9 22 m
- info: audit: run climbs: 1
- info: the resort's outline relation/9284208 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Luftseilbahn Riedlig-Kinzig (rides both ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Luftseilbahn Brügg-Riedlig (rides both ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 13 of 13 run pieces
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs biel-kinzig
