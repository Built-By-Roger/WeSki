# Map squares, continuing (branch claude/squares-6; preview only)

Method: `python3 -I tools/build_tiles.py public/data/<id> --fetch ign|swiss` (or `--dem <tif>` in the map's projection),
then `node tools/preview/maps.mjs <id>`. Squares are git-ignored map files; live push is the owner's decision.

## Done (on the preview)
- courchevel-meribel: 54 squares at 10 m, 1.7 MB; detail vs the map's grid median -0.01 m, 95% within 1.3 m.

## Skipped
- whistler-blackcomb: 91.5% of its area is only 30 m terrain (NRCan 1 m lidar covers 8.5%), too coarse for squares.
- No other US or Canada map is large enough (grid spacing 15 m or more) to need squares.

- zermatt: swisstopo covers only 66% of the map (the Italian side has none); build_tiles refuses (34% holes).
- st-anton-st-christoph-stuben (tried with BEV 1 m): detail ground differs from the map's own 30 m Copernicus ground by
  up to 16.5 m (95%), so towers, trees and buildings placed on the coarse ground would float. Squares removed again.
- All 20 other large maps without squares (alta-badia, bad-kleinkirchheim, civetta, courmayeur, baqueira-beret,
  grandvalira, hochzillertal, juwel, kaprun, kitzski, kronplatz, lagazuoi, mayrhofen, ponte-di-legno, serfaus-fiss-ladis,
  ischgl-samnaun, dachstein-west, snow-space-salzburg, solden, val-gardena, zillertal-arena) are built from Copernicus
  30 m terrain (a surface model): same mismatch. They need rebuilding on national lidar (BEV Austria works, 1 m, tiles
  in the config like skiwelt's) first; then `build_tiles.py --dem` fits (the tool's check passes at about 1 m).

## Next
Nothing left that squares fit as the maps are now. Finished until some of the maps above are rebuilt on lidar.
