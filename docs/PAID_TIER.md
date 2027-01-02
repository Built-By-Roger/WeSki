# SkiWithMe Pass: the paid tier

Written 2026-11-20. The switch `PAYWALL` is `"on"` in both wrangler configs since the Paddle go-live switch (#165), with
`PADDLE_ENV` "production" in `wrangler.assets.jsonc`, so everything below is enforced. With it `"off"`, everything is free
and the pass screen says "free during the preview".

## Free and paid

Changed by both owners on 2026-12-29 (issue #1012): creating groups, every saved ski day and a 6-day forecast became free.
Before that (owner, 2026-11-23, #115) they were behind the pass.

Changed by the owner on 2026-12-31: directions became free for everyone, anywhere on the mountain and without an account;
the pass keeps their voice. Costumes need the skier's own pass always; before, everyone in a group could wear one.

| Free (everyone; an account only where it says so) | SkiWithMe Pass |
| --- | --- |
| 3D map of every mountain; the map you open stays on the phone that day, even with no signal | Spoken directions anywhere on the mountain. Without a pass of your own: in a group whose creator has one, to a friend and to the meeting point |
| Directions to any run, lift, place, pin, friend or meeting point: the route, the steps, distance and time, every warning on the screen, rerouting | |
| Your position and the run you are on | The full Forecast: all your mountains in one calendar, the days up to the 15th (estimated scores after the week), sorting by day |
| Search, legend, mountain weather (the weather sheet: now, today and 7 days) | "Download for offline": whole mountains stored ahead of time, list with sizes, delete |
| Ski forecast: 6 days (today and the next 5) for any mountain, one after another through the search | Costumes, hats, eyes and back items for your rider ("No goggles" is free), in a group too |
| Creating a group (needs an account, no pass), joining one (no account), sharing locations | |
| Group meeting points | Powder alerts: a line about fresh snow when the app is opened, and where the browser and the server can do it a message the evening before; the pass screen says only what works where it is shown (`docs/POWDER_ALERTS.md`) |
| Tracking and saving every ski day (automatic), with all stats and replays | |
| Emergency (SOS) sheet, offline | |
| Official avalanche danger level where we may show it, and the link to a resort's webcams (#1055) | |
| Report a map mistake, map help | |

Why this split: the free map, groups and saved days are what people tell friends about, and the closest competitor gives
friends and saved days away. The voice, offline maps and planning a trip are what a skier pays for.

How each gate behaves without a pass (rules in `src/passrules.js`, tested in `tests/passrules.test.js`):
- **Forecast** (`src/forecast/ui.js` `sheetTaste`, `paidAction`): one mountain at a time (the one chosen with "Change
  mountain", else the one you are at, else the first on your list), with `FREE_FORECAST_DAYS` day cards that open the day
  view. Later days, a list or calendar of several mountains (Add, Keep on my list), and sorting open the
  pop-up (`upsell('forecast')`). The rest of the list is kept for when a pass arrives. Most mountains have 7 forecast
  days (Swiss ones up to 9), so "the later days" are usually one day.
- **Groups** (`create-group` in `src/main.js`, `createGroup` in `worker/index.js`): no pass, but an account. Signed out,
  the pass screen opens at its sign-in card (`askAccount`) and comes back to the Group panel after signing in.
- **Directions** (`needRouter`, `startNav` in `src/main.js`): no gate, in or out of a group.
- **Voice** (`voiceOpen` in `src/passrules.js`; `voiceOn`, `switchVoice`, `askGroupVoice` in `src/main.js`): directions start
  silently, with no pop-up. The voice button in the directions banner and the switch in More and Route preferences carry
  the Pass badge and open `upsell('voice')`. The switch a skier left on is kept, and speaks again when a pass comes.
  On the way to a friend or the meeting point a phone without a pass asks the server once, as the directions start (and
  again when the voice button is tapped), whether the group's creator has a pass; with no answer the voice stays off.
  Everything the voice warns about is on the screen for everyone: terrain above the limit, no way on, steep walks (in
  the list of steps), rerouting. A screen reader still reads the steps and the warnings aloud.
- **Costumes** (`shownLook` in `src/look.js`, `myAvatar`, `sentProfile`, `lookChanged` in `src/main.js`): without a pass the
  basic rider shows, on the phone and to the group. The saved costume is kept and comes back, for the group too, as soon
  as a pass does.
- **Saved days:** no gate. Every day, its stats and its replay open for everyone.
- **Offline maps** (`downloadMountain`, `tidyMaps`, `offlineBlock`, `offlineListCard` in `src/main.js`): the service
  worker keeps every map file it loads, as before. A saved file opens from the phone; at most every six hours
  (`REVALIDATE_MS` in `public/sw.js`) the worker asks the server whether it changed (a "not modified" answer, by the
  file's ETag) and downloads it only if it did; never in the phone's data-saver mode; a file the phone has no room
  for is simply not saved (#319). The phone notes the day each mountain was opened
  (`prefs openedMaps`) and when (`prefs recentMaps`). With a pass, at start-up, the downloads and the five mountains
  opened last (`KEEP_RECENT` in `src/passrules.js`) stay and other saved maps are deleted. With no pass, at start-up and only once the server has answered (`acct.passKnown()`: never
  while offline, on a failed request, or while "Simulate free tier" is on), map files of mountains opened on an
  earlier day are deleted from the `weski-map` cache; the map opened today is never touched. "Download for offline"
  (in the start screen's mountain card and in More) needs a pass and stores the app, `resort.json`, both terrain
  grids, the tree-cover file and `graph.json`. More lists the downloaded
  mountains (`prefs offlineMaps`, size, date, Delete) and the storage the site uses (`navigator.storage.estimate`).
  The SOS numbers are bundled in the app, so they work offline for everyone.

"Simulate free tier" (Appearance & advanced) shows every gate above while `PAYWALL` is off. It never deletes anything.

## Plans and prices

| Plan | Price | Length | Notes |
| --- | --- | --- | --- |
| Day Pass | $1.99 | 24 hours from purchase* | one-time |
| Week Pass | $3.99 | 7 days from purchase* | one-time, the ski-trip pass |
| Season Pass | $15.99 / year | one year, renews | the main plan |
| Crew Season Pass | $29.99 / year | one year, renews | buyer plus 5 friends' emails (6 people) |
| Free day | $0 | 24 hours | once per email address (below) |

Free day limits (#227, `startTrial` in `worker/stores.js`): one per account; one per email address however it is
written (`trialEmail` in `worker/accounts.js`: `name+anything@x` counts as `name@x`, and Gmail addresses ignore dots,
`googlemail.com` = `gmail.com`), also after the account is deleted (#599: a one-way code of the address is kept for
`TRIAL_GONE_DAYS`, 2 years). There is no limit per network (owner, 2026-12-18): people sharing a lodge's Wi-Fi or a
home connection each get their own free day. Someone making new email addresses can get more free days, each on a new
account without the others' ski history; the owner accepted that. Throwaway email domains are not blocked. The terms
(section 5) say the same since 2027-01-01: one free day per email address, no limit per network.

\* Passes add up (owner, 2026-11-24): a Day or Week Pass bought while one of the account's Day or Week Passes runs starts
when that one ends (`applyPurchase` in `worker/stores.js`), and the pass sheet says when. While a yearly pass is on (own
Season or Crew, a crew seat, the owner pass) the Day and Week buttons are not shown (`planChoices` in `src/passrules.js`).
A website Season Pass shows "Upgrade" on the Crew Pass: `POST /api/pass/upgrade` asks Paddle to switch the same
subscription to the Crew price, charging the difference for the rest of the year at once (`prorated_immediately`;
nothing changes if the payment fails); Paddle's `subscription.updated` webhook then records it as Crew. This needs the
Cloudflare secret `PADDLE_API_KEY` (Paddle → Developer tools → Authentication → API key with permission to write
subscriptions); without it the button says to write to us. A Season Pass bought in the iPhone app is upgraded there
(Apple prorates within the "SkiWithMe Pass" group), so no button. Day or Week time is never credited toward a yearly pass.

Set by both owners on 2026-12-29 (before, from 2026-11-23: $2.99, $5.99, $24.99, and $44.99 for 4 people) and may still change. No monthly plan: skiing
is seasonal.

Competitors (checked 2026-11-21 and 2026-11-23): **Slopes** made its free tier much wider on 2026-11-10: tracking,
friends, unlimited saved days and weather are free. Slopes Plus is $34.99 a year (family $59.99, up to 6) and adds the
3D and 2D maps, offline maps and replays; a single day pass is $3.99, 7 day passes $11.99. **Ski Tracks**: $4.99 a week
or $49.99 a year (from a competitor's comparison page, 2026-11-12). Where we stand, against those figures (not checked
again since): Season $15.99 is 54% under Slopes Plus and 68% under Ski Tracks' year; Crew $29.99 for 6 is half of
Slopes' family plan (also up to 6); Day $1.99 is half of Slopes' day pass and Week $3.99 is 67% under its 7 day passes.
Like Slopes, friends and saved days are free here; unlike Slopes, so are our 3D map and replays. Directions (free
since 2026-12-31) and the ski-score forecast have no Slopes equivalent.

Paddle takes 5% + 50 cents: about 30% of a $1.99 sale, 18% of $3.99, 8% of $15.99 and 7% of $29.99, and it asks for
custom terms on prices under $10, so confirm with Paddle before launch.

### Changing a price

The prices, and how many people a Crew Pass covers (`seats`), live in one place: `PLANS` in `worker/accounts.js`. The
pass sheet, its crew email fields and the pop-up read them from `/api/config`. Then:
1. Change the number in `PLANS` and run `npm test`: `tests/prices.test.js` fails and names every page and document that
   still shows the old number (`public/about.html`, this file's table, `docs/PAYMENTS_SETUP.md`, `docs/STORE_RELEASE.md`).
   Fix those. The terms (section 5) state the number of crew members and of free forecast days, also tested: a change there needs
   a new `TERMS_V` and `python3 tools/eula_text.py`.
2. Change the price in Paddle so the checkout charges the same. In the Paddle dashboard (sandbox first, then the live
   account): Catalog → Products → open the product (Day Pass, Week Pass, Season Pass, Crew Season Pass) → its price →
   Edit → set the new amount in USD (and the yearly billing period for Season and Crew) → Save. Editing the existing
   price keeps its price id, so nothing else changes. If Paddle does not allow editing it, add a new price on the same
   product instead, archive the old one, and send the new price id (it is not secret): it goes into `PADDLE_PRICES`
   in `wrangler.assets.jsonc`. Existing yearly subscribers keep the price they signed up at unless Paddle is told
   otherwise. Keep the old price id in `PADDLE_PRICES` too: a renewal or cancellation for a subscriber still on
   it would otherwise be answered 500 and raise the usage alert every day (`docs/USAGE_ALERTS.md`).
3. Change the same prices in App Store Connect and the Play Console (`docs/PAYMENTS_SETUP.md` part D,
   `docs/STORE_RELEASE.md`), at the time of the release that carries the new `PLANS`: the app shows the stores' own prices.
4. Check with a sandbox purchase that the checkout shows the new amount.

## Terms agreement

`showConsent` in `src/main.js`: a full screen before anything else (no close button, box must be ticked) until agreed.
The phone keeps `prefs consent {v, at}`; it asks again when `TERMS_V` changes (keep it equal to the legal pages' date
when the terms change), after 365 days, or when the record is missing. Signed-in accounts get a server record
(`consents` table, `POST /api/consent`, synced by `acct.syncConsent`), shown in `/api/me` as `terms`.

## How the pass is enforced (and what cannot be)

- **Server-enforced (cannot be bypassed by editing the app):**
  - Creating groups needs no pass (since 2026-12-29) but still an account (`POST /api/groups` returns 401 signed out):
    the limits below are counted per account, and the account's pass decides whether the group has the voice. An account can have 3 groups going that it created
    (`GROUPS_PER_ACCOUNT`; a 4th gets 409) and create 10 a day (`GROUPS_PER_DAY`; 429); one network can create 60 an hour
    (429). A group that ends gives its place back by a message to `Accounts`; before refusing a 4th, the server also
    asks the three groups themselves, so a lost message never keeps a place (the room also sends it again every hour). A group with nobody in it for 10 minutes
    (members away for 3 hours do not count) is ended then. The app says "You have made several groups already" for both.
  - Does a group's creator have a pass? `GET /api/groups/voice/<mountain>` with the headers `x-group: <group code>` and
    `x-member: <member id>` (not in the address, which logs can record) answers `{voice: true}` when that member id is in
    that group, the group is on that mountain and its creator has a pass (`GroupRoom.isMember`). The group stores when
    the pass ends and asks `Accounts` again then, and at least once a day (`PASS_CHECK_MS`), so a renewal, an upgrade,
    a refund or a deleted account counts. Once the creator has no pass, members' directions
    go on without the voice, which returns if the pass is renewed. Owner
    accounts have no end; a free day counts as a pass. A group with no record of its creator's pass has the voice for 7 days from its
    first request (`OLD_GROUP_PASS_MS`).
  - The pass itself: only Paddle's signed webhook (`/api/paddle/webhook`, HMAC-SHA256 over `ts:body`, 5-minute replay
    window, each event applied once) creates purchases. The phone never tells the server it has paid.
  - Paddle's messages can arrive out of order and are sent again after a failure (#208). Each purchase row keeps the
    time of the Paddle event behind it (`at`); a subscription message older than the one recorded is ignored, so a late
    "active" cannot bring back a cancelled pass. A Day or Week Pass is recorded once and never moved by a repeat.
  - Refunds and chargebacks (#208): `adjustment.created` / `adjustment.updated` that Paddle has approved, for a full
    refund or a chargeback, end that Day or Week Pass at the time of the refund (`refundFromEvent`, `applyRefund`);
    passes queued behind it move up by the time taken away. A partial refund leaves the pass. A refund that arrives
    before its purchase is remembered, so the purchase is recorded as refunded. Subscriptions are not ended by an
    adjustment; cancelling one in Paddle sends `subscription.canceled`, which ends it. **Owner's step when refunding a Season or Crew
    pass bought on the website:** in Paddle, refund the payment, then also open its subscription and cancel it **immediately** (not "at
    the end of the billing period"). The refund alone leaves the pass running, and our refund policy says that a refunded pass ends. A reversed chargeback does not give the pass back
    by itself; an owner can grant it again (for example through `COMP_EMAILS` or a new purchase).
- **Free, nothing to enforce:** directions data. The build still moves each resort's routing graph out of `resort.json` into
  `graph.json` (`vite.config.js`), and the Worker serves it to everyone. App versions from before 2026-12-31 ask for it as
  before and get it; they still show their own pass pop-up for directions until they are updated.
- **Phone-only (soft):** the voice (the phone's own speech), costumes, the full Forecast (weather and scores come from free
  sources through our server, and the weather sheet stays free anyway), and the "Download for offline" button. The
  data is already on the phone or public; a determined person could edit the app to get round them. That is acceptable:
  the paid value is the convenience. Removing yesterday's maps happens only once the
  server has answered, so a phone that stays offline keeps what it has until it is next online.
- **Honest limits:** OpenStreetMap's licence (ODbL) also means the derived map database must be offered on request
  (`/legal/credits.html` says so). The paid value is the working, checked, up-to-date service, not secret data.

The phone side is `src/account.js` and the `pass` sheet in `src/main.js`. `public/sw.js` fetches `graph.json` from the
network first and uses its copy only with no signal. Accounts live in the Durable Object `Accounts` (one, SQLite); reports and map-help counts in
`ResortLog` (one per resort), both in `worker/stores.js` (migration tag v2).

Sign-in: email with a 6-digit code (also a link, for browsers). The code is needed because on iPhone a link in an
email opens Safari, which does not share sign-ins with the app added to the home screen. Limits: 3 emails per address
per hour, 6 per address and network per day and 30 per address per day, 90 for owner addresses (`SIGN_IN_MAILS`), 20 per network per hour, 5 wrong codes end a code, 10 wrong codes per address per day, 30 code
tries per network per hour. Sessions are a random
256-bit cookie (`sw_session`, HttpOnly, Secure, SameSite=Lax); only its SHA-256 is stored; 180
days unused signs out.
The emailed link (`/api/auth/finish?t=`) opens a page naming the account ("You will be signed in as ...") with a
Sign in button; only the button's POST uses up the link and signs in (#228, 2026-11-30). So an email scanner opening
the link no longer burns it, and nobody is signed in to another person's account by a link they were sent without
seeing whose account it is.

Settings follow the account (#488, owner 2026-12-15): while signed in, the rider look, display name, language, units,
the other on-screen settings and the data-sharing choices are saved with the account (`GET`/`POST /api/settings`, the
`settings` table in `Accounts`, `src/settingsync.js`) and taken on sign-in on another device; newest wins. Saved ski days
and location stay on the phone. What is kept and why: "Accounts and payments" in `docs/PRIVACY_DATA.md`.

Account sharing (owner, 2026-11-24, issue #134). Sign-in stays an emailed code, not a password: a password can be
passed on once and works for ever, while every new sign-in with a code needs the owner to forward a fresh code.
- **2 devices per account** (`MAX_SESSIONS` in `worker/accounts.js`). Signing in on a third signs out the device used
  longest ago. The pass sheet lists the devices signed in ("Signed in on: iPhone (this device), Mac").
- **New sign-in email.** Every sign-in to an account that already existed emails the owner the kind of device
  (`deviceName`, from the browser's User-Agent) and a "Sign out everywhere" link (`/api/auth/revoke?t=`, 7 days, once,
  only its hash stored). The link opens a page with a button; only the button's POST signs out, so an email scanner
  opening the link does nothing. The first sign-in, which creates the account, sends no notice.
- **Sign out of all devices** in the pass sheet (`POST /api/auth/signout-all`).
- **One purchase, one account.** A purchase record never moves to another account: a later payment event naming a
  different account for the same purchase is ignored (`applyPurchase`). Needed for Apple purchases (#118).
- The pass pop-up points groups at the Crew Season Pass (6 people).
- Not done on purpose: blocking by location or device fingerprint, which locks out paying customers by mistake. All POSTs except the webhook must come from the app's own origin.

Deleting an account (More → SkiWithMe Pass → Delete my account, `POST /api/account/delete`, #209):
- A website (Paddle) Season or Crew subscription that could still charge (status active, trialing, past_due or paused)
  is cancelled first through Paddle's API, at once (`cancelPaddleSub` in `worker/paddleapi.js`, needs
  `PADDLE_API_KEY`). One Paddle already cancelled counts as done. If Paddle cannot be reached, or the key is missing,
  the account is not deleted and stays signed in; the phone says it could not delete, and the person can try again.
- Then the account, its sessions, "sign out everywhere" links, purchases, crew, consents, saved settings (#488) and
  pending sign-in codes are deleted. A Paddle message that arrives later for the deleted account (for example the cancellation itself) is ignored.
- An App Store subscription cannot be cancelled by our server: only the person can, in the iPhone's settings
  (Settings → Apple Account → Subscriptions).

Server pieces: `worker/accounts.js` (pure logic, tested in `tests/accounts.test.js`), `worker/stores.js` (`Accounts`
Durable Object, SQLite), `worker/index.js` (routes). Phone: `src/account.js`, the `pass` sheet in `src/main.js`.

### Apple in-app purchases (iPhone app, #118, built 2026-11-25)

- Inside the iPhone app every pass is bought through Apple; Paddle's checkout cannot open there (`ios-beta/prepare.mjs`
  makes `checkout` throw). Products `app.builtbyroger.skiwithme.{day,week,season,crew}`: Day and Week non-renewing,
  Season and Crew auto-renewing yearly in the group "SkiWithMe Pass" (Crew above Season). Plugin `@capgo/native-purchases`
  (StoreKit 2) in `ios-beta/package.json`; `ios-beta/native.js` exposes `window.SkiWithMeStore` {prices, buy, restore,
  manage}, which `src/account.js` (`nativeStore`, `buyApple`, `restoreApple`) and the pass sheet use. On the web it is
  absent and nothing changes.
- Each account has an App Store token (`apple_token`, a random UUID, in `/api/me` as `appleToken`), passed to Apple as
  `appAccountToken`, so Apple's messages name the account. Buying needs a signed-in account (as on the web).
- The app sends Apple's signed transaction to `POST /api/apple/transaction` after buying or restoring; Apple sends App
  Store Server Notifications v2 to `POST /api/apple/notifications` (renewals, upgrade to Crew, expiry, refunds). Both are
  checked by `worker/apple.js`: the x5c chain must end at Apple Root CA - G3 (SHA-256 fingerprint pinned), each certificate
  signed by the next, Apple's marker extensions on the intermediate and leaf, dates valid at signing, ES256 signature, bundle
  id and (in production) the app's Apple ID 6837861984. Sandbox transactions are accepted too: App Review and TestFlight
  buy in Apple's sandbox, against this same server. No Apple key or secret is needed.
- Test purchases are not real passes (#225). Anything not from Apple's Production environment (TestFlight, Xcode, App
  Review, all free) lasts one hour from its purchase (`SANDBOX_PASS_MS` in `worker/apple.js`): enough to check that
  buying works, too short to use as a free pass. The Worker setting `APPLE_ALLOW_SANDBOX` (in both wrangler configs,
  normally `"off"`) set to `"on"` gives test purchases their full length, for an App Review round that needs it; switch
  it back after approval (`docs/PAYMENTS_SETUP.md` D8). Passes already recorded are not changed by flipping it.
- Records (`applyApple` in `worker/stores.js`): `apple:<transactionId>` for a Day or Week Pass (adds up like the web);
  `apple:<originalTransactionId>` for a subscription's whole life (its end only moves forward, so late messages cannot
  shorten it; an upgrade turns it into Crew); a refund or revocation ends it. A purchase made for another account's token
  is refused (409 `other_account`); one with no or an unknown token joins the signed-in account unless another account has
  it. In the app the Apple Season Pass shows Upgrade (buys Crew through Apple, which prorates); a website Season Pass shows
  no button there.
- The pass sheet in the app shows Apple's prices (StoreKit `priceString`), the renewal wording Apple requires, Restore
  purchases and Manage subscription. Terms §4 and §4a, the refund policy and the privacy policy cover Apple (2026-11-25,
  `TERMS_V` bumped).
- Not checked yet: anything on a real iPhone (needs a TestFlight build and the Paid Apps Agreement active); signing in
  inside the app (the session cookie goes through Capacitor's native requests).

### Google Play purchases (Android app, #265, built 2026-12-01)

- Inside the Android app every pass is bought through Google Play; Paddle's checkout cannot open there. Buy buttons
  show only once the server has its Google key (`googlePlay` in `/api/config`); until then the pass screen says passes
  cannot be bought in the Android app yet.
- Play Console products: `day_pass`, `week_pass` (one-time products), `season_pass`, `crew_season_pass`
  (subscriptions, each with one base plan called `yearly`). The ids are in `worker/google.js` (`GOOGLE_PRODUCT`) and
  `ios-beta/native.js` (`PLAY`, `PLAY_BASE_PLAN`); change both together.
- Google signs nothing the phone can pass on as proof. The app sends `{plan, token}` to `POST /api/google/purchase`;
  the server asks the Google Play Developer API what the token is worth (`worker/google.js`, `lookUp`) and only that
  answer counts. It needs the Cloudflare secret `GOOGLE_PLAY_KEY`: the JSON key of a Google service account that the
  owner invited in the Play Console with "View financial data" and "Manage orders and subscriptions".
- The server, not the phone, then tells Google the pass was delivered: Day and Week are consumed (so another can be
  bought), Season and Crew acknowledged. Google refunds by itself a purchase nobody confirmed within three days.
- The account: the app passes the account's `apple_token` to Google as the obfuscated account id, so a purchase made
  for one account is refused for another (same rule as Apple). Records: `google:<order id>` for Day and Week,
  `google:<hash of the purchase token>` for a subscription (one record for its whole life; the `sub` column holds
  `gplay:<token>` for the daily check and is never sent to the phone).
- Renewals and endings: no push messages from Google (they need a Google Cloud Pub/Sub topic). Instead the daily timer
  (`refreshGoogle` in `worker/index.js`, with the daily email) asks Google again about every Play subscription ending
  within two days or ended in the last 30, and Restore purchases in the app does the same at once.
- Test purchases (a licence tester's, or Google's reviewers') last one hour, like Apple's, unless `APPLE_ALLOW_SANDBOX`
  is "on" (the one switch covers both stores).
- Known gaps: no Season to Crew upgrade button in the Android app (cancel Season in Google Play, then buy Crew); a
  refund of a yearly pass is noticed only at the next check near its end date, not at once (Google's "voided
  purchases" list is not read yet); nothing has run on a real Android phone or against the real Google Play.

### Renewal reminder email (#118)

About 7 days before a yearly Season or Crew Season Pass bought on the website (Paddle) renews, the person gets one
email through the same Resend sender as the sign-in emails (English only): what renews, the date, the price (the recurring
amount Paddle reports on the subscription, in its currency, else the `PLANS` price; always "plus any applicable tax"), the
last day to cancel (the day before the UTC date) and how to cancel (the "Manage subscription" link in Paddle's receipt email; the app has no
Paddle customer-portal screen). It runs in the daily timer (`sendRenewalReminders` in `worker/accounts.js`, called from
`scheduled` in `worker/index.js`; `claimReminders` in `worker/stores.js` picks the passes).
- Sent once per account, renewal date and plan (an upgrade in the window gets its own): the `reminders` table is written before sending, so a second run (or a
  retry) never sends it again; if Resend refuses, the mark is removed and the next day's run tries again.
- Skipped: passes bought in the App Store or Google Play (Apple and Google send their own renewal notices and the pass
  is managed in the store), passes that will not renew (Paddle "cancel at period end", recorded as `cancelling`, or
  already cancelled), Day and Week Passes, owner accounts (`COMP_EMAILS`) and the store reviewers' account.
- Nothing is sent when `RESEND_API_KEY` or `MAIL_FROM` is missing. The reminder row is deleted with the account.
- Go-live order: deploy this before turning Paddle live. Subscriptions cancelled in Paddle before this deploy have
  `cancelling = 0` and would still get a reminder (a pause or cancel is recorded only from the next `subscription.*` message).
- The 7-day notice is the constant `REMINDER_DAYS` in `worker/accounts.js`. The owner should confirm it against US state
  auto-renewal rules and Paddle's own renewal notices before launch. Each run sends at most `REMINDER_CAP` (50), 600 ms apart.
- Not checked against real Paddle yet: the renewal price (`recurring_transaction_details.totals`, else the item's
  `unit_price`, stored only when there is no discount, no country override and the currencies match; otherwise the email
  uses the `PLANS` price) must be confirmed in the sandbox, as must `cancelling` is read from `scheduled_change.action` in Paddle's
  `subscription.updated` message; confirm with a sandbox cancellation before launch.

## Sign in with Apple and Google (#625, 2026-12-20)

One sign-in card everywhere (website, iPhone app, Android app): **Continue with Apple**, **Continue with Google**, then
**Use email instead** (the email code). Apple comes first and is the same size as Google (App Review 4.8). A button shows
only once its ids are set (`/api/config` `ways`), and in the iPhone app Google shows only when the app was built with
the same iPhone client (`googleIosBuilt` in `ios-beta/native.js`). With no ids, the card is the email form as before.
Owner setup: `docs/SIGN_IN_SETUP.md`.

- **Server** (`worker/signin.js`): checks each ID token's signature against Apple's or Google's published keys, the
  issuer, the audience (Apple: the Services ID and the app's bundle id; Google: the web and iPhone clients), expiry
  (60 s leeway), a confirmed email and a nonce our server handed out and has not seen before (`nonces`, 10 minutes).
- **Matching** (`providerSignIn` in `worker/stores.js`): the Apple or Google account number first; else an account with
  the same confirmed email opens (its pass and settings with it); else a new account. A new account made from an Apple
  Hide My Email address shows **Link an existing account** once: a code sent to the other account's email moves this
  sign-in there and removes the empty new account (refused if the new account already holds a pass or data).
- **Ways to sign in** (SkiWithMe Pass screen): lists Apple, Google and Email, adds one, removes one but never the last.
  Removing Email stops email codes for that account (an email asked for then explains how to sign in instead). Removing
  Apple, or deleting the account, also revokes our Apple connection (App Review 5.1.1(v)).
- **Website flow**: `/api/auth/web/<p>` goes to Apple or Google, which post back to `/api/auth/<p>/return`; a cookie set
  at the start ties the return to the same browser; the page then finishes with a single-use code (`?auth=`, 5 minutes).
  **iPhone app**: Apple's and Google's own sign-in (`@capgo/capacitor-social-login`), then `/api/auth/token`. **Android
  app**: Google through Credential Manager; Apple's web sign-in in a browser tab, back to `skiwithme://signin`.
- **Sessions**: a sign-in lasts until signing out, or 180 days without use. Every visit renews the cookie (`/api/me`),
  so someone who uses the app at least every six months stays signed in.
- **Email**: Resend first; when Resend refuses with "too many" (429), a server error, or cannot be reached, the same
  email goes through Brevo (`worker/mail.js`, `BREVO_API_KEY`). Nothing is sent without `RESEND_API_KEY` and `MAIL_FROM`.
  Cloudflare's own email sending was checked first: sending to any address needs the Workers Paid plan.

## What the owner must do before turning the paywall on

Step-by-step setup for Paddle (website) and Apple (iPhone app), with what to have ready: `docs/PAYMENTS_SETUP.md`
(2026-11-24: same prices on the website and in the iPhone app, yearly plans renew until cancelled, website and
app launch together).

1. (Done 2026-11-25) Built By Roger LLC, 78 Laning St, Apt 2-1A, Southington, CT 06489, and hello@builtbyroger.app
   are in the contact section of every legal page and the About page.
2. (Done 2026-11-20) The app is at https://skiwithme.builtbyroger.app; the website Paddle reviews is
   https://skiwithme.builtbyroger.app/about.
3. Resend (free up to 3,000 emails a month): create an account, verify the domain, create an API key. In Cloudflare
   (Workers → skiwithme → Settings → Variables and secrets) add secret `RESEND_API_KEY`, and tell Claude the sender
   address (for example `SkiWithMe <signin@yourdomain>`) for `MAIL_FROM`.
4. Paddle: create the account (it reviews the business and site). Create four products/prices matching the table
   (Season and Crew as yearly subscriptions). Create a notification destination for
   `https://<domain>/api/paddle/webhook` with the events `transaction.completed`, `subscription.created`,
   `subscription.updated`, `subscription.canceled`, `adjustment.created`, `adjustment.updated`. Put its secret in Cloudflare as `PADDLE_WEBHOOK_SECRET`. Send
   Claude the client-side token and the four price ids (these are not secret). Test in Paddle's sandbox first: the test site
   uses it ("Test site" in `docs/DEVELOPMENT_PROCESS.md`).
5. Have a lawyer read the terms and privacy policy once (optional but recommended; Claude drafted them; they are
   not legal advice). Decide the governing-law state.
6. The daily email of map-mistake reports needs nothing to set up: it uses the sign-in mail account (Resend, step 3)
   and goes to hello@builtbyroger.app. See `docs/MAP_REPORTS.md`.
7. Then Claude sets `PAYWALL` to `"on"`, `PADDLE_ENV` to `"production"`, and checks a real purchase end to end.

Weather: (Done 2026-11-21) the app uses the US National Weather Service and MET Norway, both allowed for commercial
use (MET Norway with the credit shown under the forecast); Open-Meteo is no longer used.

## Running costs and usage alerts

The app runs on free allowances (Cloudflare Workers Free, R2's free amount, Resend's free plan once sign-in is on). A
daily check warns before any of them runs out and says what to upgrade and what it costs: an issue labelled
`usage-alert` and a weekly summary. Read `docs/USAGE_ALERTS.md` (what is watched, the limits, the one-time steps for the
owner). The first upgrade to expect is the Workers Paid plan, $5 a month for the whole Cloudflare account.

## Owner (comp) accounts

`COMP_EMAILS` (Cloudflare secret, comma-separated emails) gives those accounts every paid feature with no end date
(`Accounts.isComp` in `worker/stores.js`; `/api/me` shows `pass.comp`). They can also add up to 5 crew emails, who
get the pass too. The emails stay out of the code and the repository.

## How it looks in the app

- Paid buttons stay visible to free users with a small "Pass" badge (`passBadge`); tapping one opens a short pop-up
  (`upsell(why)` in `src/main.js`: free day, See plans, Not now). Nothing would show if `PAYWALL` were switched off.
- Start screen: a "Sign in" button (account initial once signed in, teal ring with a pass) at the top right of the
  "Find your mountain" panel opens the pass sheet above the start screen (`renderAcctChip`, `#sheet.over-start`).
  Appearance & advanced has "Simulate free tier" (`acct.setSimFree`): the phone acts as if it had no pass, to try the
  badges and pop-up. The Paddle sandbox is used by the test site (prices and test token in `tools/preview/wrangler.jsonc`).
- Buy buttons show to everyone once Paddle is connected; without an account, Buy highlights the sign-in card
  ("Create your account or sign in") and opens checkout for that plan right after the code (`buyPlan`, `S.buyAfter`).
- Links to `/legal/*` and `/about` inside the app open in a viewer over the app (`openDoc`, `#docview`, big Back
  button), so the map, group and panel stay as they were. The pages load `/legal/back.js`: inside the viewer they hide
  their own "Back to the app" bar and a link to the app closes the viewer; opened on their own they show the bar.
- The public website for Paddle's review is `public/about.html` (served at `/about`): features, free vs pass, prices,
  install steps, contact, company. Link legal pages without `.html` (`/legal/terms`); the server redirects `.html`, and
  `public/sw.js` leaves page loads of `/legal/` and `/about` to the network (answering them broke on that redirect).
