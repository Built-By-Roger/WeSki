# Роза Хутор, Rosa Khutor (rosa-khutor)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**175 runs (44 named, 62.5 km), 27 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 174 of 176 run pieces  
  not reachable: ['Ober Khutor', 'unnamed#172']
- **LOOK**: 4 runs climb more than 12 m  
  Календула 21 m; Azalea 13 m; Yavor 2 17 m; Labyrint 16 m
- info: 24 joins made automatically (look at the longest ones on the map)  
  Gorizont bottom ski 43 m; B52 bottom ski 44 m; None bottom ski 159 m; Labyrint bottom walk 197 m; Triton bottom ski 69 m; Labyrint top walk 101 m; Ozernaya bottom walk 89 m; None top ski 64 m; Crazy Khutor top ski 172 m; Rosa Star top ski 55 m; Ozernaya top walk 72 m; Ober Khutor top walk 128 m; Ober Khutor bottom ski 72 m; None bottom walk 98 m; Yurev Khutor ski 39 m; Triton ski 48 m; Chamonix 24 ski 110 m; unnamed#111 ski 36 m; B52 ski 166 m; Ozernaya ski 295 m; Triton ski 94 m; Azalea ski 58 m; Crazy Khutor ski 189 m; Gorizont ski 218 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (468282231, 120 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: dead end: 3, run climbs: 4, stub: 13
- info: the resort's outline relation/6929820 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [40.2825, 43.6039, 40.3366, 43.6745] to [40.276, 43.5948, 40.3438, 43.679]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Olympia (rides both ways), Strela (rides both ways)
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs rosa-khutor
