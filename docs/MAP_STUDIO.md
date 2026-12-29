# Map Studio

The owners' own editor for the mountains (issue #179, built 2026-11-29). Open **https://skiwithme.builtbyroger.app/studio/**
on a computer, signed in with an owner account (the `COMP_EMAILS` secret). Anyone else gets "Not found" from every Studio
address, and the page shows only a sign-in note.

Both owners agreed (2026-11-29) that **edits made and published in the Studio do not need the usual second review**:
pressing Publish is the approval. Everything else still follows `docs/DEVELOPMENT_PROCESS.md`.

## What it does

1. **Look.** Pick a mountain. The map shows every run in its rating colour and every lift, over a background chosen
   with the layer button (top right):
   - Aerial photos, loaded straight from the public services in your browser: USDA NAIP and USGS imagery (USA),
     swisstopo (Switzerland), IGN (France), basemap.at (Austria), GSI (Japan), plus OpenStreetMap everywhere.
   - Terrain shading: USGS 3DEP 1 m lidar (USA, trees removed, so graded runs show as smooth strips), swisstopo, IGN.
   - The map's own terrain shading and tree cover, drawn from the mountain's files through its own projection: exactly
     the ground and trees the 3D map uses.
   - OpenSnowMap: OpenStreetMap's own drawing of the runs.
   Dashed lines are glades, dotted lines have no rating anywhere, grey lines are hidden from the app, an orange halo marks
   a hand-drawn line, a purple halo a rating set in the Studio. "Live map" shows what phones get; "Preview" shows the
   last rebuild waiting to be published.
2. **Edit.** Click a run or lift (the Selected tab):
   - **Rating**: green / blue / blue-black / black / double black (US and Canada), or the colour classes elsewhere.
     Kept by run name in the config (`studio_ratings`) and applied last by `tools/build_zones.py`, so it wins over
     OpenStreetMap and the resort's list.
   - **Rename**: an OpenStreetMap line by its way id (`way_names`), a hand-drawn one directly. The run's Studio rating
     and its joins follow the new name (for an OpenStreetMap piece only when no other piece keeps the old name; the
     rating is then copied). A name another run or lift already has is refused, except that pieces of one
     OpenStreetMap run may share its name; deleting a hand-drawn line also removes the joins that name it.
   - **Hide / Show** an OpenStreetMap line (`studio_hide_ways` / `studio_show_ways`, applied last by
     `tools/verify_exists.py`). A hand-drawn line is deleted instead.
   - **Redraw the line**: drag the points, click the line to add one, right-click a point to remove it. A redrawn
     OpenStreetMap line becomes a hand-drawn one (`extra_trails` / `extra_lifts`) and the original way is left out
     (`drop_ways`, now also for lifts). Deleting that hand-drawn copy brings the OpenStreetMap line back. Lines the build
     split into several pieces, trains and funiculars are refused (ask Claude).
   - **Join**: bottom of a run to another run or a lift's bottom station, a lift's top to a run, or a run's top from
     another run; tick "a join is a walk" for hike-to terrain (`links`).
   - **Draw a run** (click from top to bottom, Finish, name, glade or not, rating) and **Draw a lift** (bottom, then top,
     name, kind) with the buttons on the map. Lines are turned top-to-bottom (runs) or bottom-to-top (lifts) by the
     terrain if drawn the other way.
   Runs and lifts drawn in this session can be picked, rated, renamed, redrawn and deleted before Save.
   Every change goes in the **Edits** tab (remove any one, or undo the last). Unsaved edits are kept on the server as a
   draft as you go, so closing the tab loses nothing and the other owner sees them.
