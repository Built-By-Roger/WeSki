# Domaine Autrans - Méaudre (domaine-autrans-meaudre)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**51 runs (24 named, 26.4 km), 14 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 17 of 51 run pieces  
  not reachable: ['Aigle', 'Alisier', 'Anémones', 'Bordercross', 'Chatelans', 'Chevreuils', 'Fardolat', 'Marmottes', 'Morticot', 'Ours', 'Piste des anémones', 'Quoi', 'Route de la Molière', 'Scialet', 'Tunnel', 'unnamed#35', 'unnamed#36', 'unnamed#37', 'unnamed#38', 'unnamed#46', 'unnamed#47', 'Égarlettes']
- info: 3 joins made automatically (look at the longest ones on the map)  
  Route de la Molière top ski 42 m; None bottom ski 62 m; unnamed#46 ski 145 m
- info: audit: dead end: 1, lift missing: 3, steep green: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Baby, Crêtes, Grand Poya, Grande Brèche 1, Grande Brèche 2, Mortier, Quoi
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs domaine-autrans-meaudre
