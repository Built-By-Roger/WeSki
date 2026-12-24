# Steep runs shown as a guess at green or blue (2026-12-24)

`complete.tsv`: 196 runs on maps whose ratings file is complete. `rest.tsv`: 74 runs on maps with no ratings file or a
partial one. Steepest first, measured on the live maps of 2026-12-24. The slope only says where to look.

Make it again: a work folder `WORK` with `ids.txt` (one map id per line), then
`node get.mjs resort.json $WORK/res json $WORK/ids.txt` (folder must exist), `WORK=… python3 list.py need`,
`node get.mjs terrain.bin $WORK/ter bin $WORK/need.txt`, `WORK=… python3 list.py rows` (writes `rows.json`).

"Complete" means: `tools/official/<id>.json` exists and has no `partial` mark. It does not mean that every run was read.