3. **Save and rebuild.** *Switched off until an owner approves the source for OpenStreetMap data (#661; "OpenStreetMap: one
   source, one switch" in `docs/MAP_FRESHNESS.md`): a rebuild always downloads it, so until then Save ends with a status
   line that says so. The edits are kept. Publish a rebuild that is waiting before pressing Save: a failed one takes its place.* Starts the "Map Studio" GitHub workflow (`.github/workflows/studio.yml`,
   `tools/studio_run.mjs`): it applies the edits to `tools/resorts/<id>.json` (`src/studio/apply.js`), rebuilds the
   mountain with `tools/pipeline.py` from the newest app code (`main`) and the newest OpenStreetMap data, exactly as any
   other rebuild would, runs the checks, puts the result on the **preview** (R2
   `preview/data/<id>/`) and records the config change on the branch `studio/<id>` with a pull request. It takes about 5
   to 15 minutes; the status line follows each step. Edits that could not be applied are listed. If the rebuild fails,
   the page offers to load the edits back.
4. **Check.** Switch to Preview and look. The Problems tab lists what skiers reported (`/api/reports/<id>/problems`) and
   the checks of the last rebuild: runs no lift reaches, dead ends, loose ends, overshoots (`check_connections.py`,
   with the mountain's known and accepted ones left out) and runs that climb (`check_downhill.mjs`). Click one to go
   there. "Run the checks" checks the live map without rebuilding.
5. **Publish.** The question names the mountain, who saved the rebuild, its edits and note, and any edits in the
   tab that are not part of it. Copies the preview map over the live one in R2 (the live map is backed up first to
   `studio/backup/<id>/<time>/`), names the compact height grids after the new `.bin` as the app expects, and merges the
   pull request. Phones get the new map the next time they open the mountain (the service worker re-checks map files):
   no release is needed. What the app itself carries (the counts in the mountain list, the mountain's picture) follows with
   the next release.
   **History** lists the backups; "Put this back" restores one (and backs up what it replaces). After a put-back the
   config on GitHub still holds the later edits: redo or reverse them in the Studio, or ask Claude.
6. **Trail maps.** Upload the resort's own trail map (jpg, png, webp or pdf, up to 15 MB) to keep it next to the map
   while tracing. It is stored in R2 `studio/trailmaps/<id>/` and served only to owners (it is the resort's copyright).

**Always the newest app.** The workflow and every tool it runs come from `main`, which can be newer than the live app: if a
change to how maps are stored is merged but not released, publish that release before publishing a map. Earlier unpublished Studio edits of a
mountain are carried over by merging `main` into their `studio/<id>` branch (if they no longer fit, the run stops and
says so). The page itself never uses the app's offline copies of map files (`public/sw.js` leaves the Studio alone), so
"Live map" is always what is live now. A rebuild downloads OpenStreetMap afresh, so other recent OpenStreetMap changes
to that mountain come in with your edits: look over the preview before publishing.

## Owner setup (once)

1. Make a fine-grained GitHub token: GitHub → Settings → Developer settings → Fine-grained tokens → Generate.
   **Resource owner: the Built-By-Roger organization** (not your personal account; the organization may ask an owner to
   approve the token). The repository moved there from `cjmcg10-lab` on 2026-11-30: a token made before the move no
   longer reaches the repository, so make a new one. Repository access: only `Built-By-Roger/WeSki`. Permissions:
   **Actions**, **Contents** and **Pull requests**: read and write. Pick the longest expiry you are comfortable with
   and note the date.
2. Save it twice, never in a chat:
   - Cloudflare: Workers & Pages → `skiwithme` → Settings → Variables and secrets → add a **secret** named
     `STUDIO_GITHUB_TOKEN`.
   - GitHub: the repository → Settings → Environments → `production` → Add environment secret `STUDIO_GITHUB_TOKEN`.
3. GitHub: the repository → Settings → Actions → General → Workflow permissions: tick **"Allow GitHub Actions to create
   and approve pull requests"** (only needed if the record pull request is not opened).
4. `main` requires passing checks and the latest `main` in the branch (since 2026-12-13). GitHub may refuse Publish's
   merge of the record pull request when `main` has moved on, unless the token's owner may bypass the rule. If so, update
   and merge the record pull request by hand (the map is already live; the pull request only records the config). The
   Studio says when it could not merge.

Without the token, Save answers "STUDIO_GITHUB_TOKEN is not set in Cloudflare" and nothing else changes.

## For sessions working on maps

- **Merge (or close) any open `studio/<id>` pull request before rebuilding that mountain** some other way, or the next
  Studio save will conflict with your rebuild. `git ls-remote origin 'refs/heads/studio/*'` lists them.
- The Studio's config keys are ordinary config keys: `studio_ratings`, `studio_hide_ways`, `studio_show_ways`, plus the
  usual `extra_trails`, `extra_lifts`, `drop_ways`, `way_names`, `keep_traced` and `links`. Hand-drawn lines from the
  Studio say so in their `why`.
- Jay Peak (kept in git, not R2) cannot be published from the Studio: its record pull request carries the rebuilt files
  only if a session adds them, and the new map then goes live with the next release.
- A Studio rebuild re-uploads all of the mountain's files to the preview, including any preview-only files (such as the
  land cover files waiting for approval on 2026-11-25); Publish puts those live for that mountain.
- The page: `studio/index.html`, `src/studio/main.js`, `src/studio/layers.js`, `src/studio/studio.css`. The server:
  `worker/studio.js` (routes, publish, undo). Tests: `tests/studio.test.js`. The Studio's files are built under
  `dist/studio/` and are never precached on phones.

## Not yet tried

- The aerial photo and terrain services could not be reached from the build container, so they were checked only by
  their published addresses: if one shows grey tiles, tell Claude which.
- A real Save → rebuild → Publish round trip needs the token above; it has only been tested with a pretend bucket and a
  pretend GitHub.
