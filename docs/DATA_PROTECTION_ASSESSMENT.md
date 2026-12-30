# Data protection assessment: location data in SkiWithMe

Built By Roger LLC, controller of SkiWithMe. First written 11 December 2026 (version 1), from the code at PR #334.
**Review it every year and whenever a feature starts collecting or sharing location differently.** This document is the record
the Connecticut Data Privacy Act asks for (Conn. Gen. Stat. 42-522: a documented assessment for each activity that processes
sensitive data, which includes precise geolocation; 42-529a and 42-529b: extra care for services used by minors). Several other
US state privacy laws ask for the same record (for example Colorado, Virginia, Oregon, Texas). It is kept confidential and
given to the Connecticut Attorney General only if asked. It was written with AI help, not by a lawyer.

## Does the Connecticut law apply to us?

Probably, from 1 July 2026. Law-firm summaries of the 2025 amendments (Public Act 25-113) say the law now covers any business
that processes sensitive data, whatever its size; the earlier rule needed 100,000 Connecticut residents. We could not read the
enacted text from the build environment, so we treat the law as applying. That is the conservative choice, and it costs only
this document and the practices below.

## The processing activities that involve location

| # | Activity | What leaves the phone | Who sees it | Kept for | Choice |
| --- | --- | --- | --- | --- | --- |
| 1 | Showing your position, run, directions, stats | Nothing: done on the phone | Only you | On the phone until you delete it | Phone's location permission |
| 2 | Group sharing | Live position, accuracy, speed, heading, display name, member number | Members of that private group | 12 hours after the group's last activity | Opt-in: creating or joining a group, with notice first; pause or leave at any time |
| 3 | Meeting points | A point, its name, the setter's display name | The group | With the group | Each member chooses |
| 4 | Map-mistake reports | The reported spot (your position if no pin is dropped), note, time | Public, rounded to about 20 m, date only | Until dealt with, then a record of map changes | Each report is a choice |
| 5 | "Help improve the maps" | 20 m squares skied off the runs, run ids, counts; no track, time, identity | Only us, as counts used from 5 ski days up | Counts kept; the one-time key 3 days | Opt-in, off by default |
| 6 | Lift waits (with map help) | Lift, minutes, hour; live: lift, minutes, daily random key | Others see usual waits from 5 ski days and live waits from 2 phones | Live waits 1 hour; counts kept | Opt-in, own switch |
| 7 | Forecast pins | The pin's position in a weather request | Only us (request logs) and the weather service | Logs a few days | The user places the pin |
| 8 | Group member reports | Both members' names and member numbers, reason, note | Only us (email) | Up to 12 months | The reporter chooses |
| 9 | One ski day to Strava (#1056; applies once switched on) | That day's exact track, heights, times, sport, the mountain's name | Strava, and whoever the skier's Strava settings allow; it passes through our server | Not kept by us; Strava's key with the account until disconnected, 29 days unused or the account is deleted | Each day is a tap, after an explanation |

Not processed: no sale of data, no targeted advertising, no profiling for decisions about people, no data brokers, no tracking
SDKs. Saved ski days and their tracks never leave the phone, except a day the skier sends to
Strava (row 9). Saving a day to Apple Health (#1056, once switched on) stays on the phone. The settings kept with a signed-in account (#488, 2026-12-15: rider look, name,
language, units, display and route choices, data-sharing switches) carry no location.

Powder alerts as notifications (#1020 on the website, #1057 in the phone apps; **applies once switched on**) use no location either.
The server keeps the device's notification address, the mountains picked and the amount of snow, and for the phone apps the
message's words, language and units. A picked mountain says where someone may want to ski, not where they are. Apple or Google can
read a message sent to a phone app. Opt-in, and deleted with the switch, the sign-out, the account or the end of the pass.

## Benefits

- **To the skier and their group:** finding friends on a large mountain; meeting up; directions to a friend or meeting point;
  knowing where you are on the map. These are the app's purpose.
- **To all skiers:** more accurate maps, from map help and reports; quicker lifts, from wait times.
- **To us:** a working product. Location is not monetised.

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

## Safeguards in place (checked in the code)

- **Risk 1.**
  - Groups are private and joined only with a 6-character code. Guessing codes is limited per network (#223).
  - Sharing starts only on create or join, after a notice. It can be paused at any time, or the group left.
  - Any member can block another; the creator can remove someone, who cannot rejoin.
  - In-app "Report this person" reaches us at once.
  - Positions are wiped 12 hours after the group's last activity. Member numbers are random
    and not stored with accounts; the creator's account lists the group's code while the group runs.
- **Risk 2.**
  - A neutral year-of-birth check comes before groups, sign-in, map help, lift waits, reports and feedback. Under 13 closes
    them, and the answer is remembered.
  - Where the law requires it (Texas), the App Store's or Google Play's age range is used. "Under 13" from the store also
    leaves the group, switches off map help and signs out.
  - No location sharing for under-13s until verified parental consent exists (issue #331).
  - For teenagers, location is collected only by their own choice and only for the feature they use.
- **Risk 3.**
  - Public reports are rounded to about 20 m and show the date without the time.
  - Emails and phone numbers are stripped from notes, and offensive words replaced.
  - Request logs are kept a few days.
  - Data goes over encrypted connections. Sign-in keys are hashed, and storage is limited to Cloudflare Durable Objects.
- **Risk 4.**
  - Map help sends no track, time, order or identity.
  - Squares and waits are used only once 5 different ski days reached them.
  - Live waits carry a key that changes daily and are deleted after an hour.
  - Network codes used for rate limits are hashed with the date.
- **Risk 5.** A word filter runs on names, meeting points and report notes. Block, remove and in-app reporting are available,
  and hello@ is read daily during the season.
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
- Nothing in the app is designed to make people use it longer: no streaks, no infinite feed, no notifications meant to bring them
  back. The one notification (powder alerts, #1020 and #1057; applies once an owner switches it on) is off until the skier picks
  mountains and an amount of snow, comes at most once per snowfall, and carries nothing about the person.
- **Open point.** The 2023 amendments may also require a visible signal to a minor while their precise location is being
  collected. The app shows the group's sharing state, and the phone shows its own location indicator while location is in
  use. We judge that enough for now. Recheck when the store signal is in wide use.

## Conclusion

The benefits outweigh the remaining risks, given the safeguards. Remaining risk is low and mostly about misuse by people who
were given a group code. **Decision:** proceed.

**Actions:**

- Read hello@ daily in the ski season.
- Repeat this assessment by 11 December 2027, or before any of these changes:
  - under-13 family sharing;
  - keeping tracks on the server;
  - a new place where positions are shown publicly.

Signed off for Built By Roger LLC: ____________________ (name, date)
