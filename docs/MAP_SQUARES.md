# Map in squares (very large maps)

Owner's idea, 2026-12-13: on a very large ski area the skier is always in the middle of a 3 x 3 block of detailed
squares. Crossing into the next square loads the row of three beyond it and lets go of the row left behind.

## What is drawn

- **The whole map, as now.** The coarse ground (25 m or more on the biggest maps), every run, lift, label, friend and
  meeting point. Directions use the whole run and lift network, as before.
- **Detailed ground around the skier.** Squares of 2 km at 10 m spacing, 3 x 3 of them around the skier's square
  (fewer at the map's edge). The coarse ground under them is not drawn (pieces wholly under them are hidden, pieces
  partly under them are cut along the edge in the shader), and runs, the route, a replayed day and breadcrumbs are laid
  again on the detailed ground (about 25 ms).
- The middle moves only once the skier is 150 m past the edge of the middle square (`SQ_HYST`), so standing on a border
  does not flick back and forth. The new squares load in the background; the old ones stay until all the new ones are
  ready, then everything swaps at once.
- Scrolling the map does not load squares (battery). For trying it out, `?squares=cam` makes them follow the camera
  and `?squares=off` draws the map the old way.
- Tracking, breadcrumbs and saved days are GPS points, not squares: nothing changes there.
- "Download for offline" saves every square of the map.

## Files

- `tools/build_tiles.py <public/data/<id>> --fetch ign|swiss` (or `--dem <tif>`): writes `squares.json`
  ({sq, cell, tiles: {"i_j": [x0, y0, nx, ny]}}) and `sq/<i>_<j>.z16` (the `src/heights.js` format, decimetres above
  the map's zmin). It finds the map's projection and corner as `dem_from_built.py` does and checks the result against the
  map's own grid. Courchevel - Méribel: 54 squares, 1.7 MB in all (32 kB each); the detail matches the map's grid to
  0.0 m median, 1.2 m at the 95th percentile.
- `src/squares.js`: choosing the middle, the 3 x 3 keys, loading, heights. `src/map.js` `useSquares`,
  `squaresChanged`, and `surfaceZ` reading the squares where they are drawn.
- Served by `worker/maps.js` and the preview worker at `/data/<id>/sq/<i>_<j>.z16` (stored as they are, no .bin).
- `tools/preview/maps.mjs` uploads them to the preview. `tools/maps_r2.mjs` does not yet push them live.

## Measured (headless browser, software graphics)

Courchevel - Méribel, a close 3D view: 762,000 triangles drawn with squares, 709,000 without (+7%): far squares are
drawn coarser and the coarse ground under them is not drawn. First 9 squares loaded in about half a second.
Not yet measured on a phone.

## Not done yet

- Trees, lift towers and buildings stay placed on the coarse ground (differences are about a metre, 95% within 1.2 m).
- Shading has a faint line where two squares meet (each square's slopes are worked out on its own).
- Portes du Soleil: its terrain needs IGN and swisstopo merged (lane B is building it).
