# Mayrhofen Hippach (mayrhofen-hippach)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**294 runs (64 named, 119.3 km), 54 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 293 of 294 run pieces  
  not reachable: ['unnamed#285']
- info: 7 joins made automatically (look at the longest ones on the map)  
  Talabfahrt Lanersbach bottom ski 227 m; Eggalm Waldabfahrt top ski 41 m; Neurautabfahrt bottom ski 38 m; Filzen ski 16 m; Talabfahrt ski 4 m; Übungsland Penken (bottom) ski 112 m; Übungsland Penken (bottom) ski 127 m
- info: audit: run missing: 1, stub: 9
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Finkenberger Almbahn I (rides both ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Übungsland Horberg
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (mayrhofen-hippach: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs mayrhofen-hippach
