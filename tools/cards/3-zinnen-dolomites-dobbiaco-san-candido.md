# 3 Zinnen Dolomites (Dobbiaco - San Candido - Braies - Sesto - Alta Pusteria) (3-zinnen-dolomites-dobbiaco-san-candido)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**190 runs (68 named, 83.9 km), 35 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 167 of 190 run pieces  
  not reachable: ['19 - Haunold', '19a - Haunold West', '19b - Mandoriese', '20 - Doris', '21 - Untertal', '22 - Lärchen', '23 - Erschbaum', 'unnamed#0', 'unnamed#1', 'unnamed#10', 'unnamed#12', 'unnamed#13', 'unnamed#14', 'unnamed#15', 'unnamed#16', 'unnamed#17', 'unnamed#18', 'unnamed#2', 'unnamed#20', 'unnamed#21', 'unnamed#3', 'unnamed#4', 'unnamed#9']
- **LOOK**: 1 runs climb more than 12 m  
  II - Popera 16 m
- info: audit: run climbs: 2, stub: 6
- info: the resort's outline relation/15532830 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [12.3223, 46.6503, 12.4176, 46.7352] to [12.192, 46.5948, 12.4891, 46.7389]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Campo Scuola, Col d'la Tenda, Doris, Erschbaum, Lärchen, Magic carpet, Monte Baranci, Rienz - Rienza, Surface lift, Trenker, Untertal
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (3-zinnen-dolomites-dobbiaco-san-candido: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs 3-zinnen-dolomites-dobbiaco-san-candido
