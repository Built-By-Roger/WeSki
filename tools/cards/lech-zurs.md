# Lech/Zürs (lech-zurs)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**160 runs (79 named, 116.7 km), 32 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 153 of 160 run pieces  
  not reachable: ['Erzberg', 'Erzberg Standard', 'Flexenmähder', 'Guggis', 'Hasenfluhscharte', 'Muggengrat - Täli', 'Muggengrat - Zürsersee']
- **LOOK**: 6 runs climb more than 12 m  
  Abendweide 43 m; Juppenspitze 38 m; Erzberg Standard 57 m; Hexenboden Ost 20 m; Trittkopf Antenne Pazieltal 163 m; Wöster Bockbachtal 128 m
- info: 27 joins made automatically (look at the longest ones on the map)  
  Skiroute - Madloch - Zug top ski 47 m; Juppenspitze top walk 144 m; Jazzi top walk 173 m; Muggengrat - Zürsersee top ski 130 m; Muggengrat - Zürsersee bottom walk 167 m; Mähder top walk 112 m; Flexenmähder bottom ski 97 m; Guggis top ski 130 m; Erzberg Standard top walk 219 m; Madlochalm top walk 220 m; Hohe Standard top walk 181 m; Schlegelkopf - Rudalpe - Lech bottom ski 129 m; Schlegelkopf - Rudalpe - Lech top ski 43 m; Schlegelkopf - Rudalpe - Lech bottom ski 111 m; Balmen bottom ski 102 m; Familienabfahrt bottom ski 53 m; Hexenboden Nord bottom ski 215 m; Muggengrat - Täli top walk 99 m; Muggengrat - Täli bottom ski 80 m; None bottom ski 107 m; Multifunktionsweg Ochsenboden bottom ski 1
- info: audit: dead end: 4, flat black: 2, run climbs: 6, run missing: 8, steep green: 1, stub: 1
- info: the resort's outline relation/3506940 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [10.0972, 47.151, 10.1889, 47.2484] to [10.0748, 47.1445, 10.2363, 47.2529]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Babylift, Hexenboden, Magic carpet, Muggengratbahn, Schüttbodenlift, Seekopfbahn, Trittalpbahn, Trittkopfbahn I, Trittkopfbahn II, Zürsersee, Übungshangbahn
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (lech-zurs: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs lech-zurs
