# Hochoetz-Kühtai (hochoetz-kuhtai)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**172 runs (34 named, 61.7 km), 26 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Hohe Mut
- **LOOK**: reachable from the base: 76 of 172 run pieces  
  not reachable: ['Alpenrosen', 'DreiSeen', 'Gaiskogel', 'Hoch Alter', 'Hohe Mut', 'Hohe Mut - Alpenrosen', 'KühTeppich-Übungshang', 'Schwarzmoos', "Skiweg Loisl's Schirm", 'Sonnenlift Skiweg', 'Sonnenlift Übungshang', 'StartBahn Skiweg', 'StartBahn-Übungshang Ost', 'StartBahn-Übungshang West', 'Tiroler Abfahrt', 'Wiesberg', 'unnamed#103', 'unnamed#114', 'unnamed#121', 'unnamed#122', 'unnamed#130', 'unnamed#131', 'unnamed#135', 'unnamed#136', 'unnamed#137', 'unnamed#138', 'unnamed#139', 'unnamed#140', 'unnamed#1
- info: 2 joins made automatically (look at the longest ones on the map)  
  Ochsengarten bottom ski 209 m; Sonnenlift (top) ski 114 m
- info: audit: no rating: 1, stub: 4
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Acherkogel Sektion II, Acherkogelbahn, Balbach, Balbach Wiesenlift, Brunnenkopf, Kühtaile, Mohrenkopf, Ochsengartenbahn, Weselelift, Wetterkreuzbahn, WidiLift, Zirbenlift, Ötzilift
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs hochoetz-kuhtai
