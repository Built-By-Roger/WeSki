# Mountain loop (owner's standing request, 2026-12-13)

"Keep adding new mountains until I tell you to stop. Prioritize by which mountains will help get the app the most usage."
An hourly scheduled task ("Keep adding mountains") wakes this session to carry on. If this file is gone (new
container), rebuild the state from main: tools/bulk/batch-*.md and the index.

Each batch: pick by the owner's score (docs/ADDING_MOUNTAINS.md "Choosing which mountains"), build with
tools/bulk/run_batch.py, gate, full tests, PR, merge once checks pass (owners' approval for score-picked batches),
confirm the deploy, then the next batch. Stop and report if a usage limit passes 60% or the queue runs dry.

After the gate and before the tests: `node tools/run_ends.mjs <the batch's ids>`. The test `run-ends` fails on every run it
lists until someone has looked at the place; the gate does not write that list. Look at each one, then correct the run or
add it with a judgement ("Run ends" in docs/ADDING_MOUNTAINS.md). If it cannot be judged, `unclear` is a fair answer.

## Batches
- batch-3 (approved list, 2026-12-13): butternut, greek-peak-mountain, pleasant-mountain, shawnee-mountain,
  bear-creek-mountain-slopes, montage-mountain, west-mountain, buttermilk, boreal-mountain, hidden-valley-missouri,
  lee-canyon, les-portes-du-soleil, hakuba-happo-one, lech-zurs, cortina-d-ampezzo, laax. Status: building.

## Queue (next, by score)
To be ranked after batch 3 starts.

## Rule (owner, 2026-12-13 night)
Hold any mountain that needs the owner's decision and carry on with the good ones. Questions never stop the pipeline:
write them below and keep going. The owner reads this in the morning.

## Questions for the owner
(none yet)

## Builder lanes (started 2026-12-13, 02:15 UTC)

Three builder sessions (cheaper model) build from the ranked queue; this session coordinates (gate decisions on
anything odd, merges, owner questions). Each lane builds about 10 a batch, opens a PR from `claude/lane-<l>-<n>`
and messages the coordinator; it does not merge.

| Lane | Area | Session |
| --- | --- | --- |
| A | US East, Midwest east of Chicago, eastern Canada | session_01PmcBjCNwUvdM4teAWfnp9k |
| B | US West, upper Midwest, western Canada | session_01PmcBjE1EZbQQ1Bi7scKZFs |
| C | International | session_01PmcBjG849Hs5yjko8Ry5rA |

Merge protocol: one PR at a time. Before merging, the PR must have merged the newest main and passed Checks; if not,
ask that lane to merge main again (generated files: take main's, rerun the generators). Look at the batch table and
held list before merging. Stop a lane by send_message "stop"; stop all if the owner says stop or a usage limit
passes 60%.
