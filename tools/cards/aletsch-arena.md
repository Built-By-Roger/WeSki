# Aletsch Arena (aletsch-arena)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**221 runs (96 named, 97.0 km), 42 lifts. 6 things to look at.**

- **LOOK**: 12 runs on the resort's list are not on the map  
  Blauseehang, Brunni, Giltsteina, Ins Mittel, Lischa 46a blau, Salzgäb-Schönbiel, Scheene Bodu - Blausee Talstation, Schweibe, Sparrhorn, Trainerlifte Alpenrose, Variante Tunnel Piste, Verbindung Brunnegga (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 3 ratings changed against the live map  
  Abfahrtsroute Lax ab Galvera Tal: rating 1 -> 3 with no source and date in the official json "changes"; 79 Abfahrtsroute Lax ab Galvera Tal: rating 1 -> 3 with no source and date in the official json "changes"
- **LOOK**: 3 shown runs rated by guess  
  Blausee Trail
- **LOOK**: reachable from the base: 224 of 226 run pieces  
  not reachable: ['Blätz-Fieschertal']
- **LOOK**: 3 runs climb more than 12 m  
  48a 22 m; 79 15 m; Die Abfahrt 36 m
- **LOOK**: change from the previous build: named 97 -> 96  
  fewer lifts or named runs than before: compare before pushing
- info: 2 joins made automatically (look at the longest ones on the map)  
  Blausee Trail ski 11 m; Bettmersee ski 39 m
- info: 5 run pieces hidden (not on the resort's list and not a link)  
  frühere blaue Piste 84 (1508000651, 1288 m): hidden by hand: the old line of run 84 Brunnegga, no longer a piste: the resort's runs of that number are on their new lines, which the map shows; frühere rote Piste 84a (1508000652, 338 m): hidden by hand: the old line of run 84a Verbindung Brunnegga, no longer a piste: the resort's runs of that number are on their new lines, which the map shows; frühere rote Piste Brunnegga Grat (1508000653, 139 m): hidden by hand: the old line of run 86 Brunnegga G
- info: 10 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 6, run climbs: 5, stub: 3
- pass: ratings checked against the resort's own list  
  77 on the list, 88 matched, 5 corrected from OpenStreetMap
- pass: lifts on the resort's list: 34 of 34 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
