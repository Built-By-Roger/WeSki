# Keeping every map current

How every mountain (the length of `public/data/index.json`, 1,343 on 2026-12-20) is kept true to the newest data:
the resort's newest trail map each season, the resort's own run list or feed, OpenStreetMap edits, aerial photos and
terrain. Built 2026-12-20 (#620) at the owner's request. The rules in `CLAUDE.md` still apply: nothing here pushes a
map live, and a pushed map is live at once.

## The idea

Every mountain has a record of where its map came from and when (`tools/freshness/<id>.json`). A scheduled job looks
each day for newer data than the record shows and keeps a ranked queue in one GitHub issue. Sessions take mountains
from the top of the queue and give each a full hand check (`tools/bulk/hand-check-method.md`). The check updates the
record, which takes the mountain off the queue until something changes again. A mountain with no change still comes
back once a season, when new trail maps appear, so every mountain gets a full pass over time.

## The freshness record

One file per mountain, so sessions on different mountains never edit the same file. `python3 tools/freshness.py`:

| Command | What it does |
| --- | --- |
| `show <id>` | the record, brought up to date with the repository |
| `sync [<id> ...]` | writes what the repository says (official json, resort config, score card, checklist row). Dates only move forward, and what a session typed is kept. `pipeline.py` runs it for every mountain it builds |
| `set <id> key=value ...` | records a source by hand: `trail_map.season=2026-27 trail_map.url=<pdf> trail_map.read_on=2026-12-20`, `aerial.date=2026-12-20 aerial.source=naip`, `hand_check.date=2026-12-20 hand_check.note="#620"`, `question+="..."` (and `question-=`) |
| `check` | every built mountain has a valid record. `tests/freshness.test.js` runs it, so a new mountain needs a record (the pipeline writes it) |

What it holds: `trail_map` (season, or year when the map shows one; what it was; url; skimap.org area and map ids;
the day it was read), `feed` (mtnpowder ids and the day read), `ratings` (the official json's source and date), `osm`
(`built`: the day of the OpenStreetMap data in the last build, from the score card), `terrain` (the survey), `aerial`
(date and source of the last aerial check), `hand_check` (date and note of the last full check) and `questions` (what
only the owner can decide).

Seeded 2026-12-20 from `tools/official/*.json`, `tools/resorts/*.json`, the score cards, the checklist rows and the
done table in `tools/bulk/hand-check-priority.md`. skimap.org area ids came from the configs (OpenSkiMap's link,
1,196 mountains), plus 71 found by name with `python3 tools/freshness_detect.py find-skimap` (each checked against the
skimap.org page title). Mountains with no id are flagged in the queue: find them with `tools/skimap.py find`.

## The change detectors

`python3 tools/freshness_detect.py run` (workflow "Map freshness", `.github/workflows/map-freshness.yml`, daily at
04:43 UTC). Each day it looks at one seventh of the mountains (all of them once a week) and at every resort feed.

| Source | What counts as new | How it asks, and its limits |
| --- | --- | --- |
| OpenStreetMap | pistes or lifts in the mountain's box edited since the day of its build (the way's tags, or the points of its line), or fewer of them than at the first look (deleted or untagged) | **Switched off until an owner agrees to the server** (next section). Then one query per mountain, about 200 a day, through `tools/osm_source.py`. A deletion is only seen after the detector's first count of that mountain |
| skimap.org | a winter trail map of a later year than the recorded one, or a map uploaded since the last look (summer, bike and hiking maps are left out by their caption) | the ski area's page, about 200 a day, 3 s apart, User-Agent `weski-build`; its robots.txt allows every path to that agent (read 2026-12-20). Only the list of maps is read: no map is downloaded. skimap.org is credited in `public/legal/credits.html` |
| Resort feed (mtnpowder) | a run the feed rates harder than our list (safety), a rating that changed since the last look, runs on the feed not on our list | the feed used for ratings today (`tools/resort_snapshot.py`, robots.txt first), 27 mountains. Our list harder than the feed is not flagged: a run that changes part way down keeps the harder rating on purpose |
| Skier reports | map mistakes reported in the app since the last full check | `/api/reports/<id>` and `/api/heat/<id>` on the live site, for that day's seventh only |
| The season | the recorded trail map is older than the season once new maps usually appear (1 November in the north, 1 June in Australia, New Zealand and South America), or no map date is recorded; no full hand check yet; no aerial check yet | the record only, no download |

Not watched: the resorts' own web sites (most change without notice, and the Epic resorts refuse automated clients),
Intermaps data (its robots.txt closes it), new aerial photos and new LiDAR (they change every few years; the pipeline
takes the newest terrain survey on every rebuild, and the aerial check is re-run in every full check).

What the detectors saw is kept in the Actions cache (`freshness-state.json`); if it is lost, a week of runs fills it
again. Every run's full queue and state are kept for 30 days in the run's files ("recheck-queue"). On a pull request
that changes the detectors the workflow makes a dry run on five mountains and writes no issue. The workflow reads
only; it has no deploy secret and writes nothing but the issue.

## OpenStreetMap: one source, one switch

Every map tool that reads OpenStreetMap (`tools/dev/osmget.py`, `enrich_osm.py`, `fetch_names.py`, the detector above)
asks through `tools/osm_source.py`, and `tools/test_osm_source.py` fails if a direct address comes back in `tools/`.

- **The switch:** `OWNER_APPROVED_HOST` in `tools/osm_source.py`. It is `None`: nothing is sent and every tool says that an
  owner decides. After an owner's yes, set it to `"overpass.private.coffee"`. Any other name is refused.
- **What stops while it is off:** no mountain can be added, and none can be rebuilt unless its extract is already on disk
  (cloud sessions and GitHub start without any).
  - Map Studio: "Save and rebuild" always downloads afresh, so every Studio rebuild fails at once and its status line
    says why. The edits are kept. "Publish", "Put this back" and "Run the checks" still work, but publish a
    waiting rebuild before pressing Save: as after any failed rebuild, it can no longer be published.
  - The re-check queue: `recheck.py` downloads afresh by default, so its rebuild step fails. With the extract in the work
    folder use `--offline`. `--keep-osm` also avoids the download, but the map then loses its lift and building details,
    because `enrich_osm.py` cannot fetch them. With no extract, `--no-build` still checks the map as it is.
  - `pipeline.py` needs `<work>/<id>.osm` with its `.box` file; when the resort reaches past it, only `--offline` finishes.
    `whole_check.py` and `tools/bulk/apply_official.py` skip or fail each mountain whose extract is not in their folder.
  - The daily workflow's other checks (skimap.org, feeds, skier reports, the season) run as before. New OpenStreetMap
    edits are not noticed. Edits seen earlier stay on the queue, which says that the check is off.
- **The rules in the module:** that one server only; User-Agent `weski-build` with the app's public address; one request
  at a time, 3 s apart; at most 500 a day (UTC), counted across runs in `~/.cache/weski-osm.json` (`WESKI_OSM_STATE` names
  another file); no retries; after a refusal nothing more that day; no other server is tried.
- **The limit and the stop after a refusal are per computer, not for the whole project.** Each cloud session, each owner's
  computer and each GitHub run counts for itself (only the "Map freshness" workflow carries its count to its next run).
  Several sessions at once can together send more than 500, and one can go on after another was refused.
- **Why not the servers used before** (read 2026-12-29): OpenStreetMap's editing server is "not for read-only purposes or
  projects" (operations.osmfoundation.org/policies/api), and the OpenStreetMap wiki says of overpass-api.de that use "in
  commercial apps and websites is against the usage policy in pretty much all cases". Private.coffee's own page allows
  "any project ... including commercial use" and sets no limit; it asks for a User-Agent with a way to reach us, few
  requests at once, notice before large operations, and credit to OpenStreetMap (already in `public/legal/credits.html`).
  The OpenStreetMap wiki adds "Please notify us in advance if you intend to use our service in a large scale project". Its
  terms also say not to use it "where incorrect data could cause serious consequences".
- **Before the first real use:** compare one small extract with an earlier one of the same mountain.

## Reading the queue

The issue **"Map re-check queue"** (label `map-recheck`) shows the top 100. Each row: the mountain, why it is there,
how much skiers use it, its last full check, and the pull request already checking it (any open pull request that
changes its score card or freshness record). The order:

1. **Safety:** the resort feed rates a run harder than our list, a feed rating changed, or skiers reported map mistakes.
2. **New data:** OpenStreetMap edits, a newer trail map, runs on the feed that are not on our list.
3. **The season or never checked.**

Inside each group, mountains skiers use more come first (ski days that helped the map plus ten times the reports),
then fame and size as in `tools/bulk/hand-check-priority.md`. While nobody uses the app the use column is empty and fame
decides. Run it yourself without writing the issue: `python3 tools/freshness_detect.py run --only vail,stowe --md q.md`
(OpenStreetMap is left out by itself while its source is switched off).

## Working the queue (the cycle)

- **Who:** up to three sessions at a time, each on its own `claude/recheck-<n>` branch, under issue #620 until the
  owner opens a standing one. Not on a mountain whose row a hand-check session is working on, and never on a mountain
  with an open `studio/<id>` pull request.
- **Taking a mountain:** the highest row with nothing in "Being checked". Open the pull request as a draft after the
  first mountain, so the queue shows the others that it is taken.
- **Rules:** the "Standing rules" section of `tools/bulk/hand-check-method.md` holds the owner's rules for every
  hand-check session. Read it at the start of every mountain, not from a copy: a rule added there (or sent by the
  controller) applies at once, to the mountain you are on and every one after it, without stopping to ask.
- **While OpenStreetMap is switched off** the rebuild step only works from an extract on disk (`--offline`, see above).
- **Checking it:** `python3 tools/recheck.py <id>` runs every automatic step in order and prints a summary; then the
  judgement steps of `tools/bulk/hand-check-method.md`. Always look for the resort's newest trail map first.
- **Finishing it:** record every source and date (`python3 tools/freshness.py set <id> ...`, including
  `hand_check.date`), write the checklist row, commit. The record's newer dates take the mountain off the queue at the
  next run. A pushed map goes live at once: only the controller session pushes, once tests pass (owner's approval,
  2026-12-19).
- **The prompt for a re-check session** (paste as is):
  "Work the map re-check queue (issue labelled map-recheck), as `docs/MAP_FRESHNESS.md` says. Read `CLAUDE.md`, then
  the 'Standing rules' section of `tools/bulk/hand-check-method.md`, and read that section again before each mountain:
  new rules apply at once, without asking. Take the highest mountain with no pull request beside it, run
  `python3 tools/recheck.py <id>`, do the judgement steps of the checklist, record every source and date with
  `python3 tools/freshness.py set`, commit to your `claude/recheck-<n>` branch, and carry on with the next. Do not push
  maps live: the controller session does that."
- **Back on the queue:** any new OpenStreetMap edit after the build, a newer trail map, a feed change, a skier report
  after the check, or the next season.
- **Each autumn:** go through `docs/CLOSED_THIS_WINTER.md` first: what was hidden for one winter only comes back.
- **Pace:** a full pass of 1,343 mountains at 10 mountains per session per day takes about 45 days with three
  sessions (arithmetic, not measured). Big resorts take longer and small ones less; the queue puts the big ones first.

## Measured on the first runs (2026-12-20)

- **OpenStreetMap** (the pull request's dry run on GitHub, five mountains): Vail has 7 pistes and lifts edited since its
  build of 2026-12-15, Palisades Tahoe 6, and Zermatt, Sugarbush and Jay Peak none. A rebuild of Jay Peak still drew one
  new unnamed piece, but that way was last edited in 2013, so the change came from the build code. The detector only
  sees OpenStreetMap edits.
- **skimap.org** (a local run on the 200 best-known mountains): 18 have a winter map of a later year than the one
  recorded (Park City's 2026 map with the Canyons Village Skyway, Killington's new Snowdon quad, Telluride's
  Stegosaurus, Whiteface's Pipe Dream, ...). Captions decide what is not a trail map: the first run picked parking,
  enduro, touring, "master plan" and map-art uploads, and those words are now left out. A map with no caption is
  still taken as the winter map, so every "newer trail map" row needs a look at the map itself.
- **Feeds:** 20 of the 200 have an mtnpowder id (27 of all mountains); 12 return a trail list and 8 weather only. None rates a run harder
  than our list. Palisades Tahoe has two runs named Rock Garden, one blue and one double black: a name is flagged
  only when every run of that name is harder.
- **Skier totals:** all zero (no skier map reports yet), so fame and size decide the order inside each group.
- 1,320 mountains are on the queue only for the season or for never having a full check, as expected before the
  first full pass.
