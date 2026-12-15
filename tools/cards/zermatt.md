# Zermatt – Cervinia (zermatt)

Built 2026-12-15 by tools/pipeline.py. Terrain: reused from the work folder.

**383 runs (149 named, 231.0 km), 66 lifts. 4 things to look at.**

- **LOOK**: 4 runs on the resort's list are not on the map  
  Mittelritz, Paradise, Platte, Pre de Veau-Pirovano (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: reachable from the base: 386 of 390 run pieces  
  not reachable: ['unnamed#116', 'unnamed#142', 'unnamed#211', 'unnamed#58']
- **LOOK**: 2 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)  
  Rote Nase (base): not reachable; Rote Nase (top): not reachable (a one-way lift that carries skiers both ways: two_way_lifts; a lift top with no run down: links; a private or club lift: isolated_lifts with a note)
- **LOOK**: 2 runs climb more than 12 m  
  Ventina Ghiacciaio 18 m; Balmbrunnen 18 m
- info: 12 joins made automatically (look at the longest ones on the map)  
  Pirovano - Cervinia bottom ski 152 m; None top ski 180 m; Cieloalto-Cervinia top ski 71 m; None top walk 156 m; None bottom ski 179 m; Kuhbodmen bottom ski 98 m; Balmbrunnen top ski 45 m; Landtunnel bottom ski 52 m; Schweigmatten bottom ski 142 m; Brunnjeschbord top ski 40 m; White Hare top ski 181 m; Gornergrat ski 6 m
- info: 7 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1461646631, 209 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1551200375, 197 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (905018122, 71 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (903540910, 64 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (905048252, 59 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (23398596, 45 m): unnamed piece, not on the
- info: 8 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 2, lift missing: 3, run climbs: 6, stub: 13
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  127 on the list, 185 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 37 of 37 on the map
- pass: 0 shown runs rated by guess
