# Livigno (livigno)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**169 runs (77 named, 82.0 km), 37 lifts. 4 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Stambecco
- **LOOK**: reachable from the base: 103 of 169 run pieces  
  not reachable: ['Amerikan Nord', 'Amerikan Sud', 'Autostrada', 'Degli Amant', 'Degli Amanti', 'Delle Cime', 'Ermellini', 'Freeride Cross', 'Giorgio Rocca', 'Giorgio Rocca Parte Bassa', 'Marmotta', 'Mottolino', 'Nera', 'Palipert', 'Paradisin', 'Paramountains', "Passo d'Eira", 'Pemonte 2', 'Pernice', 'Planon', 'Rondinella', 'Scoiattolo', 'Ski Wegg', 'Sponda', 'Sponda FIS', 'Trepalle', 'Trepalle 2', 'unnamed#102', 'unnamed#104', 'unnamed#114', 'unnamed#115', 'unnamed#157', 'unnamed#161', 'unnamed#162', 'unnamed#1
- **LOOK**: 20 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)  
  Palipert (9) (base): not reachable: no way back; Palipert (9) (top): not reachable: no way back; Amerikan (10) (base): not reachable: no way back; Amerikan (10) (top): not reachable: no way back; Teola Pianoni Bassi (1) (base): not reachable: no way back; Teola Pianoni Bassi (1) (top): not reachable: no way back; Valfin Monte della Neve (4) (base): not reachable: no way back; Valfin Monte della Neve (4) (top): not reachable: no way back; Monte Sponda (5) (base): not reachable: no way back; Monte (a one-way lift that carries skiers both ways: two_way_lifts; a lift top with no run down: links; a private or club lift: isolated_lifts with a note)
- info: audit: flat black: 1, no rating: 1, run climbs: 1, stub: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Amerikan, Easy Lift, Magic carpet, Monte Sponda, Mottolino Gondola, Palipert, Planon Skilift, Teola Pianoni Bassi, Trepalle, Valfin Monte della Neve, Yepi Lift
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs livigno
