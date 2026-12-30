# Powder alerts (issue #1020)

A pass holder picks mountains from their Forecast list and an amount of new snow. When the forecast says a picked
mountain gets at least that much by the next morning, they are told once, the evening before.

Code: the rule `src/powder.js` (shared by the phone and the server), the screen `src/forecast/powderscreen.js`, the
phone's side `src/powderalerts.js`, the server's side `worker/powder.js`, the message sender `worker/webpush.js`.

## Two steps, both off until switched on

1. **Alerts in the app** (works today, no outside account, no sign-in needed beyond the pass). When SkiWithMe is opened
   on the start screen, the phone checks the picked mountains and shows one line at the top. The choices stay on the
   phone; nothing about them is sent or stored on the server.
2. **A notification in the evening** (web push). A second switch, shown only when the server has its key and the
   browser can do it. Only switching it on asks for the phone's notification permission. It needs a signed-in account.
   While it is on, the line in the app is not shown, so nobody hears the same thing twice.

With no key the second switch is not there, and the rest works.

| Where | Line in the app | Evening notification |
| --- | --- | --- |
| Website in Chrome, Edge, Firefox (computer or Android) | yes | yes, once the key is set |
| Website on an iPhone, added to the home screen (iOS 16.4 or later) | yes | yes, once the key is set |
| Website on an iPhone in Safari, not added | yes | no: the screen says to add it to the home screen |
| iPhone app, Android app | yes | no: see "The phone apps" |

Nothing here was tried on a real phone.

**The bell** on every listed mountain in the Forecast, and in its day view, does the same as ticking it: red with a slash
is off, filled is on. With the alerts off, tapping one switches them on for that mountain only.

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
3. It sends at most 40 messages (`MESSAGES_PER_CALL`), then the mountain waits for the next run if more people are left.

That is room for about 288 mountains in one time zone and 1,440 followers of one mountain each evening. With nobody
following anything, a run costs one small question to `Accounts`; without the key it costs nothing.

A follower is marked as told before the message goes out. If the push service is busy or does not answer, the mark is
taken back and it is tried again until 21:00, after everyone who has not had a turn. If it says the address no longer
exists, or the browser's key cannot be used, the record is deleted.

A phone that was off gets the message until 9:00. On the day itself, by the mountain's date, it says "by this morning".

## What is stored and sent

On the server, only while the evening notification is on, one record per signed-in device (`powder` and `powder_follow`
in `Accounts`): the address and two keys the browser gave for its notifications, the amount, the ids of the picked
mountains (each with its own amount where one was set), and for each the last morning that reached the amount. `powder_resorts` holds mountain ids only, no person.
No position, no language, no time zone, no log of messages.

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

## What the owner must do

**Website:** make the key once. On a computer signed in to Cloudflare with wrangler, in this repository:
`node tools/push_key.mjs`. It makes a key pair and stores it as the live Worker's secret `VAPID_KEYS` without showing it.
No account and no payment. Do not make it again later: every notification switched on before would stop working. The
option shows from the next start of the app. An owner reads the privacy policy before the key is made.

**Before the release that carries this:** the privacy policy must say what is stored and who delivers the messages (see
`docs/PRIVACY_DATA.md`, "Powder alerts").

### The phone apps

They show the line in the app. Evening notifications inside them are not built, because they need keys only the
owners can make. For each, once the owners want it:

**iPhone app**
1. Apple Developer → Certificates, Identifiers & Profiles → Identifiers → the app: switch on "Push Notifications", then
   renew the provisioning profile the build uses.
2. Keys → "+" → Apple Push Notifications service (APNs): download the `.p8` file (possible once). Add it as a Worker
   secret with its key id. Never put it in the repository.
3. Then to build: the Capacitor push plugin and the push entitlement in `ios-beta/`, a sender for Apple's service beside
   `worker/webpush.js`, and "Device ID" in the App Store privacy answers.

**Android app**
1. Firebase console (free): make a project, add an Android app with the app's package name, download
   `google-services.json`.
2. Project settings → Service accounts → generate a key. Add it as a Worker secret. Never put it in the repository.
3. Then to build: the same plugin with that file in `ios-beta/`'s Android build, a sender for Firebase, the Android 13
   notification permission, Google on the list of who receives data, and the Data safety answers.

## Trying it

The line in the app can be tried on the test site. The evening notification cannot: the test site has no scheduled jobs
and no forecast stores (`docs/DEVELOPMENT_PROCESS.md`), so it never offers the switch. `tests/powder*.test.js` run the
rule, the store, the evening check, the encryption (against the standard's own example) and the service worker.
