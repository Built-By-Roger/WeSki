# Marmolada (marmolada)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**37 runs (9 named, 15.7 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Bellunese 19 m
- info: 8 joins made automatically (look at the longest ones on the map)  
  Serrai di Sottoguda top ski 92 m; Serrai di Sottoguda top walk 220 m; Serrai di Sottoguda bottom ski 92 m; Serrai di Sottoguda bottom ski 99 m; Serrai di Sottoguda bottom walk 80 m; unnamed#3 ski 147 m; Padon ski 130 m; Serrai di Sottoguda ski 22 m
- info: audit: flat black: 2, lift missing: 2, run climbs: 1, run missing: 1, stub: 4
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [11.8579, 46.4191, 11.9166, 46.4671] to [11.8515, 46.4171, 11.9414, 46.4712]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 37 of 37 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (marmolada: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs marmolada
