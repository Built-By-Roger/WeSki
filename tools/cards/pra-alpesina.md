# Prà Alpesina (pra-alpesina)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**14 runs (3 named, 6.7 km), 9 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 3 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)  
  Funivia Malcesine-Monte Baldo (tratto primo) (base): not reachable; Funivia Malcesine-Monte Baldo (tratto primo) (top): not reachable; Funivia Malcesine-Monte Baldo (secondo tratto) (base): not reachable (a one-way lift that carries skiers both ways: two_way_lifts; a lift top with no run down: links; a private or club lift: isolated_lifts with a note)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Diretta Prà Alpesina ski 49 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Funivia Malcesine-Monte Baldo
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 14 of 14 run pieces
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs pra-alpesina
