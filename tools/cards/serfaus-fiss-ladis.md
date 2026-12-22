# Serfaus Fiss Ladis (serfaus-fiss-ladis)

Built 2026-12-21 by tools/pipeline.py. Terrain: reused from the work folder.

**273 runs (101 named, 145.8 km), 47 lifts. 4 things to look at.**

- **LOOK**: lifts on the resort's list: 34 of 35 on the map  
  MISSING: Kleinlift Laustal. A missing chair or gondola usually means a missing area: find it before going live (not in OpenStreetMap: extra_lifts; removed by the resort: explain it in the official json under lifts_explained)
- **LOOK**: 2 ratings changed against the live map  
  Schönjochabfahrt: rating 2 -> 1 with no source and date in the official json "changes"
- **LOOK**: reachable from the base: 296 of 304 run pieces  
  not reachable: ['Brunnenschlucht (Variante)', 'Hinterer Brunnenkopf Nord (Variante)', 'Hinterer Brunnenkopf Nord Extrem (Variante)', 'Kesselrunde (Variante)', 'Pezidsattel Ost (Variante)', 'Riefenkopfgrad (Variante)', 'Riefenkopfrinne (Variante)', 'Sprung (Variante)']
- **LOOK**: change from the previous build: runs 298 -> 273, named 124 -> 101, lifts 48 -> 47, km 176.3 -> 145.8  
  fewer lifts or named runs than before: compare before pushing
- info: 24 named runs are hidden on one plain-text source  
  Brunnenschlucht (Variante), Böderkopfe (Variante), Furglersee (Variante), Hinterer Brunnenkopf Nord (Variante), Hinterer Brunnenkopf Nord Extrem (Variante), Kerbboden (Variante), Kesselrunde (Variante), Laustal Sprung (Variante), Lawenskessel (Variante), Masnerkopgf Westhang (Variante), Mindersbach 
- info: 6 joins made automatically (look at the longest ones on the map)  
  Mittelabfahrt top ski 52 m; Südabfahrt bottom walk 82 m; Moosbach (Variante) ski 159 m; unnamed#73 ski 23 m; Wonneabfahrt ski 4 m; Förderband zum Talstation (bottom) ski 138 m
- info: 31 run pieces hidden (not on the resort's list and not a link)  
  Hinterer Brunnenkopf Nord (Variante) (662184578, 2585 m): hidden by hand: freeride variant in OpenStreetMap; the resort's 2026-27 map draws only its 12 numbered ski routes (all on this map) and its status page does not list it (2026-12-21 hand check); Kesselrunde (Variante) (662184581, 2322 m): hidden by hand: freeride variant in OpenStreetMap; the resort's 2026-27 map draws only its 12 numbered ski routes (all on this map) and its status page does not list it (2026-12-21 hand check); Moosbachta
- info: 2 lifts flagged for review were already on the previous build (checked then)
- info: audit: dead end: 3, flat black: 4, run climbs: 3, run missing: 2, stub: 6
- info: the resort's outline relation/5644297 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  95 on the list, 121 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
