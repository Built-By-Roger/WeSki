# Hand check: the method, one mountain at a time

Written 2026-12-15 (issue #487) after Vail, Breckenridge, Park City and Keystone. A session with no other context can
follow it. The order of mountains is the re-check queue (`docs/MAP_FRESHNESS.md`; before it,
`tools/bulk/hand-check-priority.md`). Read `CLAUDE.md` first; its rules apply.
Leave Whistler Blackcomb, Banff Sunshine and Wolf Creek alone, and never touch `claude/ratings-r1`.

## Standing rules (they apply the moment they are added)

The owner's rules for every hand-check session. When the controller sends a new rule, it applies at once to the
mountain you are on and every mountain after it: do not stop to ask whether to use it, and do not wait for a reply.
Finish or redo the affected step and carry on. Pausing is only for usage (the controller says so) or a real block.

- **Solve it yourself.** Do not leave "For the owner" items. Settle each one with several sources: the resort's
  newest trail map (this season's, if out), the resort's site or feed, skimap.org, today's OpenStreetMap, aerial
  photos (step 9) and terrain. Leave an item only when the sources truly cannot decide it, and say why.
- **Newest data always:** look for this season's trail map before checking ratings and runs; use today's
  OpenStreetMap; note the map's date in the row.
- **Missing listed runs:** a run the resort lists but OpenStreetMap lacks is drawn as an approximate line from the
  trail map, aerial photos and terrain (the "Rob Roy" method in `tools/resorts/sugarbush.json`), rated as the resort
  rates it, and marked approximate.
- **Not on the resort's map:** hide it (`hide` with source and date), unless the resort's site or feed shows it.
- **Ratings:** the resort's rating wins; never make one easier on an unclear reading.
- **The aerial check (step 9) is required**, not optional; run it in the background while you do the other steps.
- **Owner questions first:** when the controller passes on owner items or new rules, do those before the next list.
- **Live pushes are done by the controller:** list the map under "Ready to go live" in the PR with the commit whose
  tests passed. Do not push to R2 yourself.
- **Report** to the controller when a list is done: which maps are ready, what changed for skiers, anything left
  and why. Then start the next list you were given without waiting.

## Setup, once per session

```
pip install rasterio pyproj scipy shapely   # the map tools need them; they are not on the machine
npm ci                                      # tools/mountain_cards.mjs needs the local playwright
export PW_CHROMIUM=/opt/pw-browsers/chromium
```

- Pull only the mountain you are on: `node tools/maps_r2.mjs pull <id>`. Never `pull --all`: many sessions share
  one Cloudflare limit.
- Before rebuilding, check there is no open Map Studio pull request for it: `git ls-remote origin 'refs/heads/studio/*'`.
- Keep a copy of what skiers have now, to compare against:
  `curl -s -A weski-build -o <scratch>/live/<id>/resort.json https://skiwithme.builtbyroger.app/data/<id>/resort.json`
  (it has no routing graph; that file is pass-gated).

## The checklist, in a fixed order (2026-12-20, #620)

Every check, every time, in this order, under the "Standing rules" section of this file (the owner's rules for every
hand-check session; a new rule there applies at once, without asking). `python3 tools/recheck.py <id>` runs the automatic ones (A) and prints a
PASS / FAIL / LOOK / SKIP line for each, then a summary; add `--aerial` for the aerial check (slow), `--no-build` to
check the map on disk without rebuilding. It never uploads. The judgement steps (J) are the session's.

| # | Step | | Tool (details in "Per mountain" below) |
| --- | --- | --- | --- |
| 1 | Newest trail map first: skimap.org, then the resort's own site | A + J | `recheck.py` step 1 shows skimap.org's newest winter map; look on the resort's site too, it is often newer |
| 2 | No open Map Studio edit | A | `git ls-remote origin refs/heads/studio/<id>` |
| 3 | Map on disk, copy of the live map | A | `maps_r2.mjs pull <id>`, the live `resort.json` |
| 4 | Rebuild with today's OpenStreetMap, read the score card | A + J | `pipeline.py <id> --no-index --fresh-osm` |
| 5 | Compare with the live map; explain every change | A + J | runs, lifts, places new, gone or 15 m longer or shorter |
| 6 | Ratings against the resort's own list (and the newest map's) | A + J | `official_ratings.py check`; the card's "rated by guess" |
| 7 | Does it exist? | A + J | `verify_exists.py <id> <osm> --list` |
| 8 | Lifts on the resort's list, and their kinds | A + J | official json `lifts`, `lifts_explained` |
| 9 | Whole resort | A | `whole_check.py <id>` |
| 10 | Joins and directions | A + J | `check_connections.py` against `tests/fixtures/connections/<id>.json`; look at long joins |
| 11 | Runs that climb | A + J | `check_downhill.mjs`, `fit_terrain.mjs` |
| 12 | Safety checks for hand fixes | A | `line_checks.py all <id> --before <live>` |
| 13 | Aerial photos | A + J | `align_trails.py` (`recheck.py --aerial`) |
| 14 | Places | J | the list printed by `recheck.py` |
| 15 | Listed runs missing from OpenStreetMap drawn | J | see below |
| 16 | Questions settled with the evidence | J | see below |
| 17 | Rebuild after any config change; steps 4 to 12 again | A | `recheck.py <id>` again |
| 18 | Tests with only this map on disk | A | `npm test` (step 12 of "Per mountain") |
| 19 | Checklist row, done table, freshness record | J | `python3 tools/freshness.py set <id> trail_map.season=... trail_map.read_on=... aerial.date=... hand_check.date=...` |
| 20 | Commit and save to the side branch; to the pull request about every 10 mountains; the controller session pushes it live once tests pass | J | steps 14 and 15 of "Per mountain" |

**Several sources.** Never rate or hide on one picture alone. The resort's newest trail map (PDF or image), its run
list or feed, its interactive map where robots.txt allows it, skimap.org's maps of other years, OpenStreetMap, aerial
photos and the terrain each catch different mistakes. Write each one used, with its date, in the freshness record
and the official json's `source`, with its full address. Fetch each one with
`node tools/dev/fetch_allowed.mjs <https address> <file>`, which refuses an address that robots.txt closes.

**Listed runs missing from OpenStreetMap** (step 15): a run on the resort's list or trail map that OpenStreetMap does
not have is drawn by hand, as Sugarbush's Rob Roy (`extra_trails` in the resort config, with `extra_note` saying the
source): place it from the trail map (which lifts and runs it starts and ends at, and its neighbours' order), find its
cut on the aerial photos where there is one, and follow the fall line on the terrain. It is marked approximate in the
note, and step 11 must not show it climbing. A tree run with no visible cut goes between its neighbours (the
`run_order` rule in `docs/LINE_ACCURACY.md`), never onto a photo strip.

**Questions** (step 16): settle each one with the evidence (two sources agreeing, the photo and the terrain, the
resort's own list). Only what the evidence cannot decide goes to the owner: `python3 tools/freshness.py set <id>
question+="..."`, and in the row. Never make a rating easier, and never hide a named run, on an unclear reading.

## Per mountain

1. **Rebuild with today's OpenStreetMap:** `python3 tools/pipeline.py <id> --no-index` (no `--r2`). Read the diff of
   `tools/cards/<id>.md` and the log in `/tmp/weski-pipe/<id>.log`. If a step fails, it is usually OpenStreetMap
   changing under us. For example, Breckenridge's Freeway park was retagged `snow_park`, so a `zones.park` name
   vanished; it was fixed with `as_runs` plus a `confirm` entry in the official json.
2. **Compare with the live map:** total length per run name, hidden pieces, places (pois) and lifts, new against live
   (a 20-line python script). Explain every run that appears, disappears or changes by more than about 15 m:
   - A new line that is not on the resort's map, such as Vail's "BC", goes under `hide` {name: reason with the
     source and date} in `tools/official/<id>.json`. Never show what the resort does not show.
   - A run OpenStreetMap renamed (for example, the skiers' name moved to `piste:name` and the way now carries a road
     name) gets `way_names` {way id: name} plus a dated note in `way_names_notes`.
   - Never make a rating easier on an unclear reading.
   - One or two diamonds: enlarge until the symbol fills a thumb's width (900 dpi or more). Some maps print the two
     diamonds one over the other, and they look like one at 500 dpi (Mount Washington's Outback, 2026-12-22: four runs
     went live one level too easy). Double to single always needs a second, blind reading.
3. **Section 3 and 3b:** the card must say "ratings checked against the resort's own list", "0 shown runs rated by
   guess" (or only unlisted connecting pieces), and its hidden pieces must make sense.
4. **Lifts:** compare the official json's `lifts` with `resort.json` lifts (names normalised; "Express" against
   "Hi-Speed Six-Pack" is the same lift). Every listed lift must be on the map, or explained under
   `lifts_explained`. Check the kinds: chair, gondola, surface (T-bar, platter) or carpet. Unlisted small lifts
   (carpets, kids' chairs) may stay.
5. **Whole resort:** `python3 tools/whole_check.py <id>` must print `<id>: ok`.
6. **Joins and directions:** `python3 tools/check_connections.py <id>`. "unreach", "deadend", "liftend", "core",
   "uphill" and "doubled" must be 0 or allow-listed with a reason in `tests/fixtures/connections/<id>.json`. Look at
   the long joins: a walk with many points is a real OpenStreetMap path (fine); a straight made-up join over 300 m
   needs a look. Directions to every lift top are tested by `tests/resort-maps.js` (`npx vitest run tests/resorts`), which routes between every pair
   of lift ends with the app's own router.
7. **Places:** list `resort.json` pois other than lift ends. Fix spellings with `poi_names` {OSM name: resort
   spelling} (Breckenridge: Vista Haus, Ski Hill Grill), and drop non-places (information boards, numbered buildings)
   with `skip_pois`. Only fix names you are sure of. Since 2026-12-15, `build_data.py` leaves out buildings named
   after a lift.
   Compare every first aid, ski patrol and medical place with the resort's own map: a wrong or moved one with an
   ordinary name ("First Aid") cannot be found any other way (since 2026-12-26).
8. **Runs that climb:** `node tools/check_downhill.mjs <id>`. For each one over 12 m:
   `node tools/fit_terrain.mjs <id> <osm ids> --pic <dir>`, then look at the picture. Write it (`--write`) only when
   the fitted line stays on the same run and moves 70 m or less. `way_pts` cannot move a run drawn from an area
   outline: the build prints "way_pts: ... left as it is". Remove that entry and note the climb instead. Park City's
   ridge runs stay as mapped (see `docs/LINE_ACCURACY.md`).
9. **Aerial photos** (USA `naip`, Switzerland `swiss`, France `ign`, Austria `at`, Japan `gsi`):
   - `python3 tools/align_trails.py <id> <src> --only all --shift`. `--shift` needs `--only all`, or it says "no
     photos". Set `shift_m` only when the best shift is over 6 m and clearly better (Vail: 0.42 to 0.45 at 9 m,
     not set).
   - `python3 tools/align_trails.py <id> <src> --only all --json <f> --debug <dir>`.
   - The USGS photo server often answers 504. Failed cells are retried on the next run (empty files in
     `/tmp/align-cache`). A big mountain takes 30 to 60 minutes, so run it in the background and work on the next steps.
   - Look at the debug pictures of runs off by more than 15 m with strong evidence. On open bowls and wide slopes,
     the found strip is usually the neighbouring run: leave it. Move a line (`--write --osm`) only under the safety
     rules in `docs/LINE_ACCURACY.md`. Say in the row how many runs had no photo.
   - "Done" means that every run with forest beside it was looked at by eye. For runs the program found on their strip,
     squares of about 1.5 km with the lines on them are enough; enlarge what looks off or has no strip.
   - Austria: where the photo shows only crowns, look at the laser ground and surface. When a line may be moved on
     them: the five conditions in `docs/LINE_ACCURACY.md` ("Laser pictures show what crowns hide").
10. **Rebuild** after any config change (`pipeline.py <id> --no-index`), and run steps 2, 6 and 8 again.
    Then compare with the copy skiers have now, also after a correction of a live copy and before sending any copy on:
    `node tools/check_lost_runs.mjs <folder of the live map> <folder of the new map>` (each with `resort.json`,
    `graph.json` when the graph is not inside, and `terrain.bin`). It lists every run whose top could be reached from the
    lifts before and cannot now, and every run whose foot led to a lift and does not now, by level and uphill setting. The trips between lifts can all work and a run still be cut
    off (Sasquatch Mountain, 2026-12-23). A lost run needs its real way, or a word to the controller why it is right.
    When a ride time, a join, a level or a line changed, compare the trips too:
    `node tools/compare_trips.mjs <folder of the live map> <folder of the new map>`, and once more with
    `--app <folder of the last release>` (`git worktree add <folder> v1.3.0`). It asks from every lift top and every lift
    bottom: a count from the tops alone missed most trips that a faster chair leads over harder runs (#841). A trip with
    more ground above the skier's level and none of a harder kind going away is not accepted: leave the chair that causes
    it as it is live, with a row in `rebuild-queue.md`. An old way that only exists because of an
    impossible time (a lift faster than `FASTEST` in `tools/lift_tags.py`) does not count as "before". Trips over 5 minutes longer need a reason (less hard ground, less climbing).
11. **Mountain card:** the pipeline makes it. If the card says "no mountain card", run
    `node tools/mountain_cards.mjs <id>`. If the map did not change, revert the card diff, but keep a new card when
    the old one showed other counts than the map (Park City).
12. **Tests with only your maps on disk:** move the other map folders out of `public/data` (keep `jay-peak`), then
    `npm test`. `tests/resorts*.test.js` and `tests/connections*.test.js` must pass for your mountain.
13. **Row:** add "Full check <date> (#487), sections 3, 3b and 4: ..." to the mountain's row in "Where each mountain
    stands" in `docs/MOUNTAIN_CHECKLIST.md`: what passed, what was fixed, what is left and why. Add it to the done
    table in `tools/bulk/hand-check-priority.md`. Then the freshness record: every source and its date
    (`python3 tools/freshness.py set <id> ...`, see `docs/MAP_FRESHNESS.md`). That is what takes the mountain off the
    re-check queue.
14. **Commit and save after every mountain; push to the pull request about every 10.** Plain subject, what changed for
    skiers, no model names.
    - After every mountain, commit and save it to a side branch, so nothing is lost if the session ends:
      `git push origin HEAD:refs/heads/<your branch>-wip`. Never open a pull request from the side branch: without
      one, no checks start.
    - Push to your own branch (the one with the pull request) after about 10 mountains, at the end of a list, before
      you stop, or when the controller wants a map live sooner. Then let its Checks finish (about 6 minutes) before
      the next push there: a new push cancels the run before it, so no map gets the green Checks it needs to go
      live. A fix for a failed check goes there straight away.
    - A session that takes over looks at both branches and carries on from the newer one. Delete the side branch once
      the pull request is merged.
15. **Live:** the owner approved pushing checked maps live once tests pass. The controller session does the push
    (`node tools/maps_r2.mjs push <id>`, only if the map changed) once the PR's Checks are green: list the map under
    "Ready to go live" in the PR. A pushed map is live at once.

## When a mountain counts as "full check"

All of these must hold:
- Ratings checked (the official json exists, nothing rated by guess that the resort rates), and the existence check
  is read.
- Every listed lift is on the map or explained, with the right kind.
- `whole_check.py` is clean, and connections have nothing new or unexplained.
- Every lift top is reached in the tests.
- The places are read.
- No run climbs over 12 m without a written reason.
- The aerial check has been run and its flagged runs looked at (or the row says how many had no photo).
- Tests pass, and the row is written.
