# How we build SkiWithMe

Agreed 2026-11-21 (Zach). Every change to this repository follows these steps, whether a person or a Claude session
writes it. The goal is that Zach and Connor never work on the same thing by accident, every change is checked before it
reaches the live site, and anyone can see where the work stands.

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
   tests and the build, a bug-finding code check (`npm run lint`), a syntax check of the Python tools, a dry run of the
   Worker deploy, and a browser smoke test (`npm run smoke`: opens Jay Peak in headless Chrome). Run `npm run lint` and
   `npm run smoke` yourself before pushing. The check fails when the maps cannot be downloaded, so green always means
   every mountain was tested (pull requests from forks and from Dependabot get no secrets: there the maps are skipped
   with a notice). The downloaded maps are kept between runs (GitHub's cache, saved by the deploy on `main`), and
   `pull --all` downloads again only the mountains whose files in R2 changed since (each folder's `r2.etags.json`
   records what was downloaded; on your own machine a map you built or changed is never overwritten). Pull-request jobs only see the read-only map token `CLOUDFLARE_R2_READ_TOKEN`, never the deploy
   token or the Android upload key. The "Deploy" workflow repeats the code check and the smoke test before it deploys. A separate weekly "Security audit" workflow warns about known problems in
   the app's libraries; it does not block pull requests.
7. **Review.** The other person reviews: Zach reviews Connor's pull requests and Connor reviews Zach's. A Claude review
   can help, but a person approves. Address comments by pushing more commits to the same branch.
8. **Merge = release.** Merging into `main` deploys to the live site through the
   "Deploy" workflow. Merge only when the checks pass, the review is approved and the issue's "Releasable when" check
   holds. Use "Squash and merge" so each change is one commit with a plain-language message.
9. **Verify live.** Confirm the "Deploy" run succeeded and the change works at https://skiwithme.builtbyroger.app.
10. **Close.** The merged pull request closes the issue. Update `CLAUDE.md` or the feature's plan file if something a
    future session needs to know changed.

## iPhone app (TestFlight)

- Every merge to `main` deploys the website and also uploads a new TestFlight build (about 11-15 minutes, the "iPhone beta"
  workflow). Only changes to the app (`src/`, `public/`, `index.html`, `ios-beta/`, `package*.json`, `vite.config.js`)
  trigger it; worker, tools, tests and docs changes do not.
- Internal testers get the new build in TestFlight with no Apple review.
- Once Apple finishes processing, the workflow's second job (`ios-beta/testflight_distribute.py`) adds the build to the
  `dev` tester group by itself and, for an outside-testers group, sets "What to Test" and sends it for beta review.
- App Store releases are still sent for review by hand in App Store Connect.
- The iPhone build edits a copy of the app with exact text replacements in `ios-beta/prepare.mjs`. If the check
  `ios-prepare` fails on a pull request, update the matching line in `ios-beta/prepare.mjs` to the new code.

## Android app (started 2026-11-30)

- `ios-beta/package.json` forces `tar` ^8.0.2 (an `overrides` entry) for security alerts #32-#50; remove the override once
  `@capacitor/cli` itself asks for tar 8.
- The Android app is built from the same folder as the iPhone app (`ios-beta/`): `prepare.mjs --android` makes the edits,
  `configure_android.py` sets the version, icon, opening screen and portrait mode. The "Android beta" workflow builds it
  on every merge to `main` that changes the app (and on pull requests that touch `ios-beta/`), starts it on an emulated
  phone, and keeps three files on the run's page under "SkiWithMe-android": `SkiWithMe-test.apk` (a test version that
  installs on any Android phone), a screenshot of the first screen, and the app's log.
- The upload key is made once by the workflow "Android upload key (one time)" (Actions → Run workflow): it creates
  the key and stores it straight into the four secrets below, never showing it (the repository is public). It needs a
  token that may write secrets (`SECRETS_ADMIN_TOKEN`). A lost key is reset by Google from the Play Console.
- Not there yet: nothing is sent to Google Play (needs the Play developer account and an upload key in the secrets
  `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`; with them the
  workflow also makes the Play Store file `SkiWithMe-play.aab`, on `main` only: a pull request never gets the key).
- Passes in the Android app are bought through Google Play (built 2026-12-01, never tried on a phone): see "Google Play
  purchases" in `docs/PAID_TIER.md` and the owner's steps in `docs/STORE_RELEASE.md`.
- The check `android-prepare` fails when `ios-beta/prepare.mjs --android` no longer matches `src/`, as `ios-prepare` does.

## Map Studio edits (owners' agreement, 2026-11-29)

Edits an owner makes in the Map Studio (`/studio/`, `docs/MAP_STUDIO.md`) skip the usual second review: the owner
pressing Publish is the approval. The Studio's workflow records each change on a `studio/<id>` branch and pull request,
and Publish merges it. Changes to the Studio's own code still go through the normal process.

## Urgent fixes

When the live site is broken: open an issue anyway (one line is fine), branch, fix, open a pull request, and merge once
the checks pass. Review can happen right after the merge in that case. Say so in the pull request.

