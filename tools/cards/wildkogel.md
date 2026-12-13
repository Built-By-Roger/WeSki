# Wildkogel (wildkogel)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**171 runs (34 named, 70.1 km), 21 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 166 of 171 run pieces  
  not reachable: ['unnamed#168', 'unnamed#169', 'unnamed#170', 'unnamed#49', 'unnamed#50']
- info: 4 joins made automatically (look at the longest ones on the map)  
  Skiweg und Rodelbahn "Neuhaus" bottom walk 90 m; 14b-Talabfahrt Bramberg bottom ski 126 m; Skiweg und Rodelbahn "Neuhaus" ski 98 m; unnamed#31 ski 130 m
- info: audit: steep green: 1
- info: the resort's outline relation/15023775 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [12.2585, 47.241, 12.3638, 47.2978] to [12.2442, 47.2365, 12.3706, 47.3053]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Preimis, Wennsergletscher I, Wennsergletscher II
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs wildkogel
