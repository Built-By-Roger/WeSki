# The card on the lock screen (#1083)

While a ski day is recorded, the phone apps show it on the lock screen. Free for everyone. A website cannot do this, so the
web app and the test site have neither the card nor its switches.

| What | Where |
| --- | --- |
| What the card says, and how often it is sent | `src/livecard.js`, called from `renderChrome` in `src/main.js`; `tests/livecard.test.js` |
| Between the app and the phone | `window.SkiWithMeCard` in `ios-beta/native.js` |
| iPhone: start, change, end | `ios-beta/LiveCardPlugin.swift` |
| iPhone: how it looks, lock screen and Dynamic Island | `ios-beta/livecard/` (its own small target, added by `ios-beta/configure.py`) |
| The friends' small pictures | `ios-beta/livecard/riders/`, drawn by `tools/dev/card_riders.mjs` |
| Android: written into the tracking plugin's notification | `ios-beta/LiveCardPlugin.java` |

## What it shows

- **On your own:** the run you are on, or the lift with about how long it still takes (from the lift's own ride time);
  runs, vertical, distance; the time since the day began.
- **In a group:** the three closest friends (four when there are exactly four), what they do and how far away they are in a
  straight line. An old position is grey and says when it was seen. Below them your runs, vertical and distance.
- **A meeting point:** for 30 minutes after it was set, and as long as directions lead to it: the place, how far, and how
  many are within 75 m of it.
- **SOS** on every card on the phone opens the emergency page. The phone has to be unlocked first; the card does not call anybody.
- **Never:** speed, or children of a family group (not their names, not in the number). A child's own phone shows only its own day.
- Two switches in More → Appearance & advanced: the card, and friends on it. Both are on from the start. On Android,
  a phone set to hide private notifications on its lock screen shows the day there without friends or the meeting point.

## On the Apple Watch (#1116)

The iPhone also puts the card into the Smart Stack of a paired watch, by itself. From iOS 18 on it has a small layout there
(`LiveCardSmall` in `ios-beta/livecard/LiveCardViews.swift`): the run or lift with its sign, and the vertical and runs or the
minutes left on the lift; in a group the closest friend, what they do and how far; with a meeting point, its name and how far.
An iPhone with iOS 16 or 17 offers no small layout. The same small card shows in CarPlay, so a friend's name can appear there too.

It has no SOS button. The phone's button opens a page on the phone, which would not help on the wrist. Apple says a tap on the card opens our
watch app, and SOS is there. Not tried on a real watch.

## Limits set by the phones

- iPhone: iOS 16.2 or newer. A card can only start while the app is open on the screen, and Apple ends it after 8 hours; it
  comes back when the app is opened. Swiped away, it stays away for that day. After 15 minutes without news it says
  "Open SkiWithMe to update". No push messages are used: the app, awake for its location, changes the card itself.
- Android: the notification exists only while the app records in the background, and the skier has to allow notifications.
  Android 16 and later may also show it at the top of the screen.

## Switching it on for the iPhone (owner, once)

Apple draws the card in a second small program inside the app, which needs its own ID and signing profile. Until these steps
are done, release builds leave it out. Android needs nothing.

1. developer.apple.com → Certificates, Identifiers & Profiles → Identifiers → + → App IDs → App. Description "SkiWithMe lock
   screen card", Bundle ID (explicit) `app.builtbyroger.skiwithme.card`. No capabilities to tick.
2. Profiles → + → App Store Connect. Choose that ID and the same distribution certificate as the app's profile. Download it.
3. Turn the file into text (base64) and save it at GitHub: repository → Settings → Environments → `production` → secret
   `IOS_CARD_PROFILE_BASE64`. Never put it into a chat.
4. Settings → Secrets and variables → Actions → Variables → New repository variable: `LOCK_CARD`, value `on`.
5. The next iPhone build has the card. If the profile is missing or for another ID, the build stops and says so. The profile
   runs out after a year, like the app's.

## Checking a change

"iPhone beta", started by hand on a branch, always builds the card, unsigned. On the simulator it draws the sample cards of
`ios-beta/livecard/samples.mjs` and starts one for real: `SkiWithMe-card.png`, `SkiWithMe-card-top.png` and the heights in
`card.log` (at most 160 points, or the iPhone cuts the card) are in the run's `SkiWithMe-beta` file.

`SkiWithMe-card-watch.png` shows the watch's small layout at the sizes of the smallest and the largest watch, in English and German, the last
one without news. It is drawn by the iPhone app: the simulators do not pass the card on to a watch, so the Smart Stack itself is not seen.

Only a real phone can show whether the card keeps changing in a pocket, locked, for a whole day, friends included. Not tried yet.
