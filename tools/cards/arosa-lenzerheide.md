# Arosa Lenzerheide (arosa-lenzerheide)

Built 2026-12-20 by tools/pipeline.py. Terrain: reused from the work folder.

**356 runs (146 named, 161.2 km), 48 lifts. 2 things to look at.**

- **LOOK**: 3 runs on the resort's list are not on the map  
  12a Tomelitäli, Carmenna Berg, Tomelitäli (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 2 runs have a moved line against the live map; 1 must go back  
  #469987263: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Lavoz ↦ Stätz, run:Verbindung Lavoz/Stätz (no photo-cut scores: run align_trails.py <id> <src> --review)
- info: 9 joins made automatically (look at the longest ones on the map)  
  None bottom ski 45 m; None top ski 45 m; Verbindung Lenzerheide - Crestas top walk 214 m; None bottom ski 61 m; Bossi Hang bottom walk 106 m; None top ski 47 m; Kulmwiese bottom walk 180 m; Weisshorngipfel-Sattelhütte-LAW Mitte walk 15 m; Skischul-Piste ski 280 m
- info: 12 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1363845821, 3066 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (574178906, 466 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (471235661, 325 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (471235644, 61 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (574178905, 60 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1486915745, 58 m): unnamed piece, not on 
- info: 2 lifts flagged for review were already on the previous build (checked then)
- info: audit: dead end: 1, no rating: 2, run climbs: 2, run missing: 2, steep green: 2, stub: 6
- info: change from the previous build: runs 365 -> 356, km 170.8 -> 161.2
- info: the resort's outline relation/7119568 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Urdenbahn (rides both ways)
- pass: ratings checked against the resort's own list  
  235 on the list, 235 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 47 of 47 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 368 of 368 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
