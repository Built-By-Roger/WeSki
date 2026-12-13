# La Féclaz (la-feclaz)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**22 runs (16 named, 12.1 km), 6 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 20 of 22 run pieces  
  not reachable: ['Campanule', 'Myosotis']
- info: 1 joins made automatically (look at the longest ones on the map)  
  Tapis couvert ESF (bottom) ski 143 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Téléski du Gust
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs la-feclaz
