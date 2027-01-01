# SkiWithMe (repository name: WeSki)

An installable web app for ski resorts: 3D mountain from LiDAR, friend groups with live GPS, directions, voice, stats.
Vanilla JS + three.js + Vite, tests in vitest, hosted on Cloudflare; the iPhone and Android apps are built from the same
code (`ios-beta/`). `README.md` gives the short overview and `docs/MAPS.md` how the maps and directions work: read both first.

**This file holds only rules that apply now.** History is in `docs/PROJECT_LOG.md` (not instructions), detail in the
document for each job (table at the end). Keep it that way: change a rule here when it changes, put how-to in the
document for that subject, and dated notes in the log. Where a note and the code disagree, the code decides.

## Safety rules

- **Never ask for secrets in chat**, and never print one. Use the credential request form, or tell the owner where to
  add it. This repository is public: no secrets, private details or unfixed weaknesses in code, commits or documents.
- **Never upload maps to live R2 without the owner's approval.** `tools/pipeline.py` uploads only with `--r2` (before
  that rule it once put five unreviewed maps live). Show rebuilt maps on the preview (R2 `preview/data/<id>/`, with
  `node tools/preview/maps.mjs <ids>`, or `tools/preview/deploy.mjs` for maps and app), then push them with
  `node tools/maps_r2.mjs push <ids>` once approved. One exception: when the owner has approved a list of new mountains
  picked with their score, that batch needs no preview check. Every map must still pass the gate and the tests, and held
  maps stay out until fixed ("Choosing which mountains to add next" in `docs/ADDING_MOUNTAINS.md`). The running mountain
  loop works under a separate standing request, `tools/bulk/LOOP.md`: it picks by the same score, merges a batch once the
  gate and the checks pass, and holds any mountain that needs the owner's decision. It covers
  nothing else.
- **A pushed map of a live mountain is live at once**, with no release. A new mountain shows from the next release.
- **A wrong rating can send someone down a run above their level.** The resort's own published rating wins over
  OpenStreetMap; a resort counts as rating-checked only when `tools/official/<id>.json` exists; a run with no rating is
  marked as a guess. Read `docs/TRAIL_RATINGS.md` before touching ratings.
- **Nothing is shown that the resort itself does not show** (existence check in `docs/MAP_CONFIG.md`).
- **Do not claim real-device behaviour.** Sessions cannot try anything on a real phone: say "not tried on a real phone".
- Outside requests use the User-Agent `weski-build` and never carry the owner's name or email.
- Do not fake a browser User-Agent to get past a site that refuses automated clients. Use another source.
- **Keep to the sources' licences:** a new data source must allow commercial use and be credited in
  `public/legal/credits.html`. OpenStreetMap is ODbL: the derived map database is offered on request there.
- Emergency numbers stay free and work offline. The app is a guide, not a substitute for resort signs and ski patrol.
- Treat downloaded files as untrusted (`python3 -I`).

## How work gets done

- **Follow `docs/DEVELOPMENT_PROCESS.md`:** every change starts from a GitHub issue, is claimed, is built on its own
  `claude/...` branch from the tip of `main`, and reaches `main` only through a pull request that passes the "Checks"
  workflow and is reviewed by the other person (Zach reviews Connor's, Connor reviews Zach's). GitHub does not enforce
  the approval, so make sure of it. Never push straight to `main`. Only Map Studio edits skip the second review.
- **Merged is not live.** A merge updates only the test site, https://skiwithme-preview.cjmcg10.workers.dev. The live
  site, https://skiwithme.builtbyroger.app, changes only when a GitHub release (`v1.2.0`) is published, which also
  builds the iPhone app (TestFlight) and the Android app. Pushes to a `claude/...` branch never
  deploy. **Never publish a release or create a `v*` tag unless an owner asks for that release.** Steps, urgent fixes
  and going back: "Publishing a release" in `docs/DEVELOPMENT_PROCESS.md`.
- **Confirm a release:** the "Deploy" run of its tag succeeded, job "live" included (after a merge: the run on `main`,
  then look at the test site). The run takes about 10 to 30 minutes, tests included. Then check what the live site
  serves: `/offline.json` lists its `/assets/main-....js`, and that file contains the first 7 characters of the commit it
  was built from, which must be the tag's (`git rev-parse --short=7 <tag>^{commit}`). curl from the container reaches the
  live address. A map file (`/data/<id>/...`) proves nothing: it comes from R2 and changes with a map push.
- **The preview is the test site.** Sign-in, groups and purchases run there with their own stores and Paddle's sandbox:
  try changes to those there first ("Test site" in `docs/DEVELOPMENT_PROCESS.md`). Every merge puts `main` on it
  plus every feature still being tried there: open pull requests with the label `test-site` (owner, 2026-12-14; clearing
  preview map copies older than the live map; newer ones stay). **A feature is never dropped from the test site for a
  clash:** the required check blocks a merge that clashes with one, and the session merging first updates that feature to
  work with the change. `deploy.mjs` refuses a branch that lacks the latest main: `git fetch origin main && git merge
  origin/main` first ("Test site" in `docs/DEVELOPMENT_PROCESS.md`).
