# Powder alerts (issue #1020)

A pass holder picks mountains from their Forecast list and an amount of new snow. When the forecast says a picked
mountain gets at least that much by the next morning, they are told once, the evening before.

Code: the rule `src/powder.js` (shared by the phone and the server), the screen `src/forecast/powderscreen.js`, the
phone's side `src/powderalerts.js`, the server's side `worker/powder.js`, the message senders `worker/webpush.js` (browsers) and
`worker/apppush.js` (the phone apps, issue #1057), the apps' own part `phonePush` in `ios-beta/native.js`.

## Two steps, both off until switched on

1. **Alerts in the app** (works today, no outside account, no sign-in needed beyond the pass). When SkiWithMe is opened
   on the start screen, the phone checks the picked mountains and shows one line at the top. The choices stay on the
   phone; nothing about them is sent or stored on the server.
2. **A notification in the evening** (web push; in the phone apps, their own notifications). A second switch, shown only when the server has its key and the
   browser can do it. Only switching it on asks for the phone's notification permission. It needs a signed-in account.
   While it is on, the line in the app is not shown, so nobody hears the same thing twice.

With no key the second switch is not there, and the rest works.

| Where | Line in the app | Evening notification |
| --- | --- | --- |
| Website in Chrome, Edge, Firefox (computer or Android) | yes | yes, once the key is set |
| Website on an iPhone, added to the home screen (iOS 16.4 or later) | yes | yes, once the key is set |
| Website on an iPhone in Safari, not added | yes | no: the screen says to add it to the home screen |
| iPhone app, Android app | yes | yes, once built with it and its key is set: see "The phone apps" |

Nothing here was tried on a real phone.

**The bell** on every listed mountain in the Forecast, and in its day view, does the same as ticking it: red with a slash
is off, filled is on. With the alerts off, tapping one switches them on for that mountain only.

## How the phone apps are told, and why this way (issue #1057)

Two ways were compared:

- **(a) The server sends** (built): the same evening job hands the message to Apple (APNs) or Google (FCM). It is as fresh as the
  forecast on the server, whether or not the app was opened. It needs keys only an owner can make and an address of the phone
  on the server while it is on.
- **(b) The app plans a message itself** from the forecast it has: no keys and nothing stored, but only as fresh as the last time
  the app was opened. Phones run apps in the background when they like, not at 18:00. Someone who has not opened the app for
  three days, the very person a powder alert is for, would hear nothing, or something from an old forecast. Not built, not even
  as a stand-in until the keys exist: the line at the start of the app already says the same to someone who opens it.

**Can a Cloudflare Worker reach Apple?** Apple only takes HTTP/2. Cloudflare's documents do not say which version a Worker's
`fetch` uses. Cloudflare's lead engineer of the Workers runtime says that requests of a deployed Worker go out through
Cloudflare's own proxies, which apparently change to HTTP/2 ([workerd #4841](https://github.com/cloudflare/workerd/issues/4841),
August 2025), and Cloudflare speaks HTTP/2 to servers that offer it
([HTTP/2 to origin](https://developers.cloudflare.com/speed/optimization/protocol/http2-to-origin/)). Other projects report it
working. On a developer's own computer (`wrangler dev`) it does **not** work. So the first real message to an iPhone is the
real proof; if it fails, the log line "powder alerts" shows `later` for every iPhone, and nothing else is affected. A key
Apple or Google does not accept also gives `later`, and a log line "does not accept our key" with the reason. Google's
service takes ordinary requests.

**Apple's sign-in token** may be renewed at most every 20 minutes and is good for an hour, so `Accounts` keeps one for 40 minutes
and every mountain of the evening uses it (`powder_apns`).

**The build switch.** `PHONE_PUSH` = `on` (a GitHub repository variable) makes `ios-beta/prepare.mjs` add the Capacitor plugin,
`configure.py` the entitlement and the hand-over of the phone's address, `configure_android.py` the icon. Without it the plugin is
not in the app at all. For Android the variable counts only when the secret `GOOGLE_SERVICES_JSON` is there too. For the iPhone
the signing step leaves the entitlement out, with a warning, when the profile does not carry it; the app then works, but
switching notifications on would say "That did not work". The switch also needs the server's key for that app (`pushApps` in
`/api/config`).

## The rule

- **New snow** is the snow of the 24 hours up to 9:00 on the next morning, the mountain's own time: the same figure as
  "New snow" in the Forecast's day view (`snowBefore` in `src/forecast/daystats.js`). It is read at the summit, or at the
  base when the summit has no figures. Between 9:00 and midnight the next morning is tomorrow's.
- **Unknown hours are unknown, never zero.** If the known hours alone reach the amount, that is an alert ("at least").
  If they do not and fewer than 20 of the 24 hours are known, the answer is "unknown": no alert, and nothing is concluded.
- A forecast fetched more than 12 hours ago gives "unknown". The rough outlook for days 8 to 15 is never read.
- **One message for one snowfall.** The last morning that reached the amount is remembered for each mountain. The next
  morning that reaches it too is the same snowfall: silent. It ends with a morning that stays under the amount, or after
  two days without reaching it. So a storm of three days gives one message, on its first evening.
- Amounts offered: 5, 10, 15, 20, 30, 50 cm, or 2, 4, 6, 8, 12, 20 inches, following the app's units. It starts at 15 cm
  or 6 in. No mountain is ticked beforehand. At most 10 mountains. One amount counts for all; each mountain can have its
  own beside its name (`cms`), and picking the amount for all again clears those.
- The message says how much snow, not that the lifts run: the forecast does not know that.

**Whose evening:** the mountain's, from 18:00 to 21:00 there. The server then needs no time zone of the phone, the snow
"by 9:00" is meant the same way, and all followers of a mountain are answered from one look at its forecast. Someone who
follows a mountain in another part of the world can therefore get the message at an odd hour of their own day; the
phone's own "do not disturb" decides whether it makes a sound.

## The evening check (server)

Every five minutes the scheduled job asks `Accounts` which mountains are followed (kept with their time zone), keeps those where it is evening and
that are not done yet, and handles at most 8 (`MOUNTAINS_PER_RUN`), those waiting longest first. Each is handled inside that mountain's own
`ForecastHistory` object, which has its own allowance of outside requests:

1. It reads the forecast already stored there. If that was fetched over 6 hours ago it is fetched again (as the history
   keeper does) and the mountain waits for the next run.
2. It works out the snow and asks `Accounts` who is to be told. Accounts whose pass has ended are not told, and their
   record is deleted (the app registers again when it is opened with a pass).
3. It sends at most 40 messages (`MESSAGES_PER_CALL`), to browsers and apps together, plus one request for Google's access token, then the mountain waits for the next run if more people are left.

That is room for about 288 mountains in one time zone and 1,440 followers of one mountain each evening. With nobody
following anything, a run costs one small question to `Accounts`; without the key it costs nothing.

A follower is marked as told before the message goes out. If the push service is busy or does not answer, the mark is
taken back and it is tried again until 21:00, after everyone who has not had a turn. If it says the address no longer
exists, or the browser's key cannot be used, the record is deleted: for the apps, Apple's 410, `BadDeviceToken`,
`DeviceTokenNotForTopic` and Google's `UNREGISTERED`, `SENDER_ID_MISMATCH`.

A phone that was off gets the message until 9:00. On the day itself, by the mountain's date, it says "by this morning".

## What is stored and sent

On the server, only while the evening notification is on, one record per signed-in device (`powder` and `powder_follow`
in `Accounts`): the address and two keys the browser gave for its notifications, the amount, the ids of the picked
mountains (each with its own amount where one was set), and for each the last morning that reached the amount. `powder_resorts` holds mountain ids only, no person.
No position, no time zone, no log of messages, and for a browser no language.

For a phone app the address is Apple's or Google's device token, without keys, and the record also has the text the message is
made from: title and sentence in the app's language, the language, the units and the picked mountains' names as the app shows
them (`words`). The phone shows such a message without starting the app, so the server has to write it.

Deleted when the switch or the alerts are turned off, the device is signed out (by anyone or by the two-device limit), the account is
deleted, the browser's address stops working, or the pass has ended: at the next start of the app, on an evening with
snow, or by the once-a-day job, whichever is first (`powderDaily`; at most 200 accounts a day). The choice stays on the
phone and is sent again with the next pass. Switched off without signal, the phone asks the server again at each start
until it has answered.

The app sends its choices at every start. When nothing changed the server writes nothing; it takes at most 30 changes an
hour from one account.

The message carries the morning, the mountains' ids and the amounts of snow, encrypted so that only that browser can read
it (RFC 8291). The words are put together on the phone, in the app's language, from a small text the app keeps for it.
The browser maker's push service (Google, Apple, Mozilla or Microsoft, whichever the browser uses) delivers it and sees
the device's push address, the time and the size. The server only sends to those four (`pushHost` in `worker/webpush.js`),
so a made-up address cannot make it call another site.

To the phone apps the message goes through Apple or Google as readable text: the mountain's name, the snow and the day ("by 9 am
on Monday", never "tomorrow", because a phone that was off may show it after midnight), and the mountain's id and the date for
the tap, which opens that mountain's day in the Forecast. The screen says that Apple or Google can read it. Each mountain is its own
message; Apple keeps only one for a phone that is off.

## What the owner must do

**Website:** make the key once. On a computer signed in to Cloudflare with wrangler, in this repository:
`node tools/push_key.mjs`. It makes a key pair and stores it as the live Worker's secret `VAPID_KEYS` without showing it.
No account and no payment. Do not make it again later: every notification switched on before would stop working. The
option shows from the next start of the app. An owner reads the privacy policy before the key is made.

**Privacy policy:** it says what is stored and who delivers the messages, as applying from the day it is switched on.

### The phone apps (issue #1057)

Built, and off. Nothing below can break a release: a step left out only keeps the switch hidden. Order: privacy first, the
keys, the build switch, a release. The iPhone and Android parts do not need each other.

**First, once:** publish nothing with this on before the privacy texts are read (`public/legal/privacy.html`, marked "from the
day they are switched on"; the store answers in `docs/STORE_RELEASE.md`, "When notifications are switched on").

**iPhone app**
1. developer.apple.com → Account → Certificates, Identifiers & Profiles → **Identifiers** → `app.builtbyroger.skiwithme` →
   tick **Push Notifications** → Save.
2. **Profiles** → the App Store profile the build uses → Edit → Save → Download. Replace the GitHub secret
   `IOS_PROFILE_BASE64` with it, the same way as before.
3. **Keys** → "+" → any name → tick **Apple Push Notifications service (APNs)** → Configure: Production (or Sandbox &
   Production), team-scoped → Register → **Download** the `.p8` file (possible only once; keep it somewhere safe). Note the
   Key ID there, and the Team ID (top right, or Membership details).
4. Cloudflare → Workers & Pages → skiwithme → Settings → Variables and Secrets → Add, type **Secret**, three times:
   `APNS_KEY` (the whole text of the `.p8` file, opened in a text editor), `APNS_KEY_ID`, `APNS_TEAM_ID`.

**Android app**
1. console.firebase.google.com (free) → Create a project (Google Analytics: **off**) → Add app → Android → package name
   `app.builtbyroger.skiwithme` → Register → download `google-services.json`.
2. GitHub → the repository → Settings → Environments → production → Add environment secret `GOOGLE_SERVICES_JSON`: the whole
   text of that file.
3. Firebase → Project settings → **Service accounts** → Generate new private key. The whole text of that file goes into
   Cloudflare as the secret `FCM_KEY` (as in step 4 above). It is a real secret: delete the downloaded file afterwards.

**Both:** GitHub → Settings → Secrets and variables → Actions → **Variables** → New repository variable `PHONE_PUSH` with the
value `on`. The next release builds the apps with notifications. Then look on a real phone: Forecast → Powder alerts shows
"Notification the evening before".

**Switching it off again:** delete the Cloudflare secrets of that app: its switch disappears at the next start of the app and the
phone asks the server to delete its record. A build without it: delete `PHONE_PUSH`, then a release.

## Trying it

Apple's and Google's sending has only been tested against made-up answers (`tests/powder-server.test.js`,
`tests/phone-push.test.js`): no message was ever sent, and no phone app was built or tried with it.

The line in the app can be tried on the test site. The evening notification cannot: the test site has no scheduled jobs
and no forecast stores (`docs/DEVELOPMENT_PROCESS.md`), so it never offers the switch. `tests/powder*.test.js` run the
rule, the store, the evening check, the encryption (against the standard's own example) and the service worker.
