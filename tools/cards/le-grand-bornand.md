# Le Grand-Bornand (le-grand-bornand)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**109 runs (53 named, 58.4 km), 25 lifts. 3 things to look at.**

- **LOOK**: 1 runs on the resort's list are not on the map  
  Espace débutants Le Castor (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: lifts on the resort's list: 22 of 24 on the map  
  MISSING: CHATILLON, COTE. A missing chair or gondola usually means a missing area: find it before going live (not in OpenStreetMap: extra_lifts; removed by the resort: explain it in the official json under lifts_explained)
- **LOOK**: 16 runs have a moved line against the live map; 16 must go back  
  Les Paquerettes: joins changed: lift:Alpage Express, run:1354627691, run:1359543022, run:Les Myosotis; Les Tarines: joins changed: run:1359544664, run:Le Lac; Piste 2000: photo-cut score 0.07 -> 0.09 does not rise by 0.05; joins changed: run:1031858991; l'abondance: photo-cut score 0.16 -> 0.12 does not rise by 0.05; joins changed: run:l'Abondance; l'Abondance: photo-cut score 0.33 -> 0.32 does not rise by 0.05; joins changed: run:Les violettes, run:l'Abondance; Glisse en coeur: photo-cut score 0.24 -> 0.26 does not rise by 0.05; Les Gentianes: photo-cut score 0.08 -> 0.12 does not rise by 0.05; moved 172 m at most, more than 70 m (it may be the next run); joins changed: run:l'Abondance; Les
- info: 3 joins made automatically (look at the longest ones on the map)  
  None top ski 145 m; Stade Tessa Worley bottom ski 103 m; Les Myrtilles top ski 72 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (66383884, 255 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 2 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 1, no rating: 2, run missing: 1, stub: 1
- info: change from the previous build: named 50 -> 53, km 57.3 -> 58.4
- info: the resort's outline relation/5994252 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  51 on the list, 91 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 110 of 110 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
