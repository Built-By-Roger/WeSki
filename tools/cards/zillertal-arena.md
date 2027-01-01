# Zillertal Arena (zillertal-arena)

Built 2026-12-21 by tools/pipeline.py. Terrain: reused from the work folder.

**294 runs (85 named, 133.1 km), 61 lifts. 5 things to look at.**

- **LOOK**: 6 runs on the resort's list are not on the map  
  60 Königsleiten Müllach, Funty-Piste, Gerlos Übungswiese (Haberl), Kinderland Arena Center, Skiroute Kreuzwiese, Zell am Ziller - Umfahrung Karspitzbahn (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: lifts on the resort's list: 47 of 52 on the map  
  MISSING: Kinderland Gerlos, Almhoflift, Babylift Rosenalm, Babylift Gerlosstein, Förderbahnd Duxeralm. A missing chair or gondola usually means a missing area: find it before going live (not in OpenStreetMap: extra_lifts; removed by the resort: explain it in the official json under lifts_explained)
- **LOOK**: reachable from the base: 289 of 305 run pieces  
  not reachable: ['1', '1a', '2', '3', '4', 'unnamed#0', 'unnamed#1', 'unnamed#10', 'unnamed#11', 'unnamed#12', 'unnamed#13', 'unnamed#14', 'unnamed#7', 'unnamed#8', 'unnamed#9']
- **LOOK**: 1 runs climb more than 12 m  
  52 15 m
- **LOOK**: change from the previous build: runs 295 -> 294, named 86 -> 85, km 133.4 -> 133.1  
  fewer lifts or named runs than before: compare before pushing
- info: 8 joins made automatically (look at the longest ones on the map)  
  Skiweg Zell am Ziller bottom ski 41 m; Skiweg Zell am Ziller top ski 58 m; Skiweg Zell am Ziller bottom ski 58 m; Skiweg Zell am Ziller top ski 57 m; None bottom ski 160 m; 55b bottom ski 44 m; None top ski 84 m; Skiroute Isskogel Talstation ski 39 m
- info: 11 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1358100887, 727 m): OpenStreetMap: backcountry, no name (not a resort run); ehemalige Mittelstationspiste (1375450927, 385 m): hidden by hand: a former run by an old mid-station, as its OpenStreetMap name says ('ehemalige', former); not on the resort's list; (no name) (1473348425, 198 m): OpenStreetMap: backcountry, no name (not a resort run); Skiweg Zell am Ziller (558399858, 194 m): OpenStreetMap: private; Wintersportschule Krimml (1458278987, 130 m): OpenStreetMap: private; (no nam
- info: 4 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 2, no rating: 2, run climbs: 1, run missing: 1, stub: 5
- pass: ratings checked against the resort's own list  
  70 on the list, 128 matched, 1 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
