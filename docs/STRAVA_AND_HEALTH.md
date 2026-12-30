# Sending a ski day to Strava and Apple Health (#1056)

Buttons on a saved day, free for everyone. One day at a time, and only after a tap: the first tap opens a box that says what is
sent, the second sends it. Both are **off until an owner switches them on** (steps below); until then no button shows.
Not tried with a real Strava app, and not built or tried on a real iPhone.

## How it works

| Part | Where |
| --- | --- |
| Buttons, explanations, "sent" mark on the day | `src/sendday.js` |
| Strava on the server: connect, send, disconnect | `worker/strava.js`; the keys are in the `strava` table (`worker/stores.js`) |
| Apple Health | `ios-beta/HealthPlugin.swift`, switched by `APPLE_HEALTH` in `ios-beta/configure.py` |
| Tests | `tests/strava.test.js`, `tests/sendday.test.js`, `ios-beta/test_configure.py` |

- Only days this phone tracked itself have the buttons: an imported day came from another app, which may have sent it already.
- **Connecting Strava** needs a (free) SkiWithMe account, because the key is kept with it. The only permission asked for is `activity:write`,
  which cannot read the skier's own activities. The `state` value is single use, lives 10 minutes and works only for the
  account that started. Strava's answer is accepted only from the app that is signed in, not from the address Strava opens.
- **Sending:** the phone makes a GPX (positions, heights, times, the mountain's name; not our own marks) and our server passes
  it on without keeping it. The skier picks skiing or snowboarding with the button that sends.
- **No second copy:** the day is marked on the phone, the server takes a day once in two minutes, and Strava refuses a file it has.
- **The key is deleted** on "Disconnect Strava" (History, or the box on a day), with the account, when Strava refuses it, and
  after 29 days without use. On the first two Strava is also told. The app says it is deleted when the skier disconnects; after a
  refusal or 29 unused days it only asks to connect again. An "under 13" answer disconnects before it signs the account out.
- **By hand, no account link, working today:** "Export this day" and Strava's upload page, linked in the export box.
- **Apple Health** gets a workout: start, end, downhill distance, route. It asks only to write. No calories. Saving the same day again replaces it.
- **Health Connect (Android) is left out:** it needs a Kotlin client library, a screen explaining the permissions and a declaration
  form in the Play Console, so it is much bigger than the iPhone part.

## Strava's rules (read 2026-12-30; an owner must read them before accepting)

[API agreement](https://www.strava.com/legal/api) and [API policy](https://www.strava.com/legal/api_policy). Uploading is allowed (7.1: "Your Developer Applications may include the
option to upload activities or information to the Strava Platform"). What can be a problem:

- **Policy 5.2:** "You may not use the Strava API Materials in any manner that is competitive to Strava or the Strava
  Platform." It is not explained further. SkiWithMe records days, shows stats and has groups, so ask Strava before switching on.
- **Policy 3.3:** the standard tier is "subject to subscription requirements": a paid Strava subscription is needed to create an app.
- **Number of skiers:** a new app works for its owner's own Strava account only, then for 10 people, and for more only after Strava's
  review, which can say no. **So the secrets go on the live site only after that review**; before it other skiers would get an error.
- **Policy 5.8:** no charge "in any manner, for access to or use of the Strava API Materials". Sending must stay free, never part of a pass.
- **Policy 7.4 and 2.5:** the key goes within 30 days of a request or of the connection ending, and the skier is told. The key goes as above; after
  a refusal the app asks to connect again, after 29 unused days nothing is said until the next send.
- **Policy 8.3:** a data breach that touches Strava keys is reported to legal@strava.com within 24 hours.
- Strava can end the access at any time (agreement 2.2) and may charge for it later (3.2).
- Their button (`public/icons/strava-connect.svg`) is used unchanged, 48 px high. "Strava" never goes in our name or looks like an endorsement.

Strava has announced a new address for its API, `https://api-v3.strava.com`, from 4 January 2027: change `API` in `worker/strava.js` when the old one gets an end date.

## Switching Strava on (owner)

1. With a Strava account that has a subscription, read the two pages above, then open https://www.strava.com/settings/api and create
   an app: name SkiWithMe, website `https://skiwithme.builtbyroger.app`, "Authorization Callback Domain" `skiwithme.builtbyroger.app`.
2. Write to developers@strava.com: say what SkiWithMe does and that it only uploads days its users choose, and ask whether 5.2 is a problem.
3. To try it on the test site first: an app has one callback domain, so set it to `skiwithme-preview.cjmcg10.workers.dev` for the
   trial. In Cloudflare → Workers & Pages → `skiwithme-preview` → Settings → Variables and secrets → Add → type Secret, add `STRAVA_CLIENT_ID` and
   `STRAVA_CLIENT_SECRET` (both are on the Strava page). Never paste them in a chat. Sign in there, connect, send a day.
4. Ask Strava for more users (their Developer Program form; it wants screenshots of the button and boxes) and wait for the approval.
5. Set the callback domain back to `skiwithme.builtbyroger.app`.
6. Before the live secrets go in: change the terms line "Your ski days, their tracks, stats and replays … stay on your phone" (it is no
   longer true for a day someone sends), with `TERMS_V` and `python3 tools/eula_text.py`; and the store answers ("Strava" in `docs/STORE_RELEASE.md`).
7. Add the same two secrets to the Worker `skiwithme` the same way. The button shows at once, in releases that have this feature.

To switch it off, delete the two secrets. Skiers can still disconnect.

## Switching Apple Health on (owner)

1. https://developer.apple.com/account → Certificates, Identifiers & Profiles → Identifiers → `app.builtbyroger.skiwithme` → tick **HealthKit** → Save.
2. Profiles → open the App Store profile of SkiWithMe → Edit → Save (this makes one with HealthKit) → Download.
3. Put that file, as base64, in the GitHub secret `IOS_PROFILE_BASE64` (repository → Settings → Environments → `production`).
4. Repository → Settings → Secrets and variables → Actions → Variables → New repository variable: `APPLE_HEALTH`, value `on`.
5. The next iPhone build has the button. If the profile lacks HealthKit, the build stops and says so. Try it on a real iPhone from TestFlight before the App Store.
6. In App Store Connect the review notes should say: "A saved ski day can be saved to Apple Health as a workout. The app only writes; it reads no health data."

To switch it off, delete the variable; the next build is as before.
