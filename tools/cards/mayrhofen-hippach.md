# Mayrhofen Hippach (mayrhofen-hippach)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**286 runs (64 named, 118.9 km), 54 lifts. 2 things to look at.**

- **LOOK**: 7 runs on the resort's list are not on the map  
  50, 63, 65, 67a, 75 Verbindung Skigebiet Eggalm vom Rastkogel, Ahorn Skiweg, Rennstrecke Sun-Jet (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: reachable from the base: 287 of 288 run pieces  
  not reachable: ['unnamed#279']
- info: 7 joins made automatically (look at the longest ones on the map)  
  Talabfahrt Lanersbach bottom ski 227 m; Eggalm Waldabfahrt top ski 41 m; Neurautabfahrt bottom ski 38 m; Filzen ski 16 m; Talabfahrt ski 4 m; Übungsland Penken (bottom) ski 112 m; Übungsland Penken (bottom) ski 127 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (140153031, 51 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (217936398, 44 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 8 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 1, run missing: 1, stub: 9
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  53 on the list, 127 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 60 of 60 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
