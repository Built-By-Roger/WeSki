# Альпика-Сервис, Alpika (alpika)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**49 runs (20 named, 17.6 km), 14 lifts. 4 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 22 of 50 run pieces  
  not reachable: ['B52', 'Crazy Khutor', 'Ekho', 'Kaskad', 'Labyrint', 'Muzhskoy Olimpiyskiy Spusk', 'Ober Khutor', 'Ozernaya', 'Triton', 'Zmeyka', 'unnamed#21', 'unnamed#31', 'unnamed#42', 'unnamed#43', 'unnamed#44']
- **LOOK**: 4 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)  
  Бугель в сноупарке (верх) (base): not reachable: no way back; Бугель в сноупарке (верх) (top): not reachable: no way back; Бугель в сноупарке (низ) (base): not reachable: no way back; Бугель в сноупарке (низ) (top): not reachable: no way back (a one-way lift that carries skiers both ways: two_way_lifts; a lift top with no run down: links; a private or club lift: isolated_lifts with a note)
- **LOOK**: 1 runs climb more than 12 m  
  Labyrint 16 m
- info: 22 joins made automatically (look at the longest ones on the map)  
  12 bottom walk 148 m; 11 bottom ski 144 m; 12 top ski 144 m; Triton top walk 151 m; Triton top ski 138 m; Muzhskoy Olimpiyskiy Spusk top walk 163 m; Labyrint top walk 101 m; Alpika top ski 138 m; Аибга top walk 127 m; Ozernaya top walk 189 m; Ozernaya bottom walk 189 m; B52 bottom ski 44 m; None bottom ski 91 m; Triton bottom ski 69 m; Kaskad top ski 40 m; Primavera walk 215 m; unnamed#42 ski 53 m; Triton ski 356 m; unnamed#21 ski 64 m; Ekho ski 43 m; Triton ski 119 m; 12 ski 254 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (468282231, 120 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: dead end: 3, run climbs: 1, run missing: 1, stub: 1
- info: the resort's outline relation/6930666 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [40.2806, 43.6245, 40.3418, 43.6785] to [40.2744, 43.6138, 40.3485, 43.683]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tirol (rides both ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Dafna, Solo, Surface lift, Бугель 1600 верх, Бугель 1600 низ, Бугель в сноупарке
- pass: 0 shown runs rated by guess
- **LOOK**: no mountain card made (alpika: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs alpika
