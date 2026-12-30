# How we build SkiWithMe

Agreed 2026-11-21 (Zach). Every change to this repository follows these steps, whether a person or a Claude session
writes it. The goal is that Zach and Connor never work on the same thing by accident, every change is checked before it
reaches the live site, the live site changes only when an owner publishes a release, and anyone can see where the work stands.

## The lifecycle

1. **Plan: a GitHub issue first.** Every piece of work starts as an issue written so anyone, including a fresh Claude
   session, could pick it up: goal, files involved, tasks, "Done when" and "Releasable when". Use the "Work item"
   template. Bigger features get a tracking issue with sub-issues (the Forecast work is #1).
2. **Claim it.** Assign the issue to yourself (or comment "Taking this") before you start. An issue with an assignee
   belongs to that person; ask before touching it.
3. **Branch.** One branch per issue, started from the tip of `main`, named
   `claude/<issue number>-<short name>` (for example `claude/2-forecast-scoring`). If a Claude Code session is given
   its own branch name, use that and mention the issue number in commits. Comment the branch name on the issue.
4. **Build and test locally.** `node tools/maps_r2.mjs pull --all`, then `npm test` before every push. Without the
   maps only Jay Peak is tested: on your own machine the tests then print "maps not downloaded" and carry on; in the
   checks and the deploy they fail (`WESKI_NO_MAPS=1` turns that failure back into the notice, on purpose). Look at screen
   changes in a browser at phone width and desktop width. Keep to the issue's scope; small, focused changes in shared
   files (`src/main.js`, `index.html`, `src/styles.css`, the language files).
5. **Pull request.** Open a pull request into `main` with "Closes #N" and the template
   filled in, in plain language. Open it as a draft while work is still going; mark it ready when it is done. If it
   changes sign-in, groups or purchases, try it on the test site first (see "Test site" below).
6. **Checks.** The "Checks" workflow runs on every pull request, whatever branch it targets, and must pass. It runs the
   tests and the build, a bug-finding code check (`npm run lint`, which also fails on a value put into HTML without
   `esc()`, see `tools/escape_rule.mjs`), a syntax check of the Python tools, a dry run of the
   Worker deploy, and a browser smoke test (`npm run smoke`: opens Jay Peak in headless Chrome). Its last part
   (`tests/smoke/server.mjs`) starts the real server on the same machine with the pass needed, and tries in the browser
   what needs a server: the "pass needed" answers, signing in with a code, directions and a group with a pass, two people
   seeing each other in a group, and the weather figures. It uses a made-up account, weather answers of its own
   (`tests/smoke/server-worker.js`) and an empty store, sends no email and needs no Cloudflare login. Build first
   (`VITE_TEST_TOOLS=1 npm run build:assets`), then run it alone with `node tests/smoke/server.mjs`. Run `npm run lint` and
   `npm run smoke` yourself before pushing. The check fails when the maps cannot be downloaded, so green always means
   every mountain was tested (pull requests from forks and from Dependabot get no secrets: there the maps are skipped
   with a notice). The downloaded maps are kept between runs (GitHub's cache, saved by the "Deploy" runs on `main`), and
   `pull --all` downloads again only the mountains whose files in R2 changed since (each folder's `r2.etags.json`
   records what was downloaded; on your own machine a map you built or changed is never overwritten). Pull-request jobs only see the read-only map token `CLOUDFLARE_R2_READ_TOKEN`, never the deploy
   token or the Android upload key. The "Deploy" workflow repeats the tests, the code check and the smoke test before it updates the test site or the live site. A separate weekly "Security audit" workflow warns about known problems in
   the app's libraries, and a weekly "Forecast acceptance" workflow opens the Forecast on the live site with the real
   weather services and keeps the pictures (its "Run workflow" button can open the test site instead). While its Monday
   run fails, an issue "Forecast check on the live site failed" is open. Neither workflow blocks pull requests.
7. **Review.** The other person reviews: Zach reviews Connor's pull requests and Connor reviews Zach's. A Claude review
   can help, but a person approves. Address comments by pushing more commits to the same branch.
8. **Merge = test site.** Merging into `main` runs every test and then puts `main`, plus the features still being tried
   there, on the test site ("Test site" below).
   The live site and the phone apps do not change. Merge only when the checks pass and the review is approved. Use
   "Squash and merge" so each change is one commit with a plain-language message.
9. **Release = live.** Either owner publishes a release when what is on the test site is ready for skiers: see
   "Publishing a release". Everything merged since the last release goes live with it, so look at each issue's "Releasable
   when" first.
10. **Close.** The merged pull request closes the issue. Update the document for that subject (the list in
    `CLAUDE.md` says which) when something a future session needs to know changed. `CLAUDE.md` itself holds only current rules;
    dated history goes to `docs/PROJECT_LOG.md`.

## iPhone app (TestFlight)

- Every published release also uploads a new TestFlight build (about 12 to 25 minutes, the "iPhone beta" workflow). Merges do
  not. For a build in between: Actions → iPhone beta → Run workflow, on `main`. Do not
  build from an old tag: the build gets a higher number, so testers would get the old code as the newest build.
- Internal testers get the new build in TestFlight with no Apple review.
- Once Apple finishes processing, the workflow's second job (`ios-beta/testflight_distribute.py`) adds the build to the
  `dev` tester group by itself and, for an outside-testers group, sets "What to Test" and sends it for beta review.
- App Store releases are still sent for review by hand in App Store Connect.
- The phone apps are built from the same `src/` as the website, with one setting: `npm run build:ios` or `npm run build:android`
  (`vite build --mode ios` or `android`) instead of `npm run build`. Run `npm ci --prefix ios-beta` once before (Node 24).
  - In the code, `PHONE` and `TARGET` in `src/platform.js` say which app is being built, and `site()` gives the web address for
    links others open. Put website-only code behind `!PHONE` and phone-only code behind `PHONE`: the build drops the other side.
  - The phone's plugins are all in `ios-beta/native.js`. Only a phone build takes it in: `#locator` in `src/main.js` is that file
    there and `src/location.js` on the website (`vite.config.js`, "imports" in `package.json`).
  - `tools/phone_build.mjs` reads the live address and the Google client from `wrangler.assets.jsonc`, and finishes the About and
    legal pages: what stands between the "website only" marks in `public/about.html` is not in the phone apps.
  - Every phone build ends with a look for Paddle's checkout, website prices, the service worker and the "add to home screen"
    help on the About page, and stops if one is there. `tests/phone-build.test.js` does the same in `npm test`.
- The check `ios-prepare` is that build with the real plugins. It keeps its old name because the rule for `main` asks for it.

## Android app (started 2026-11-30)

- `ios-beta/package.json` forces `tar` ^8.0.2 (an `overrides` entry) for security alerts #32-#50; remove the override once
  `@capacitor/cli` itself asks for tar 8.
- The Android app is built from the same folder as the iPhone app (`ios-beta/`): `npm run build:android` builds its files,
  `configure_android.py` sets the version, icon, opening screen and portrait mode. The "Android beta" workflow builds it
  for every published release (and on pull requests that touch `ios-beta/`), starts it on an emulated
  phone (the Android SDK cannot be downloaded in the cloud container, where dl.google.com is not reachable, so the build only
  runs on GitHub), and keeps three files on the run's page under "SkiWithMe-android": `SkiWithMe-test.apk` (a test version that
  installs on any Android phone), a screenshot of the first screen, and the app's log.
- The upload key is made once by the workflow "Android upload key (one time)" (Actions → Run workflow): it creates
  the key and stores it straight into the four secrets below, never showing it (the repository is public). It needs a
  token that may write secrets (`SECRETS_ADMIN_TOKEN`). A lost key is reset by Google from the Play Console.
- Not there yet: nothing is sent to Google Play (needs the Play developer account and an upload key in the secrets
  `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`; with them the
  workflow also makes the Play Store file `SkiWithMe-play.aab`, on `main` and releases only: a pull request never gets the key).
- Passes in the Android app are bought through Google Play (built 2026-12-01, never tried on a phone): see "Google Play
  purchases" in `docs/PAID_TIER.md` and the owner's steps in `docs/STORE_RELEASE.md`.
- The check `android-prepare` is `npm run build:android`, as `ios-prepare` is for the iPhone.

## Map Studio edits (owners' agreement, 2026-11-29)

Edits an owner makes in the Map Studio (`/studio/`, `docs/MAP_STUDIO.md`) skip the usual second review: the owner
pressing Publish is the approval. The Studio's workflow records each change on a `studio/<id>` branch and pull request,
and Publish merges it. Changes to the Studio's own code still go through the normal process.

## Publishing a release

Since 2026-12-13 (#426, #433) the live site changes only when an owner publishes a release. Either owner may do it, without
waiting for the other. A session may prepare one, but publishes only when an owner asks for that release.

The issue "Waiting for release" lists what is merged and not live yet, and mentions both owners at most once a week while
something has waited over 7 days (#454, `tools/waiting_release.mjs`). It goes by the newest published release: it does not
notice a failed Deploy or a return to an earlier release. An urgent fix released from its own branch leaves the list once
its pull request is merged, so anything else added to that pull request after the release is not listed. Another pull request
built on the branch of an urgent fix may be missing from the list too. The issue is pinned once, by hand.

**Before:** Actions → Deploy: the newest run on `main` is green. Then look at the test site: it shows what will go live.

**On GitHub's website** (about 3 minutes):

1. Open the repository → Releases (right-hand side) → **Draft a new release**.
2. **Choose a tag** → type the new version number, for example `v1.1.0` → **Create new tag on publish**. Leave the target on
   `main`.
3. Press **Generate release notes**, and type a title skiers would understand (outside
   testers see it in TestFlight as "What to Test").
4. Leave **"Set as a pre-release" unticked**: a pre-release does not go live.
5. Press **Publish release**. Nothing starts while it is only saved as a draft.

**Version numbers** are a small `v` and three numbers with dots between them, nothing else: `v1.4.0`. The first is `v1.0.0`. An
ordinary release raises the middle number (`v1.1.0`, `v1.2.0`), an urgent fix the last (`v1.1.1`). Never use a number twice.
The iPhone and Android apps get the same number from the tag ("Version numbers" in `docs/STORE_RELEASE.md`).

**A mistyped tag** (`V1.4.0`, `v.1.4.0`, `v1.4`, `v1.4.0-beta`) is refused, for a pre-release too: "Deploy", "iPhone beta" and
"Android beta" each stop at their first job, "version", which says what is wrong (#1029, `tools/release_version.mjs`). Nothing
is built and the live site keeps its version. Delete that release **and its tag** on GitHub, then publish it again with the
right tag: a tag left behind can count as the newest version, and "Waiting for release" would take that release for the live one.

**What starts by itself:** "Deploy" (all the tests on exactly that code, then the live site), "iPhone beta" (TestFlight) and
"Android beta". A merge does not cancel or overtake a release that is waiting, and a release does not touch the test site.

**Check afterwards:**

1. Actions → Deploy → the run with the release's name is green, and its job "live" is too. If a test failed, the live site
   still has the old version. If it failed by chance (a slow download, say), press "Re-run failed jobs" on that run,
   but only if no newer release has been published since: it would put this older version over the newer one.
2. Open https://skiwithme.builtbyroger.app, close it and open it again, and look at what changed.
3. "iPhone beta" and "Android beta" are green. They run on their own: one can fail while the website is fine.
4. **"iPhone beta" found no Mac?** Nothing to do at first: when GitHub has no free `xcode-27` Mac, the job "build" gives up
   after about 15 minutes and the same run builds on the spare Mac, `macos-26-intel`, in its job "spare" (#1076). Look at the jobs,
   not only at the colour of the run: **it may still be marked as failed** because "build" found no Mac. When "spare" and
   "distribute" are green, testers have the app. The run's summary page says which Mac built it.
   - **Do not press "Re-run failed jobs" or "Re-run all jobs" on a run whose job "spare" is green.** It would build the app and
     send it to TestFlight a second time. If "distribute" is green too, press nothing. If only "distribute" failed, run that job
     again by itself: the arrows beside its name.
   - **Only a build that never started goes to the spare.** One that started and failed, ran out of time or was cancelled is
     not tried again, because it may already have sent the app to TestFlight. Cancelling the run stops everything.
   - **"No free Mac" in red:** the spare was not free either. Nothing was built. Open the run later and press "Re-run failed jobs".
   - **"The spare Mac was not tried" in red:** GitHub did not say why "build" ended. If "build" never started, go to Actions →
     iPhone beta → Run workflow → under "Use workflow from" open **Tags** and choose this release → set the Mac to `macos-26-intel` →
     Run workflow. It goes to TestFlight as the release's own build would.
   - **"The spare Mac did not finish" in red:** the same for the spare. If "spare" never started, follow the steps above, later.
   - **Three runs at the same time:** only one build can wait while another is being made, and a third takes its place. The job
     that lost its place says "Canceling since a higher priority waiting request exists". Nothing was built in it. Once the
     other runs are done, press "Re-run failed jobs" on its run if you still need that build; the newest release matters most.
     So start no "iPhone beta" by hand while two runs are going.
   - The spare is an older kind of Mac with an older iOS SDK: see "The Mac that builds the iPhone app" in `docs/STORE_RELEASE.md`.

**Good to know:**

- A change that is merged but not finished goes live with the next release too. Keep unfinished work on its branch.
- A new mountain shows on the live site from the first release after its merge, even when its map files are already in the
  live storage. A new map of a mountain that is already live (the Map Studio's Publish, or `maps_r2.mjs push`) is live at
  once, with no release.
- Ticked "pre-release" by mistake? Actions → Deploy → Run workflow → choose that tag. The same for the two phone workflows,
  but a hand run never sends the Android app to Google Play: only a published release does. Once Deploy is green, also
  untick "pre-release" on that release, or the issue "Waiting for release" goes by the release before.

## Urgent fixes

When the live site is broken: open an issue anyway (one line is fine), branch, fix, open a pull request, and merge once
the checks pass. Review can happen right after the merge in that case. Say so in the pull request. Then publish a release
with the last number raised (`v1.1.0` → `v1.1.1`).

**When `main` holds something that must not go live yet**, release the fix without it:

1. Start the branch from the last release, not from `main`: `git fetch --tags && git switch -c claude/<issue>-urgent v1.1.0`.
   From `v.1.3.0`, bring the change of #1029 into the branch first: without it the apps are built as 1.2.3 and a mistyped tag
   is not refused.
2. Fix it, push, and open a pull request into `main`, so the checks run. The test site cannot show this branch: it only takes
   branches that hold the newest `main`. If the fix conflicts with `main`, the pull request's checks do not start: carry on,
   the release's own tests still cover what goes live, and the conflict is solved in step 4.
3. Draft a release as above with the tag `v1.1.1`, but set the **target to this branch**. Publish it. The Deploy workflow runs
   all the tests on it first.
4. Bring `main` into the branch (after publishing, not before) and merge the pull request. Without this step the next release
   would bring the fault back.

## Going back to an earlier release

Actions → Deploy → **Run workflow** → under "Use workflow from" open **Tags** and choose the earlier release → Run workflow.
It runs the tests on that code and puts it live (the test site and the phone apps stay as they are). Then fix the fault on
`main` and publish a new, higher release. A run on a tag uses the rules of that release's own time, so `v.1.3.0`, published
before mistyped tags were refused, can still be chosen.

**Never press "Re-run" on a Deploy run from before this change (#433, December 2026).** It uses the old rules and puts that old
code live. GitHub offers the button for about 30 days.

- **Only the app and the server code go back.** Accounts, groups, passes and other stored data stay as they are, and so do the
  map files (the Map Studio's History puts back a map).
- **A release that added a `migrations` step** (the list in `wrangler.assets.jsonc`, which creates or removes a data store)
  cannot be undone this way: Cloudflare is expected to refuse the older code (not tried). Its own Rollback button refuses too.
  Publish a fix instead. If a release only changed the tables inside a store, ask Claude first whether the older code can
  still read them.
- **If the old code fails its tests** because the map files have changed since: Cloudflare → Workers & Pages → `skiwithme` →
  Deployments → choose the earlier version → Rollback. It takes effect at once and runs no tests.
- Releases from before this way of working do not exist, so the first one, `v1.0.0`, is the earliest you can go back to here.

## Test site

https://skiwithme-preview.cjmcg10.workers.dev is the preview and, since #426, also the place to try sign-in, groups and
purchases before they reach the live site. Every page says "TEST SITE". It runs the branch's own server code with its
own accounts and groups, Paddle's test account (the sandbox, where no real money moves) and no scheduled jobs. It
sends sign-in codes to the testers only, and that server code gets no access to the map storage.

**Use it before merging** a change to `worker/`, `src/account.js`, the group screens or the pass screens:

1. Bring the branch up to date with `main`, then run `node tools/preview/deploy.mjs`. The next merge to
   `main` replaces it with `main` plus the features being tried there (below), and the job "test-site" of that Deploy run must be
   green. To keep it there after merges, give its pull request the label `test-site` (below).
2. Open the site. Everyone counts as a tester with a pass, signed in or not (owner, 2026-12-13 and 2026-12-29; "Simulate free tier" in
   Appearance & advanced shows the free app). To try real sign-in: pass screen → Sign out (this ends the tester pass on
   that phone for a day), then sign in with a tester's address.
3. Buy a Day Pass with the test card 4242 4242 4242 4242 (any future date, security code 100).
4. Create a group, and join it from a second phone.

**Features on the test site (#458, owner 2026-12-14).** The test site is `main` plus every feature still being tried
there. A feature is on it while its pull request into `main` is open and has the label **`test-site`**; nothing else is
needed. When one is merged it is part of `main`, and after the merge the others are built on top of the new `main`
(`tools/preview/features.sh`). A feature is never taken off the test site because of a clash:

1. **Before a merge.** The required check "Checks / lint" combines the pull request with every `test-site` feature and
   builds the result: exactly what the test site will be after the merge. If it clashes with one, or does not build, the
   check fails and names it, and the pull request cannot be merged. Map Studio pull requests run the same check. In the usual case (a feature already on the test site is merged) nothing can
   clash, since the test site already held that combination. Whoever merges (usually a
   Claude session) first updates that feature's branch to work with the change (merge the pull request's branch into it,
   solve the clash, run the tests, push), then merges. The feature stays on the test site, updated.
2. **Safety nets, for a merge forced past the checks** (an owner's emergency override) **or two features changed after
   their last check:** if two features still clash after a merge, the test site combines them
   anyway, keeping the feature's own version of the lines that clash, so every feature can still be tried. An issue
   "Test site: a clash between features needs a look" names the place; fix it properly and the issue closes itself.
3. **If even that cannot be combined, or does not build,** the job "test-site-build" fails and the test site is not
   changed: it keeps its previous version, with every feature on it, until the clash is fixed (then Actions → Deploy →
   Run workflow on `main`).

- **Add a feature:** open its pull request into `main` (a draft is fine) and add the label `test-site`. It shows from the
  next merge to `main` (or Actions → Deploy → Run workflow on `main`).
- **Take a feature off** without merging it: remove the label, or close the pull request.
- The features' code is built in a job without the deploy token. The job "test-site" then sends that build with
  `main`'s own `tools/preview/deploy.mjs` and Worker settings (`--main --prebuilt`), and runs none of the features' code,
  so nothing on a feature branch can reach the live site. A feature that needs a new npm package fails the job
  "test-site" until it is merged (the test site then keeps its previous version).

It holds the newest `main` and the features being tried, so it is ahead of the live site until the next release: a mountain that is merged but not
released shows there. Weather (`/api/weather`), history (`/api/history/<id>`) and the avalanche level (`/api/avalanche/<id>`) run the test site's own code since #555,
with no stores (so no recording, and no MeteoSwiss ranges there), the second models from R2 `preview/forecast/models/` and
the SNODAS snow estimate from `preview/forecast/snow/` (#562).
Still passed on to the live site, read-only: forecasts and resort status, so a change to that server code, and the resort
status of a new mountain, only show after the release. Not available: the Map Studio, map help
and reports, and App Store or Google Play purchases.

**Good to know:**

- Accounts, groups and passes made there stay for the next branch. A branch that changes the stores' tables or adds a
  `migrations` step leaves them changed: only put it there shortly before merging it, and undo nothing by hand.
- A failed job "test-site" in a Deploy run means the test site may still show older code. The live site is not affected.
  Run Deploy again on `main` before judging a release by the test site.
- Someone taken off the testers' list stays signed in until they sign out or stop using it for 180 days.

**One-time setup by the owner** (about 15 minutes). Until it is done, sign-in and purchases stay closed there. Add each
value in Cloudflare → Workers & Pages → `skiwithme-preview` → Settings → Variables and secrets → Add → type Secret. Never
put one in a chat or an issue.

1. `TEST_EMAILS`: who may sign in, separated by commas. Everyone else is refused and gets no email.
2. `RESEND_API_KEY`: a new key made in Resend for the test site only, with "Sending access".
3. `PADDLE_WEBHOOK_SECRET`: in Paddle's sandbox (sandbox-vendors.paddle.com) → Developer tools → Notifications, add the
   destination `https://skiwithme-preview.cjmcg10.workers.dev/api/paddle/webhook` with the events listed in
   `docs/PAID_TIER.md`, and copy its secret key. If an older destination there still points at the live site, delete it:
   the live site refuses test purchases and counts them as errors.
4. `IP_SALT` (optional): any long random text. Without it the limits per network are looser than on the live site,
   and the free-day codes kept after an account is deleted use a fixed stand-in key.
5. `PADDLE_API_KEY` (optional): a sandbox API key, to try moving a Season Pass to Crew and deleting an account that has
   a subscription.
6. Sign in with Apple and Google (#625): `APPLE_SIGNIN_KEY` and, optionally, `BREVO_API_KEY` (steps and the ids in
   `docs/SIGN_IN_SETUP.md`). Only a confirmed email on `TEST_EMAILS` gets in that way; to try Hide My Email and "Link an
   existing account", add that Apple forwarding address (Apple Account → Sign in with Apple → SkiWithMe) to the list.
7. Strava (#1056, optional): `STRAVA_CLIENT_ID` and `STRAVA_CLIENT_SECRET` (steps in `docs/STRAVA_AND_HEALTH.md`).

With a live Paddle token or API key the test site offers no checkout at all (`tools/preview/testsite.js`), and
`tests/testsite.test.js` fails if its settings point at a live store or at the live Paddle account.

## Repository settings that enforce this

On since 2026-12-13 (GitHub → Settings → Branches → the rule for `main`, #206):

- A pull request is required before merging. GitHub does not ask for an approval (the rule is set to 0): the review in
  step 7 is still our agreement.
- The branch must have the latest `main`, and these status checks must pass (in `.github/workflows/checks.yml`; "smoke-test" stands for the three `smoke-part` jobs, which share out the scripts of `npm run smoke`): "Checks / test-and-build",
  "Checks / ios-prepare", "Checks / android-prepare", "Checks / lint", "Checks / python-syntax",
  "Checks / worker-dry-run" and "Checks / smoke-test".
- Admins can still override in an emergency. A new job in `checks.yml` must be added to the rule by hand, and a renamed
  one replaced there, or every pull request waits for a check that never comes. `ios-prepare` and `android-prepare` kept their
  names when they became plain builds of each app (#1031), so the rule needed no change.
- Only the owners can create, move or delete a `v*` tag, and so publish a release (Settings → Rules → Rulesets → "Release
  tags: owners only", #433).

**The `production` environment (#324).** The secrets that can change the live site or sign the apps are in GitHub →
Settings → Environments → `production`, which only gives them to runs on `main` and on `v*` tags (so that a release
can go live, #433). A job that needs one must say `environment: production` (`tests/deploy-config.test.js` checks this). They are: `CLOUDFLARE_API_TOKEN`,
`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`,
`IOS_CERTIFICATE_BASE64`, `IOS_CERTIFICATE_PASSWORD`, `IOS_PROFILE_BASE64`, `ASC_API_KEY_BASE64`, `STUDIO_GITHUB_TOKEN`
and `USAGE_SECRET`; `PLAY_SERVICE_ACCOUNT_JSON` joins them once it exists. They were moved there on 2026-12-13 and the
repository copies deleted.

- Add or replace one there, never as a repository secret (Settings → Secrets and variables → Actions): any branch can
  read those, and a job quietly uses one when the environment has none.
- Two also have a copy on the live Worker in Cloudflare. `USAGE_SECRET` must be the same in both places
  (`docs/USAGE_ALERTS.md`); `STUDIO_GITHUB_TOKEN` may differ, but both must work (`docs/MAP_STUDIO.md`).
- `SECRETS_ADMIN_TOKEN` is only added for the workflow "Android upload key (one time)". Delete it afterwards, and the token
  itself on GitHub.
- **Never delete the four `ANDROID_...` secrets.** The upload key was made inside GitHub and never shown, so there may be
  no other copy.

A green run does not prove every secret. After replacing one, check:

- "Android beta": the download has `SkiWithMe-play.aab` (without the key it skips the file and stays green), and
  `keytool -printcert -jarfile SkiWithMe-play.aab` shows the upload key's public SHA-256 fingerprint:
  `C7:D5:48:A5:A4:E2:BC:E6:62:B7:F9:2E:BD:D2:75:8C:BA:F0:2B:6C:71:A7:37:E7:26:84:47:AA:6B:DC:2C:5F`
- "Usage alerts": the report has the Worker's own count.
- The Map Studio: a Save opens its pull request and the checks start on it. "Run the checks" is not enough: it stays green
  without `STUDIO_GITHUB_TOKEN`.

`CLOUDFLARE_R2_READ_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` stay repository secrets, because pull-request checks need them.

## For Claude sessions

- Read this file, `CLAUDE.md` and the issue before starting. Claim the issue only if the person asked you to work on it.
- Never push straight to `main`: push your branch and open a pull request.
- Report in plain language what changed, what was checked and what was not.