- **Secrets that change the live site or sign the apps** are in the GitHub environment `production`, which only `main`
  and `v*` tags can use. `CLOUDFLARE_R2_READ_TOKEN` (reads maps) and `CLOUDFLARE_ACCOUNT_ID` are repository secrets.
- **Commits:** plain-language subject, a short body saying what changed for the user. No model names in code or commits
  beyond the attribution lines the session itself supplies.
- **New text on screen** goes into `src/i18n/en.js` with a new number and into all nine other language files
  (`docs/APP_SCREENS.md`).
- **When the terms change,** bump `TERMS_V` in `src/main.js`. They must keep Apple's route-guidance notice.

## Run and test

- Map files are in Cloudflare R2, not git (all but Jay Peak): `node tools/maps_r2.mjs pull --all` before map work or a
  full test.
- `npm run dev` runs the app alone; `npm run worker:dev` the app with the group server.
- `npm test` before every push (4 to 5 minutes on GitHub with every map; the resort and connection tests load them all).
  Without the maps only Jay Peak is tested and the run prints "maps not downloaded", which fails in CI unless
  `WESKI_NO_MAPS=1` is set on purpose. Agent worktrees under `.claude/` are left out by `vite.config.js`.
- `npm run lint` fails on any warning (`--max-warnings 0`). `npm run smoke` opens the app in headless Chrome.
- The checks `ios-prepare` and `android-prepare` fail when `ios-beta/prepare.mjs` no longer matches `src/`: update the
  matching line there.

## The cloud session

- The environment is called `weski`. Its network only reaches listed hosts: the terrain and map sources the pipeline
  uses, `mtnpowder.com`, the app's own addresses, and the six Epic resort sites (which refuse automated clients anyway).
  A blocked host shows as a proxy refusal: request the exact host through the environment tools (the owner approves a
  prompt). The Cloudflare token is a secret of that network: the proxy adds it to requests, so a session never sees it
  and the tools send a placeholder (`tools/maps_r2.mjs`).
- Nothing outside the repository survives a session: OpenStreetMap extracts (about 900 MB in all), terrain tiles, trail
  maps and screenshots are gone. Download again only what a task needs. One resort's extract takes a minute
  (`tools/dev/osmget.py`, boxes in `tools/resorts/<id>.json` and `tools/dev/getosm*.sh`); terrain for a built resort
  comes from `tools/dem_from_built.py`.
