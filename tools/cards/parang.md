# Parâng (parang)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**13 runs (11 named, 11.2 km), 8 lifts. 4 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  Partia ,,C", Partia ,,Slima"
- **LOOK**: reachable from the base: 10 of 13 run pieces  
  not reachable: ['Partia ,,Slima"', 'Partia ,,Zidul Mortii"', 'Partie']
- **LOOK**: 1 runs climb more than 12 m  
  Partia ,,Slima" 47 m
- info: 3 joins made automatically (look at the longest ones on the map)  
  Partia ,,Slima" top ski 46 m; Partie top walk 87 m; Partia B walk 17 m
- info: audit: no rating: 2, run climbs: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Teleschi Partia C, Teleschi Poienita
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (parang: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs parang
