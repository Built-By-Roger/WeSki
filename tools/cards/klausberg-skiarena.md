# Klausberg Skiarena (klausberg-skiarena)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**82 runs (45 named, 50.6 km), 20 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 39 of 82 run pieces  
  not reachable: ['1a', '1b', '9', '9a', 'Alm-Express', 'Family Fun Park', 'Gamslaiten', 'Glück', 'Michl', 'Seenock', 'Seenock sun', 'Smiley', 'Snow Tubing Area', 'Sonnklar', 'Tottomandl', 'unnamed#13', 'unnamed#2', 'unnamed#71', 'unnamed#72', 'unnamed#73', 'unnamed#74', 'unnamed#75', 'unnamed#76', 'unnamed#77', 'unnamed#78', 'unnamed#79', 'unnamed#80', 'unnamed#81']
- **LOOK**: 2 runs climb more than 12 m  
  Talabfahrt 33 m; Baurschaft (Sonnen) 36 m
- info: 4 joins made automatically (look at the longest ones on the map)  
  9a top walk 130 m; 9 top ski 70 m; 9 bottom ski 213 m; Slope to the valley top ski 50 m
- info: audit: flat black: 1, run climbs: 2, run missing: 2
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Alm-Express, Alpinwellt Family Skilift Weißenbach, Berger, Bernhard Glück, Family Fun Park, Pichler, Seenock, Snow Tubing Area, Sonnklar, Speikboden - Monte Spico, Tottomandl
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (klausberg-skiarena: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs klausberg-skiarena
