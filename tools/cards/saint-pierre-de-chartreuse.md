# Saint-Pierre-de-Chartreuse (saint-pierre-de-chartreuse)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**14 runs (4 named, 4.8 km), 10 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 8 of 14 run pieces  
  not reachable: ['Chevreuils', 'Tétras', 'unnamed#0', 'unnamed#1', 'unnamed#2', 'unnamed#8']
- info: 1 joins made automatically (look at the longest ones on the map)  
  unnamed#6 walk 154 m
- info: audit: lift missing: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Creux de la Neige, Mickey, Scia, Timelles, Uzet
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (saint-pierre-de-chartreuse: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs saint-pierre-de-chartreuse
