# Роза Хутор, Rosa Khutor (rosa-khutor)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**215 runs (51 named, 81.3 km), 30 lifts. 3 things to look at.**

- **LOOK**: 5 runs on the resort's list are not on the map  
  Незабудка, Роза Блейд ниже 1170, Роза Стар выше 1170, Учебный склон, Шале (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 1 ratings changed against the live map  
  Квартет: rating 2 -> 3 with no source and date in the official json "changes"
- **LOOK**: 6 runs climb more than 12 m  
  Azalea 13 m; Календула 21 m; Yavor 2 17 m; B52 16 m; Roza Plato 15 m; Labyrint 16 m
- info: 13 joins made automatically (look at the longest ones on the map)  
  Labyrint bottom walk 197 m; Ozernaya bottom walk 89 m; Rosa Star top ski 55 m; Gorizont bottom walk 165 m; Ozernaya top ski 58 m; Oryel top walk 191 m; Yurev Khutor ski 39 m; Triton ski 48 m; B52 ski 166 m; Ozernaya ski 295 m; Arbor walk 21 m; Borey ski 3 m; Azalea ski 58 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (468282231, 120 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: 3 lifts flagged for review were already on the previous build (checked then)
- info: audit: run climbs: 7, steep green: 1, stub: 16
- info: same counts as the previous build
- info: the resort's outline relation/6929820 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  68 on the list, 106 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 29 of 29 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 216 of 216 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