- On the machine: Python 3 with PIL and numpy, `pdftotext`, `pdftoppm`, `pdfinfo`, Node (24 for the phone apps, because
  Capacitor 9's tools in `ios-beta/` need it; the rest also runs on 22), Chromium with Playwright
  (`require('playwright')` works anywhere; do not install it again).
- There is no direct web fetch: use a `web-fetch` agent for pages and files (10 MB limit; binary files it fetches are
  saved under the session's `tool-results` folder and can be read from there).

## The owner, and how to work with them

- Not a programmer. Uses the app on an iPhone and reports by description ("some trails extend past where they connect").
  Ask for the resort and run name when a report is vague, but start checking with the tools right away.
- Wants plain reports: what changed, what was checked, what was not. Say honestly when something is partly done.
- Long replies are fine when they are organised; give a recommendation, not a list of equal options.
- Cost-sensitive: wants to avoid lawyers and paid services where possible, and to file the trademark personally
  (Claude drafts, the owner files).
- Cares most about map accuracy (ratings and where runs join), a name and logo that feel like skiing with friends, and
  getting to a paid launch soon.
- Taste, learned from several rounds: dislikes minimalist logos and generic names; rejected every invented name offered
  and chose Ski With Me themselves; wants logos "high quality", "visually appealing", "more realistic".

## Decisions in force

- **Name:** SkiWithMe, one word. The repository, the `weski-build` User-Agent and the `weski:` storage labels keep the
  old name on purpose. Name, company, addresses, trademark and logo: `docs/NAME_AND_LOGO.md`.
- **Launch order:** paid web app first, then the App Store and Google Play.
- **Price:** the map is free everywhere. The passes (Day, Week, Season, Crew Season) and their prices are `PLANS` in
  `worker/accounts.js`; a change goes there first, then Paddle ("Changing a price" in `docs/PAID_TIER.md`).
- **Never locked:** emergency numbers, the weather sheet, creating a group (needs an account), group meeting points, saved
  days with their replays, and a 6-day forecast of any mountain, one at a time. Saved days are never deleted.
- **Directions (owner, 2026-12-31):** free for everyone, anywhere on the mountain, in a group or not, no account needed. Only
  the voice needs a pass: the skier's own, or the group creator's on the way to a friend or the meeting point.
- **Costumes (owner, 2026-12-31):** always need the skier's own pass, in a group too.
- **Skier data:** map help and lift waits are opt-in, never pre-ticked (`docs/PRIVACY_DATA.md`).
- **A child under 13** joins only a parent's family group, and the server sends the child's location to that parent only
  (consent by "email plus" depends on it; `docs/FAMILY_SHARING_PLAN.md`).
- **New mountains:** picked with the owner's score every time (`docs/ADDING_MOUNTAINS.md`). How many are built: the
  length of `public/data/index.json`; how many are rating-checked: the entries there with `checked`.
- **Map Studio edits are the owner's decisions:** merge or close an open `studio/<id>` pull request before rebuilding
  that mountain another way, and do not undo an edit without asking.
- **Motion lock** is always on, with no setting.
- **Forecast scores:** change `docs/FORECAST_SCORING.md` first, then the code and `SCORING_VERSION`.
- Launch plan document: https://claude.ai/artifact/7KCV26BCapRGtPWq5hfSFE (where the two differ, this file holds).

## Which document to read

| Job | Read |
| --- | --- |
| Any change: issue, branch, review, release, test site, phone builds | `docs/DEVELOPMENT_PROCESS.md` |
| Add or rebuild a mountain, map storage, mountain cards | `docs/ADDING_MOUNTAINS.md`; then pass `docs/MOUNTAIN_CHECKLIST.md` and update its row |
| The running mountain loop | `tools/bulk/LOOP.md`, `tools/bulk/batch-*.md` |
| Trail ratings, resort feeds, reading a trail map | `docs/TRAIL_RATINGS.md` |
| Config keys, missing or doubled runs, joins, what is hidden | `docs/MAP_CONFIG.md` |
| A run drawn beside its real line, or climbing | `docs/LINE_ACCURACY.md` |
| Check a map against the resort's own data, confidence per run | "Checking a map against the resort's own data" in `docs/LINE_ACCURACY.md` |
| Which maps outside Europe were read for runs in two colours, and the result | `docs/TWO_COLOUR_CHECK_WORLD.md` |
| Keeping maps current: freshness records, the re-check queue, change detectors, the check runner | `docs/MAP_FRESHNESS.md` |
| Lifts and runs hidden for one winter only, to bring back next autumn | `docs/CLOSED_THIS_WINTER.md` |
| Zones, uphill rules, code layout | `docs/MAPS.md` |
| The owners' map editor | `docs/MAP_STUDIO.md` |
| Skiers' map reports and the daily email | `docs/MAP_REPORTS.md` |
| Start screen, globe, languages, SOS button, lift waits, ski pass filter, motion lock | `docs/APP_SCREENS.md` |
| The card on the phone's lock screen | `docs/LOCK_SCREEN.md` |
| How the 3D map looks (trees, buildings, lifts), and its speed | `docs/VISUALS_PLAN.md`, `docs/PERFORMANCE_PLAN.md` |
| The pass, sign-in, accounts, checkout, terms screen | `docs/PAID_TIER.md`, `docs/PAYMENTS_SETUP.md`; Apple, Google and backup email setup: `docs/SIGN_IN_SETUP.md` |
| What is stored about skiers, privacy labels | `docs/PRIVACY_DATA.md`, `docs/DATA_PROTECTION_ASSESSMENT.md` |
| Apple Watch, iPhone pairing, signing and TestFlight setup | `docs/WATCH_PLAN.md` |
| A child under 13 in a parent's group (family groups), its store forms | `docs/FAMILY_SHARING_PLAN.md`, `docs/FAMILY_STORE_STEPS.md` |
| App Store and Google Play | `docs/STORE_RELEASE.md`, `docs/APP_STORE_COMPLIANCE.md`, `docs/APP_STORE_EULA.txt` |
| Social videos for TikTok and Instagram (weather flyovers, guess the mountain) | `docs/MARKETING_VIDEOS.md` |
| Weather, steepness and sun layers on the 3D map | `docs/MAP_LAYERS.md` |
| Forecast tab | `docs/FORECAST.md` first; it links the other `docs/FORECAST_*.md` pages |
| Powder alerts, notifications | `docs/POWDER_ALERTS.md` |
| Weather sources | `docs/FORECAST_SOURCES.md` |
| Radar (rerun `tools/radar_coverage.py` after adding US mountains) | `docs/RADAR.md` |
| Security headers | `docs/SECURITY_HEADERS.md` |
| Cloudflare usage alerts | `docs/USAGE_ALERTS.md` |
| Marketing source links (`/get/<source>`) and their counts | `docs/MARKETING_LINKS.md` |
| Name, trademark, logo | `docs/NAME_AND_LOGO.md` |
| Why something was done, older results, earlier plans | `docs/PROJECT_LOG.md` |
