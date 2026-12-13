# Cortina d'Ampezzo (cortina-d-ampezzo)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**99 runs (53 named, 71.9 km), 25 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 32 of 99 run pieces  
  not reachable: ['Alberto Tomba', 'Ansiei', 'Antelao - Cino Menegus', 'Armentarola', 'Averau', 'Bianca', 'Brosolas', 'Caprioli', 'Ciastel', 'Cinque Torri', 'Col Gallina', 'Col de Varda', 'Collegamento Col Gallina - Bai de Dones', 'Collegamento Falzarego - Col Gallina', 'Collegamento Lagazuoi - Col Gallina', 'Donariè', 'Falzarego', 'Fedo', 'Follina', 'La Pala', 'Lagazuoi', 'Limedes', 'Lino Lacedelli', 'Loita', 'Malon 1', 'Malon 2', 'Mazzorana', 'Nuvolau', 'Ovest', 'Potor', 'Raccordo Nuvolau', 'Sass', 'Scoiattoli
- **LOOK**: 1 runs climb more than 12 m  
  Tambres 13 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  Faloria - Cortina bottom ski 145 m; Cortina – Mandres – Faloria (bottom) ski 145 m
- info: audit: run climbs: 2
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Ansiei, Col de Varda, Cortina – Mandres – Faloria, Donarié, La Loita, Magic carpet, Malón - Monte Agudo, Padeon, Pian de Ra Bigontina, Rio Gere - Pian de Ra Bigontina, Rio Gere - Son Forca, San Marco, Taiarezze - Malón, Tambres, Tondi di Faloria, Vitelli
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (cortina-d-ampezzo: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs cortina-d-ampezzo