## Test site

https://skiwithme-preview.cjmcg10.workers.dev is the preview and, since #426, also the place to try sign-in, groups and
purchases before they reach the live site. Every page says "TEST SITE". It runs the branch's own server code with its
own accounts and groups, Paddle's test account (the sandbox, where no real money moves) and no scheduled jobs. It
sends sign-in codes to the testers only, and that server code gets no access to the map storage.

**Use it before merging** a change to `worker/`, `src/account.js`, the group screens or the pass screens:

1. Bring the branch up to date with `main`, then run `node tools/preview/deploy.mjs`. The next merge to `main` replaces it.
2. Open the site and sign in with a tester's address.
3. Buy a Day Pass with the test card 4242 4242 4242 4242 (any future date, security code 100).
4. Create a group, and join it from a second phone.

Still passed on to the live site, read-only: weather, forecasts, resort status, photos and app icons. Not available: the
Map Studio, map help and reports, and App Store or Google Play purchases. New app icons on a branch do not show there.

**Good to know:**

- Accounts, groups and passes made there stay for the next branch. A branch that changes the stores' tables or adds a
  `migrations` step leaves them changed: only put it there shortly before merging it, and undo nothing by hand.
- A warning "The preview could not be updated" in a Deploy run means the test site still shows older code. The live site
  is not affected.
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
4. `IP_SALT` (optional): any long random text. Without it the limits per network and "one free day per network" are
   looser than on the live site.
5. `PADDLE_API_KEY` (optional): a sandbox API key, to try moving a Season Pass to Crew and deleting an account that has
   a subscription.

With a live Paddle token or API key the test site offers no checkout at all (`tools/preview/testsite.js`), and
`tests/testsite.test.js` fails if its settings point at a live store or at the live Paddle account.

## Repository settings that enforce this

On since 2026-12-13 (GitHub → Settings → Branches → the rule for `main`, #206):

- A pull request is required before merging. GitHub does not ask for an approval (the rule is set to 0): the review in
  step 7 is still our agreement.
- The branch must have the latest `main`, and these status checks must pass (all seven jobs in `.github/workflows/checks.yml`): "Checks / test-and-build",
  "Checks / ios-prepare", "Checks / android-prepare", "Checks / lint", "Checks / python-syntax",
  "Checks / worker-dry-run" and "Checks / smoke-test".
- Admins can still override in an emergency. A new job in `checks.yml` must be added to the rule by hand, and a renamed
  one replaced there, or every pull request waits for a check that never comes.

**The `production` environment (#324).** The secrets that can change the live site or sign the apps belong in GitHub →
Settings → Environments → `production`, which only gives them to runs on `main`. A job that needs one must say
`environment: production` (`tests/deploy-config.test.js` checks this). They are: `CLOUDFLARE_API_TOKEN`,
`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`,
`PLAY_SERVICE_ACCOUNT_JSON`, `IOS_CERTIFICATE_BASE64`, `IOS_CERTIFICATE_PASSWORD`, `IOS_PROFILE_BASE64`,
`ASC_API_KEY_BASE64`, `STUDIO_GITHUB_TOKEN`, `SECRETS_ADMIN_TOKEN` and `USAGE_SECRET`. While one of them is still a
repository secret (Settings → Secrets and variables → Actions), the jobs keep working with that copy, but any branch can
read it. To move one:

1. Add it to the environment, then check that its name is listed there (`gh secret list --env production`). A green run
   proves nothing yet: a job quietly uses the repository copy when the environment has none.
2. Delete the repository copy, then watch the next run on `main` that uses it.

The workflow "Copy secrets to production (one time)" does step 1 for eleven of them without showing a value (not for
`SECRETS_ADMIN_TOKEN`, which it uses, and `PLAY_SERVICE_ACCOUNT_JSON`, which does not exist yet). It needs
`SECRETS_ADMIN_TOKEN` with "Environments: Read and write", and deletes nothing. After it is green, and before deleting a
repository copy, start **new** runs on `main` and check:

- Deploy and "iPhone beta": every job is green.
- "Android beta": the download contains `SkiWithMe-play.aab`, and `keytool -printcert -jarfile SkiWithMe-play.aab` shows the
  fingerprint printed by the run that made the key. Without the key the workflow skips the file and stays green.
- "Usage alerts": the report has the Worker's own count (a wrong `USAGE_SECRET` only leaves it out).
- The Map Studio: a Save opens its pull request (a missing `STUDIO_GITHUB_TOKEN` does not turn the run red).

**Delete the four `ANDROID_...` copies last.** The upload key was made inside GitHub and never shown, so they may be the only
other copy. At the very end delete `SECRETS_ADMIN_TOKEN` in both places, and the token itself on GitHub.

`CLOUDFLARE_R2_READ_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` stay repository secrets, because pull-request checks need them.

## For Claude sessions

- Read this file, `CLAUDE.md` and the issue before starting. Claim the issue only if the person asked you to work on it.
- Never push straight to `main`: push your branch and open a pull request.
- Report in plain language what changed, what was checked and what was not.
