# Map squares, continuing (branch claude/squares-6; preview only)

Method: `python3 -I tools/build_tiles.py public/data/<id> --fetch ign|swiss` (or `--dem <tif>` in the map's projection),
then `node tools/preview/maps.mjs <id>`. Squares are git-ignored map files; live push is the owner's decision.

## Done (on the preview)
- courchevel-meribel: 54 squares at 10 m, 1.7 MB; detail vs the map's grid median -0.01 m, 95% within 1.3 m.

## Skipped
- whistler-blackcomb: 91.5% of its area is only 30 m terrain (NRCan 1 m lidar covers 8.5%), too coarse for squares.
- No other US or Canada map is large enough (grid spacing 15 m or more) to need squares.

## Next
zermatt (swiss), then Austrian maps if the BEV terrain can be read.
