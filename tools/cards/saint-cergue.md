# Saint-Cergue (saint-cergue)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**12 runs (4 named, 2.6 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 5 of 12 run pieces  
  not reachable: ['Bois de St-Cergue', 'Corps de Garde', 'Débutants', 'Piste forestière', 'unnamed#1']
- info: audit: stub: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Basse-Ruche, Surface lift
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs saint-cergue
