# Usage alerts

Built 2026-11-23 (issue #116). A daily check that warns before SkiWithMe outgrows the free (or included) allowances of
the services it runs on, and says exactly what to add or upgrade, what it costs and how much room it gives.

## In short

- **Every day at 07:17 UTC** the GitHub workflow "Usage alerts" (`.github/workflows/usage.yml`) reads Cloudflare's own
  usage figures (read-only), works out each figure against its limit, the trend over the last 7 days and how many days
  remain until 70%, 90% and 100%.
- **One GitHub issue labelled `usage-alert`** is opened when anything needs attention, updated each day, and closed
  when everything is back under 60%. GitHub emails the repository owners when it opens and whenever something gets
  worse (the check adds a comment then; quiet daily updates only edit the text, so they send no email).
- **Every Monday** a summary comment is added to the standing issue "Usage: weekly summary" (label `usage-summary`),
  even when all is fine. Chosen **on** by default so a broken check is noticed: if the Monday email stops coming, the
  check has stopped. One email a week. Set the repository variable `USAGE_WEEKLY` to `off` to stop it.
- Each run's full table is also on the run's page under GitHub → Actions → Usage alerts.
- The workflow runs only once it is on `main` (GitHub runs scheduled workflows from the default branch). After merging,
  run it once by hand: Actions → Usage alerts → Run workflow (tick "Also post the weekly summary now" to see one).

## Levels

| Level | When |
| --- | --- |
| Notice | 60% of a limit or more; or a monthly figure on course for 80% by month end; or a Cloudflare figure that cannot be read |
| Warning | 80% or more; or a monthly figure on course to pass the limit before the month ends |
| Urgent | 90% or more, or the limit reached within 14 days at the current growth |

"Growth" is a straight line through the last 7 full days (UTC). Daily limits are judged on the last full day (today's
part-day is left out); monthly ones on the month so far plus the trend to the end of the month; stored amounts on the
latest reading. A daily limit resets at 00:00 UTC, a monthly one on the 1st.

## What is watched

Figures from memory of the providers' pricing pages. On 2026-11-23 those pages (developers.cloudflare.com, resend.com)
could not be opened from the build container, so **check them before spending money** and correct
`tools/usage/limits.mjs` (and its `CHECKED` date) if anything moved.

The account is on **Workers Paid** ($5 a month, confirmed by the owner in December 2026), so the check uses the paid
allowances. Paid allowances are counted by the month and going over them is billed, not refused.

### On the Workers Free plan (used only when the variable `CF_WORKERS_PLAN` is `free`)

| What | Free allowance | What happens over it | Next step and cost | Source |
| --- | --- | --- | --- | --- |
| Worker requests, whole Cloudflare account | 100,000 a day | /api and /data requests fail until 00:00 UTC | Workers Paid, $5/month for the account: 10 million requests a month (about 330,000 a day), then $0.30 per million | developers.cloudflare.com/workers/platform/pricing |
| Worker CPU | 10 ms per request | that request fails | Workers Paid: up to 30 s per request; 30 million CPU ms a month, then $0.02 per million ms | developers.cloudflare.com/workers/platform/limits |
| Durable Object requests (groups, accounts, forecast history) | 100,000 a day | Durable Objects stop until 00:00 UTC | Workers Paid: 1 million a month, then $0.15 per million | developers.cloudflare.com/durable-objects/platform/pricing |
| Durable Object duration | 13,000 GB-s a day | as above | Workers Paid: 400,000 GB-s a month, then $12.50 per million GB-s | same |
| Durable Object rows read / written | 5 million / 100,000 a day | as above | Workers Paid: 25 billion / 50 million a month | same |
| Durable Object stored data | 5 GB | writes fail | Workers Paid: 5 GB-month, then $0.20 per GB-month | same |

### On either plan

| What | Free allowance | Over it | Source |
| --- | --- | --- | --- |
| R2 map storage, all buckets | 10 GB-month | billed $0.015 per GB-month | developers.cloudflare.com/r2/pricing |
| R2 Class A (writes, lists) | 1 million a month | billed $4.50 per million | same |
| R2 Class B (reads) | 10 million a month | billed $0.36 per million | same |
| Sign-in emails (Resend) | 3,000 a month, 100 a day | refused; Resend Pro $20/month gives 50,000 a month and no daily limit | resend.com/pricing |
| Backup sign-in emails (Brevo, #625) | 300 a day | refused; only used when Resend refuses or cannot be reached, so both have to run out before a sign-in email is lost. Brevo's paid plans: brevo.com/pricing (not checked live) | brevo.com/pricing |

R2 has no plan to upgrade: past the free amount it keeps working and bills the card on the Cloudflare account.

### Considered and not limited

- **Static files** (the app's own pages, scripts, icons): served without running the Worker, free and unlimited. Only
  `/api/*`, `/data/*`, `/get/*`, `/mountains/*` and `/sitemap.xml` run the Worker (`run_worker_first` in `wrangler.assets.jsonc`), so only those count.
- **Outside requests** (weather from NWS and MET Norway, resort status): not billed; the free plan allows 50 per
  incoming request and the app makes one or two, or up to 35 for a map layer's grid. The Worker's own count (below) shows how many a day.
- **KV**: not used. **GitHub Actions**: the repository is public, so minutes cost nothing (macOS runners included).
- **Paddle**: no plan limits (5% + 50 cents a sale). **TestFlight / Apple**: not needed.

### Worth knowing (first real reading, 2026-11-23)

- The free 100,000 Worker requests a day are shared by **every Worker in the Cloudflare account**. The account also
  runs other Workers (the preview and other projects); on 22 November it served 5,620 requests in all, of which the
  `skiwithme` Worker made 2,650. The check counts the whole account and names the app's share.
  Since #426 the preview also has its own accounts and groups: they use the same daily Durable Object limits, and its
  sign-in emails count toward Resend's 100 a day. A few testers are far below both; never run a load test there.
- R2 reads were about 30,000 a day on 22 and 23 November, mostly from map uploads and every Deploy and Checks run
  pulling all maps (probably: the app's Worker served only about 2,600 requests a day), not from phones. 61,700 so far this month against 10 million.
- R2 storage: 0.27 GB of 10 GB.
- The app's Worker used up to 60-96 ms of CPU at the 99th percentile on 21-23 November, above the free plan's 10 ms,
  yet no request was stopped for CPU. The account has since moved to Workers Paid (up to 30 s per request).

### What a group costs (first full day, 2026-12-30)

One group with up to five phones, out from about 8 AM to 8 PM Eastern, kept its Durable Object awake 33,000 seconds:
4,246 GB-s, about 5 cents beyond the included 400,000 GB-s a month. Cloudflare does not bill an object that is idle and
able to sleep, but a pending `setTimeout` prevents that, and the room had one pending almost all day (the write of
positions, up to 60 seconds away). Since then positions between two writes are kept with each phone's connection and no
such timer is set (`GroupRoom.saveSoon` in `worker/index.js`). **Never add a long timer to a Durable Object.** After the
next release compare the active time of the namespace GroupRoom (`durableObjectsPeriodicGroups`) with that day.

## Reading an alert

Each limit gets one sentence, for example:

> Worker requests (whole Cloudflare account) reached 72,000 requests a day (72% of the free 100,000 requests). At
> this growth you reach the limit in about 10 days. Next step: Move the Cloudflare account to the Workers Paid plan: $5
> a month for the whole account. Cloudflare dashboard > Workers & Pages > Plans …

The table under it lists every limit with the amount used, the change per day over the last week and the days until
70% and 90%. "Not measured" lists figures that could not be read and why.

## One-time steps for the owner

1. **Token permission (needed).** The workflow uses the existing GitHub secret `CLOUDFLARE_API_TOKEN`. It needs
   permission to read analytics. In this session the environment's Cloudflare token could read every figure, but the
   GitHub secret may be a different token. If the first alert says "Cloudflare refused the analytics read":
   1. Cloudflare dashboard → the person icon top right → **My Profile** → **API Tokens**.
   2. Find the token used by GitHub (the one the Deploy workflow uses) → **⋯** → **Edit**.
   3. Under **Permissions**, **+ Add more**: choose **Account**, then **Account Analytics**, then **Read**.
   4. **Continue to summary** → **Update token**. The token's value does not change, so nothing in GitHub changes.
2. **Which Workers plan.** Nothing to do: the check assumes Workers Paid. If the account ever goes back to the free plan, set
   the repository variable `CF_WORKERS_PLAN` = `free` (GitHub → Settings → Secrets and variables → Actions → **Variables**).
3. **The Worker's own count (optional).** Needed for the Resend email figures and the app's own daily counts. Choose a
   long random password yourself (a password manager can make one; never paste it in a chat), then:
   - on the Worker: `npx wrangler secret put USAGE_SECRET -c wrangler.assets.jsonc` (it asks for the value), or
     Cloudflare dashboard → Workers & Pages → skiwithme → Settings → Variables and secrets → Add → type Secret, name
     `USAGE_SECRET`;
   - in GitHub, the same value: Settings → Environments → `production` → Add environment secret, name `USAGE_SECRET`.
4. **Email as well as GitHub (optional).** GitHub already emails the owners. To also get the alert at
   hello@builtbyroger.app (which the owner forwards to their own inbox), set the repository variable `USAGE_EMAIL` =
   `on` (step 3 above must be done too: the workflow uses the secret). Nothing else to set up: the Worker sends it
   through the sign-in Resend account, like the daily map-report email (to `USAGE_MAIL_TO`, or else
   `REPORT_DIGEST_TO`). It goes out when the alert opens or gets worse.

## The Worker's own count

`worker/usage.js` counts, per UTC day: map files served, directions data, weather and resort-status requests, groups
created and group connections, other /api requests, and the outside requests made to weather sources, resort feeds and
Resend. Counts wait in memory and are written to the existing Accounts Durable Object (`usage` table, kept 60 days) at
most once a minute per running copy of the Worker, so the count adds very few Durable Object requests. A copy that is
shut down loses up to a minute of counts; it is a guide next to Cloudflare's figures, not a bill.

- Weather requests include the map layer's grid (`/api/snowmap/<id>`): opened for a mountain nobody looked at in the last hour, it
  makes up to 35 outside requests (`docs/FORECAST_SOURCES.md`, "The grid round one mountain"), so `out:weather` can rise faster than `req:weather`.
- `GET /api/admin/usage?days=35` with header `x-admin-key: <USAGE_SECRET>`: `{days: {date: {counter: n}}}`.
- `POST /api/admin/usage/mail` with the same header and `{subject, text}`: sends the email (step 4).
- Both answer 404 while `USAGE_SECRET` is not set, and 401 for a wrong key.
- The counters `get:<source>` are taps on the marketing links (`docs/MARKETING_LINKS.md`); the report shows them as a
  table "Marketing links: taps per source" (yesterday and the last 7 days).

## Failures: purchases, emails, Google Play (#316)

Paths where money or sign-in is at stake count their failures too, and the daily check turns any failure into a
**Warning** on the `usage-alert` issue (with a "Failures yesterday" section saying where to look). The issue closes on
the first day with no failure. This needs step 3 above (`USAGE_SECRET`): without it the check cannot see the counts.

| Counter | Counted when | Log line to search for |
| --- | --- | --- |
| `err:paddle` | a Paddle purchase message is refused (Paddle's address list unavailable, a bad signature, an unreadable body) or names a price missing from `PADDLE_PRICES` | `paddle failed` |
| `paddle:refused-ip` (no alert) | a message from an address that is not Paddle's: anyone on the internet can send these, so they are only counted, shown in the daily table | `paddle failed` with `address not allowed` |
| `err:resend` | Resend refuses or cannot be reached for a sign-in email, a new-device notice or a renewal reminder | `resend failed` (HTTP status, Resend's error name and message) |
| `err:brevo` | the backup sender (Brevo) refuses or cannot be reached after Resend refused (#625); each email it sends is counted as `out:brevo` | `brevo failed` |
| `err:google` | Google refuses to confirm a Play purchase, the daily retry cannot ask Google, or a purchase's three days pass unconfirmed | `google failed` |
| `err:digest` | the daily map-report email job fails | `digest failed` |
| `no:digest` | the daily map-report job finished on an earlier day but not yesterday, so its last run was over 36 hours before the check (`ok:digest` counts each finished run, sent or not) | Cron Triggers around 11:23 UTC |

- Log lines carry the reason, an HTTP status, a provider's error name, price ids or a plan, never an email address,
  sign-in code, purchase token, position or network address (an address inside a provider's message is replaced by
  `[address]`). Logs: Cloudflare dashboard → Workers & Pages → skiwithme → Logs.
- A purchase with an unknown price is answered 500 and **not recorded**, so Paddle sends it again (Paddle retries
  failed deliveries for a while) and it is applied once the price is added to `PADDLE_PRICES`. Paddle also shows it as
  failing under Developer tools → Notifications, where it can be replayed.
- Keep retired Paddle price ids in `PADDLE_PRICES`: a renewal or cancellation for a subscriber still on an old price
  would otherwise be answered 500 and raise this alert every day.
- A Google Play purchase whose confirmation fails is kept in the Accounts store (`google_unconfirmed`: purchase
  token, plan, Google's deadline) and the daily job (11:23 UTC) asks Google again until it is confirmed, Google no
  longer lists it, or three days from the purchase pass (Google then refunds it, and `err:google` says so). The app sending the purchase again also confirms it. The daily job asks about at most 20 a day (two
  outside requests each; the Workers Free plan allows about 50 per scheduled run).
- Failures that only a real Paddle message, Google or the daily job can cause (an unknown price or unreadable body after a good signature, a Google confirmation, the daily jobs, a Resend refusal other than "too many requests") are written to the store at once, so a Worker copy that shuts down does not lose them. Failures anyone could set off with a request (refusals before the signature check, Resend's "too many requests" or no answer for a sign-in email) go with the ordinary count, written at most once a minute, so junk requests cannot cause one storage write each.
- Not added: the failure counts in the daily map-report email (the usage-alert issue already emails the owners).

## Files

| File | What |
| --- | --- |
| `tools/usage/limits.mjs` | The limits, sources, next steps and costs. Change figures here. |
| `tools/usage/assess.mjs` | Trend, days until 70/90/100%, levels, the advice sentences and the report (no network) |
| `tools/usage/collect.mjs` | Reads Cloudflare's GraphQL Analytics API and the Worker's own count |
| `tools/usage/github.mjs` | Opens, updates and closes the alert issue; the weekly comment |
| `tools/usage/run.mjs` | The command the workflow runs |
| `worker/usage.js` | The Worker's own count and the admin endpoints |
| `tests/usage.test.js` | Tests with made-up usage |

Run it by hand (prints the report, changes nothing):

```
node tools/usage/run.mjs                               # real figures; in a Claude container add NODE_USE_ENV_PROXY=1
node tools/usage/run.mjs --fake data.json --today 2026-11-23 --plan paid
```

Cloudflare datasets used: `workersInvocationsAdaptive` (requests, CPU, status), `durableObjectsInvocationsAdaptiveGroups`,
`durableObjectsPeriodicGroups` (active time → GB-s at 128 MB, rows, WebSocket messages billed 20 to 1),
`durableObjectsSqlStorageGroups`, `r2OperationsAdaptiveGroups` (Class A/B by operation), `r2StorageAdaptiveGroups`.

## Not checked

- The prices and allowances were not re-read from the providers' pages (blocked from the container): from memory.
- Whether the GitHub secret token has Account Analytics: Read (the environment's token does).
- The GitHub issue steps ran only against a stand-in for GitHub in the tests, not the real repository.
- The email path ran only in tests with a stand-in for Resend.
- The failure counts (#316) ran only in tests with stand-ins for Paddle, Resend and Google, not against the real services.
- The account's Workers plan: the token cannot read billing, so this rests on the owner's word.
