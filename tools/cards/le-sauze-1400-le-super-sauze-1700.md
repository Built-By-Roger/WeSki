# Le Sauze 1400 / Le Super-Sauze 1700 (le-sauze-1400-le-super-sauze-1700)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**94 runs (41 named, 45.4 km), 19 lifts. 3 things to look at.**

- **LOOK**: 13 runs on the resort's list are not on the map  
  B, Bas de B, C, Cote 2000, De Beaume, H, Haut de Rente, La Ricco, Les Amoureux, Les Bergères, Retour Rente, Stade de Géant, Ticky (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: lifts on the resort's list: 14 of 20 on the map  
  MISSING: TK Bologne, TK Fours, TK Le Dome, TK Les Bergeres, TK Pré-Guérin, TSF de L'Alp. A missing chair or gondola usually means a missing area: find it before going live (not in OpenStreetMap: extra_lifts; removed by the resort: explain it in the official json under lifts_explained)
- **LOOK**: 1 runs climb more than 12 m  
  Accroland 16 m
- info: 4 joins made automatically (look at the longest ones on the map)  
  None top ski 82 m; None top walk 59 m; Les 3 Canards ski 5 m; Pré Clos ski 6 m
- info: 15 run pieces hidden (not on the resort's list and not a link)  
  (no name) (535282450, 1339 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (535281760, 1177 m): OpenStreetMap: backcountry, no name (not a resort run); Tête Dure Hors Piste (1426293386, 903 m): hidden by hand: off-piste route that OpenStreetMap draws; the resort marks no off-piste routes; Grand Quartier Hors Piste (1426467921, 566 m): hidden by hand: off-piste route that OpenStreetMap draws; the resort marks no off-piste routes; (no name) (1426720187, 413 m): unnamed piece,
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 1, lift missing: 2, run climbs: 2, run uphill: 1
- info: change from the previous build: runs 91 -> 94, named 40 -> 41, km 44.4 -> 45.4
- info: the resort's outline relation/19550313 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  45 on the list, 57 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 109 of 109 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
