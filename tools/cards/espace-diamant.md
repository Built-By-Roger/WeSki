# Espace Diamant (espace-diamant)

Built 2026-12-20 by tools/pipeline.py. Terrain: reused from the work folder.

**329 runs (144 named, 190.9 km), 85 lifts. 3 things to look at.**

- **LOOK**: 7 runs have a moved line against the live map; 7 must go back  
  #99097008: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:23235606; #769497105: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Chapelle, run:Nant Rouge; #1546834114: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:262811213, run:Beaufortaine; #328219168: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Gentiane; #1516694256: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; moved 72 m at most, more than 70 m (it may be the nex (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: reachable from the base: 345 of 346 run pieces  
  not reachable: ['unnamed#344']
- **LOOK**: change from the previous build: runs 347 -> 329, named 156 -> 144, km 200.1 -> 190.9  
  fewer lifts or named runs than before: compare before pushing
- info: 6 joins made automatically (look at the longest ones on the map)  
  None top ski 145 m; Piste ancienne rouge Epervier bottom walk 211 m; Ancienne piste rouge Verdette bottom ski 39 m; Bernards ski 20 m; La Criée walk 60 m; Télétraineau (installé en hiver) (top) ski 113 m
- info: 17 run pieces hidden (not on the resort's list and not a link)  
  Les Pres (1134009863, 3457 m): hidden by hand: 3.5 km black run down to Hauteluce Les Prés; the map shows Les Prés only as a bus stop outside the ski area, with no run to it; Piste ancienne rouge Epervier (1457175187, 938 m): hidden by hand: former red run at Flumet ('ancienne' in OpenStreetMap); Ancienne piste noire Aigle (1457172567, 922 m): hidden by hand: former black run at Flumet (OpenStreetMap calls it 'ancienne'), west of the Évettes chair; the map shows only forest there; Ancienne piste
- info: 6 lifts flagged for review were already on the previous build (checked then)
- info: audit: dead end: 1, flat black: 2, lift missing: 4, run climbs: 1, run missing: 4, stub: 8
- info: the resort's outline relation/5993384 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  140 on the list, 212 matched, 2 corrected from OpenStreetMap
- pass: lifts on the resort's list: 77 of 77 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
