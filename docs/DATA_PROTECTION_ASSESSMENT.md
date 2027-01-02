# Data protection assessment: location data in SkiWithMe

Built By Roger LLC, controller of SkiWithMe. First written 11 December 2026 (version 1), from the code at PR #334. Version 2,
2 January 2027, a draft until an owner signs it: adds family groups (#534), ski totals shown to a group (#1015), powder alert
notifications (#1020, #1057), the picture, video, import and export of ski days (#1015, #1024, #1026), the lock-screen card (#1083) and
the Apple Watch (#312, #1115).
**Review it every year and whenever a feature starts collecting or sharing location differently.** This document is the record
the Connecticut Data Privacy Act asks for (Conn. Gen. Stat. 42-522: a documented assessment for each activity that processes
sensitive data, which includes precise geolocation; 42-529a and 42-529b: extra care for services used by minors). Several other
US state privacy laws ask for the same record (for example Colorado, Virginia, Oregon, Texas). This
working version is in our public code repository. The signed copy is kept privately by the company and given to the Connecticut
Attorney General on request. It was written with AI help, not by a lawyer.

## Does the Connecticut law apply to us?

Probably, from 1 July 2026. Law-firm summaries of the 2025 amendments (Public Act 25-113) say the law now covers any business
that processes sensitive data, whatever its size; the earlier rule needed 100,000 Connecticut residents. We could not read the
enacted text from the build environment, so we treat the law as applying. That is the conservative choice, and it costs only
this document and the practices below.

## The processing activities that involve location

| # | Activity | What leaves the phone | Who sees it | Kept for | Choice |
| --- | --- | --- | --- | --- | --- |
| 1 | Showing your position, run, directions, stats | Nothing: done on the phone | Only you | On the phone until you delete it | Phone's location permission |
| 2 | Group sharing | Live position, accuracy, speed, heading, whether the person is skiing, on a lift or stopped, a "battery low" flag (can be switched off), display name, rider and colour, member number | Members of that private group | Until 12 hours after the group's last activity; phones that only stay connected count as activity for up to one day | Opt-in: creating or joining a group, with notice first; pause or leave at any time |
| 3 | Meeting points | A point, its name, the setter's display name | The group | With the group | Each member chooses |
| 4 | Map-mistake reports | The reported spot (your position if no pin is dropped), note, time | Public, rounded to about 20 m, date only | Until dealt with, then a record of map changes | Each report is a choice |
| 5 | "Help improve the maps" | 20 m squares skied off the runs, run ids, counts; no track, time, identity | Only us, as counts used from 5 ski days up | Counts kept; the one-time key 3 days | Opt-in, off by default |
| 6 | Lift waits (with map help) | Lift, minutes, hour; live: lift, minutes, daily random key, and a daily scrambled code of the network address | Others see usual waits from 5 ski days and live waits from 2 phones | Live waits 1 hour; counts kept | Opt-in, own switch |
| 7 | Forecast pins | The pin's position in a weather request | Only us (request logs) and the weather service, in Canada also Environment Canada for warnings. The map for placing a pin comes from OpenFreeMap and cdnjs, which see the phone's internet address and the area shown; the height comes from a public terrain tile, asked for by our server | Logs a few days | The user places the pin; "Use my location" is a separate tap |
| 8 | Group member reports | Both members' names and member numbers, reason, note | Only us (email, through our email providers to our inbox) | The email up to 12 months. In the group only until it has been emailed, then only who reported whom, until the group ends | The reporter chooses |
| 9 | One ski day to Strava (#1056; applies once switched on) | That day's exact track, heights, times, sport, the mountain's name | Strava, and whoever the skier's Strava settings allow; it passes through our server | Not kept by us; Strava's key with the account until disconnected, 29 days unused or the account is deleted | Each day is a tap, after an explanation |

Not processed: no sale of data, no targeted advertising, no profiling for decisions about people, no data brokers, no tracking
SDKs. Saved ski days and their tracks never leave the phone, except what the skier
chooses to send or show: rows 5, 6 and 9 above, and B, C and D below. Saving a day to Apple Health (#1056, once switched on) stays on the phone. The settings kept with a signed-in account (#488, 2026-12-15: rider look, name,
language, units, display and route choices, start-screen filters, data-sharing switches) carry no location.

Powder alerts as notifications (#1020 on the website, #1057 in the phone apps; **applies once switched on**) use no location either.
The server keeps the device's notification address, the mountains picked and the amount of snow, and for the phone apps the
message's words, language and units. A picked mountain says where someone may want to ski, not where they are. Apple or Google can
read a message sent to a phone app. Opt-in, and deleted with the switch, the sign-out, the account or the end of the pass.

## Benefits

- **To the skier and their group:** finding friends on a large mountain; meeting up; directions to a friend or meeting point;
  knowing where you are on the map. These are the app's purpose.
- **To all skiers:** more accurate maps, from map help and reports; quicker lifts, from wait times.
- **To us:** a working product. Location is not monetised.

## Added in version 2: more activities (30 December 2026)

These belong to the table above and have letters, so that its numbers stay as they are. A to C involve location. D and E carry none,
but do carry something about a person.

| # | Activity | What leaves the phone | Who sees it | Kept for | Choice |
| --- | --- | --- | --- | --- | --- |
| A | A child under 13 in a parent's family group (#534) | The child's nickname, newest position, a random member number and key | The parent only | Until the group ends, or at once when the parent removes the child or withdraws; the host's recovery copies up to 30 days more | The parent's consent, confirmed by email a day later |
| B | Exporting a ski day to a file (#1024) | A file with the exact track, heights and times | Whoever the skier sends it to; never us | On the phone, and where it was sent | Each export is a choice, with a note that it can show a home or hotel |
| C | Picture (#1015) or video (#1026) of the day | A picture or video with the runs and lifts ridden; no speed, name, start or end mark, and the video leaves out the first and last 200 m | Whoever the skier sends it to; never us | On the phone, and where it was sent | Each picture or video is a choice |
| D | Ski totals shown to a group (#1015), for people 18 and over | Vertical, runs and ski days, today and this season; no speed, place or mountain | Members of that group who show theirs too | Newest numbers only; until switched off, the member leaves or the group ends | Opt-in, off in every new group |
| E | Powder alert notification on the website (#1020) and in the phone apps (#1057) | The device's notification address (in a browser with its keys), up to 10 mountains, an amount of snow for all or for each; from the phone apps also the message's words, language and units | Us; the browser maker's service (Google, Apple, Mozilla or Microsoft) sees the address, time and size, not the content; for the phone apps Apple or Google can also read the text | Until switched off, signed out, the account is deleted, the address stops working or the pass ends | Opt-in: two switches, then the browser's own question |
| F | Lock-screen card (#1083), turn notifications and the Apple Watch (#312, #1115) | Nothing to us. The phone shows the day, and a few friends' names, activity and distance, on its own lock screen, and sends the watch the skier's position, the directions, the group's code and its members' positions; a parent's watch also shows their child | Whoever sees the phone or the watch | The newest information only; the watch also keeps the mountain's map and friends' rider pictures until it clears them | Two switches in the app for the card; the watch app is installed by the skier; the phone asks before notifications |

So a saved ski day leaves the phone only where the skier chooses it: row 9, B, C and D. None of A to F sends us
the track of a saved day, and imported files (#1024) are read on the phone only. The picked mountains in E can hint at where someone
plans to ski. They are kept with the account, but not with any position or date of travel.

## Risks to people

1. **Stalking or unwanted tracking** through a group. Someone joins a group they were not invited to, or keeps watching after a
   relationship has changed.
2. **A child's location being collected** without a parent's verified consent (COPPA), or a minor's location being used beyond
   what the feature needs (Connecticut 42-529a).
3. **Exposure of where someone is or lives.** Through a public report placed at a home, a forecast pin, or a breach of the
   server.
   A ski day sent to Strava can also show a home or hotel: the box says so before the first connection and before every
   send, says that Strava's settings decide who sees it, and only one day goes at a time. A stolen Strava key could add
   activities but not read any (`activity:write` only); it is held like the other account data and deleted when unused.
4. **Re-identification** from map-help squares or wait times.
5. **Harassment** through display names, meeting-point names or report notes.
6. **Relying on a wrong position** in an emergency (a safety risk, covered by the terms rather than this document).
7. **A shared file that shows a home.** An exported day holds the exact track from start to end.
8. **Pressure from comparing or collecting.** Totals in a group could push someone to ski longer or to share more than they want, and
   badges too, a teenager above all.
9. **A notification address kept too long**, or used for something else than powder alerts.
10. **Someone else reads a friend's name or distance** on a lock screen or a watch.
11. **Deleted data that remains in a recovery copy.** Cloudflare can restore our databases to any moment of the past 30 days.

## Safeguards in place (checked in the code on 2 January 2027, for issue #1168)

- **Risk 1.**
  - Groups are private and joined only with a 6-character code. Guessing codes is limited per network (#223).
  - Sharing starts only on create or join, after a notice. It can be paused at any time, or the group left.
  - Any member can block another; the creator can remove someone, and that membership cannot be used again. A group is open to
    anyone who has its code, so the terms tell a worried creator to close the group and start a new one. In a family group the
    parent approves every newcomer.
  - In-app "Report this person" is normally emailed to us at once. After 20 reports in a day from one group the rest come
    together, by the end of that day (UTC) or when the group ends. A report whose email fails is kept and sent again.
  - Positions are wiped 12 hours after the group's last activity, where phones that only stay connected count as activity for up
    to one day. Member numbers are random
    and not stored with accounts; the creator's account lists the group's code while the group runs.
- **Risk 2.**
  - A neutral year-of-birth check comes before groups, sign-in, map help, lift waits, reports, feedback and "Use
    my location" for a forecast pin. Under 13 closes
    them, and the answer is remembered.
  - Where the law requires it (Texas), the App Store's or Google Play's age range is used. "Under 13" from the store also
    leaves the group, switches off map help and signs out.
  - An under-13 shares a location only in a parent's family group (#534): the parent signs in, reads a notice and agrees, and
    confirms by "email plus" (`docs/FAMILY_SHARING_PLAN.md`). Our server sends the child's position to the parent only. The
    child's phone may only send its position, pause and leave: no totals, no meeting points, no reports.
  - For teenagers, location is collected only by their own choice and only for the feature they use.
- **Risk 3.**
  - Public reports are rounded to about 20 m and show the date without the time.
  - Emails and phone numbers are stripped from notes, and offensive words replaced.
  - Request logs are kept a few days.
  - Data goes over encrypted connections. Sign-in keys are hashed. Accounts and groups are stored in Cloudflare Durable
    Objects; request logs are at Cloudflare; member reports also pass through our email providers (Resend, or Brevo) and our inbox.
- **Risk 4.**
  - Map help sends no track, time, order or identity.
  - Squares and waits are used only once 5 different ski days reached them.
  - Live waits carry a key that changes daily, and the server deletes them an hour after they came. The one-time key of a ski day
    goes after 3 days.
  - Network codes used for rate limits are hashed with the date.
- **Risk 5.** A word filter runs on names, meeting points and report notes. Block, remove and in-app reporting are available,
  and hello@ is read daily during the season.
- **Risk 7.** The screen says before an export that the file can show where someone started and ended. The picture of a day leaves
  out everything away from the runs and lifts, and marks no start or end; the video also leaves out the first and last 200 m.
- **Risk 8.** Totals are for people 18 and over, off in every new group, shown only between members who both show theirs, and never
  hold a speed. The phone decides the age from the store's age range or the year-of-birth question.
  Badges never reward speed, hard runs, closed terrain, skiing in the dark or alone, or a biggest day (rules at the top of
  `src/badges.js`).
- **Risk 9.** The record is deleted at each of the ends in row E, with a daily check for ended passes. Messages to a browser go only to
  the four makers' services and are encrypted for that one browser. In the phone apps Apple or Google delivers the message and can
  read it: a mountain, an amount of snow and a day, nothing about the person. There is no log of messages.
- **Risk 10.** Friends can be switched off on the lock screen, and the whole card too. Children are never on it. The watch gets only what
  the phone itself shows, directly from the phone; removing the app from the watch removes what it kept.
- **Risk 11.** Nobody reads the recovery copies unless the service has to be restored. The privacy policy and the notice a parent
  agrees to say that they exist and for how long.
- **Rights.**
  - Access, correction, deletion and appeal by email to hello@builtbyroger.app, answered within 30 days (appeals 60).
  - Account deletion in the app. It removes everything about the account except, when the free day was used, a one-way
    code of the email address and the date (no location), kept 2 years only to refuse a second free day (#599).
  - The privacy policy lists every item above.

## Minors (Connecticut 42-529a, 42-529b)

- The app is general-audience. We generally do not know who is 13 to 17, because the age check
  keeps only "13 or over" and, since #1015, "18 or over" on the phone; it never reaches us. Comparing totals in a group is closed to
  anyone the phone knows to be under 18.
- Where we do know a user is a minor (the store signal), we do not sell their data, do not use it for targeted advertising
  and do not profile them; we do none of these for anyone.
- Minors' location is collected only for features they turn on themselves, and only for as long as the feature needs it.
- Nothing in the app is designed to make people use it longer: no infinite feed, no notifications meant to bring them back. Two
  badges are for skiing 3 or 5 days in a row. They are worked out on the phone, nothing reminds anyone of them and nothing is lost
  by stopping; an owner judged them fine for ages 13 to 17 (2026-12-30). Notifications are limited to the directions and the recording the skier has started (the lock-screen card and turn
  notifications), and powder alerts. Powder alerts (#1020 and #1057; they apply once an owner switches them on) are off until the skier picks
  mountains and an amount of snow, come at most once per snowfall, and carry nothing about the person.
- **Open point.** The 2023 amendments may also require a visible signal to a minor while their precise location is being
  collected. The app shows the group's sharing state, and the phone shows its own location indicator while location is in
  use. We judge that enough for now. Recheck when the store signal is in wide use.
- **Added in version 2:** two things to weigh against the point about longer use above.
  - **Powder alerts** send a notification only about fresh snow at mountains the skier picked, one for each snowfall, after two
    switches and a permission question. They need a pass.
  - **Badges** are earned by ski days, not by using the app. Two of the 28 count days in a row (3 and 5 ski days).
- **Decided by the owners (version 2):** badges for days in a row and the powder alert notification are acceptable for 13 to 17
  year olds (an owner's answer of 2026-12-30 on pull request #1051, confirmed by the other owner). Comparing totals stays closed
  to them.

## Conclusion

The benefits outweigh the remaining risks, given the safeguards. Remaining risk is low and mostly about misuse by people who
were given a group code. **Decision:** proceed (version 1). Version 2 waits for a signature.

**Actions:**

- Read hello@ daily in the ski season.
- Notifications inside the iPhone and Android apps were a reason to repeat version 1: this version is that assessment (row E).
- Repeat this assessment by 11 December 2027, or before any of these changes:
  - a child's phone sending anything more, or anyone but the parent seeing it;
  - keeping tracks on the server;
  - a new place where positions are shown publicly.

The signed copy is kept privately; the line here stays empty.

Signed off for Built By Roger LLC: ____________________ (name, date)
