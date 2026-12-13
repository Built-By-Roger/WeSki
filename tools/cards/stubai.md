# Stubai (stubai)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**251 runs (93 named, 103.4 km), 48 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 96 of 252 run pieces  
  not reachable: ['1 Abfahrt Elferhütte', '1 Talabfahrt', "14 Wilde Grub'n", '2 Waldrasteck', '3 Schneeboden', '4 Ochsenschuss', '5 Besserbrunnen', '6 Kinderland', 'Big Family Schuss', 'Big Family Slopestyle', 'Bödele Schuss', 'Daunenhang', 'Daunferner', 'Daunfernerschuss', 'Daunhill', 'Eisjoch', 'Eisjochferner', 'Eisjochzunge', 'Eisnase', 'Elferhütte', 'Falwesuna', 'Fernauferner', 'Fernauschuss', 'Gaches Eck', 'Gaiskarferner', 'Gaißkarferner Süd', 'Gamsgarten', 'Gamsgartenschuss', 'Grubenschuss', 'Hölltal', 'Ki
- info: 6 joins made automatically (look at the longest ones on the map)  
  Gaiskarferner bottom ski 50 m; Daunferner top ski 76 m; Skiweg Mutterberg bottom ski 157 m; Galtalm-Abfahrt bottom ski 40 m; Kogelferner ski 19 m; Gaißkarferner Süd ski 56 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1349638030, 128 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: run climbs: 1, run missing: 1, stub: 8
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Elferhütte, Galtbergbahn, Hölltal, Kreuzjochbahn, Lärchenlift, Magic carpet, Ochsenhüttenlift, Panoramabahn, Panoramabahn Elfer, Ron's Tellerlift, Schanzlin, Schlickerboden, Serlesbahn, Vierersesselbahn Sennjoch, Waldrastecklift, Zirmachbahn
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (stubai: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs stubai
