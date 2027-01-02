# App Store and Google Play legal compliance (store launch, 2026-12-11)

Issue #329. Written for the first App Store and Google Play release of SkiWithMe by Built By Roger LLC. It records what the
legal pages, the licence agreement and the store answers say, why, and what still needs a decision or a lawyer. This is
Claude's work, checked against the code and the platforms' published rules; it is not legal advice.

## One source of truth

| Document | Where | Made from |
| --- | --- | --- |
| Terms of Use and End-User Licence Agreement (website and both apps) | `public/legal/terms.html` → `/legal/terms` | the source |
| Apple custom EULA (paste into App Store Connect) | `docs/APP_STORE_EULA.txt` | `python3 tools/eula_text.py` turns the terms page into plain text |
| Google Play user agreement | section 15b of the same terms | Google has no EULA box: the Play listing links the terms and privacy policy |
| Privacy policy | `public/legal/privacy.html` → `/legal/privacy` | the source; `docs/PRIVACY_DATA.md` is the engineering detail |
| Refund policy | `public/legal/refunds.html` | the source |
| Store privacy answers and iPhone privacy manifest | `docs/STORE_RELEASE.md`, `ios-beta/PrivacyInfo.xcprivacy` | the audit of build 721 |

The legal pages are bundled into the iPhone and Android apps at build time (`npm run build:assets` copies `public/` into the
app; `ios-beta/prepare.mjs` points their links at the bundled `.html` files), and the website serves the same files. A change
to the terms means: edit `terms.html`, bump `TERMS_V` in `src/main.js` to the new date (everyone agrees again on the
"Before you ski" screen; signed-in agreements are recorded on the server), run `python3 tools/eula_text.py`, paste the new text
into App Store Connect. `tests/legal.test.js` fails if the date, the EULA text, the route-guidance notice, Apple's minimum
terms, the device limit or the privacy manifest fall out of step.

## Apple's minimum EULA terms: where each is met

Source: Apple, "Instructions for Minimum Terms of Developer's End-User License Agreement" (the page could not be opened from
the build environment; the ten points below are Apple's published list, also cross-checked against secondary copies).

| # | Apple requirement | Terms section |
| --- | --- | --- |
| 1 | Acknowledgement: agreement between developer and user only, not Apple; developer solely responsible for the app and content | 15a "Who the agreement is with"; 1 |
| 2 | Scope of licence: non-transferable, on Apple-branded products the user owns or controls, under the Usage Rules (Family Sharing, volume purchasing, Legacy Contacts) | 15a "Your licence"; 2 |
| 3 | Maintenance and support: developer solely responsible; Apple has no obligation | 15a "Maintenance and support" |
| 4 | Warranty: developer responsible; Apple refunds the purchase price on failure; no other Apple warranty obligation | 15a "Warranty"; 13 |
| 5 | Product claims: developer, not Apple, handles product liability, legal or regulatory non-conformity, consumer protection and privacy claims | 15a "Product claims"; 14 |
| 6 | Intellectual property: developer, not Apple, handles investigation, defence, settlement and discharge of infringement claims | 15a "Intellectual property" |
| 7 | Legal compliance: not in an embargoed or "terrorist supporting" country, not on a prohibited-party list | 15a "Legal compliance" |
| 8 | Developer name and address, with contact for questions, complaints and claims | 1; 15a "Questions and complaints"; Contact |
| 9 | Third-party terms: user must comply with applicable third-party terms (e.g. wireless data service) | 15a "Third-party terms" |
| 10 | Third-party beneficiary: Apple and its subsidiaries may enforce the EULA | 15a "Apple as a third-party beneficiary" |
| DPLA 3.3.3 | Apps with real-time route guidance: the EULA must carry "YOUR USE OF THIS REAL TIME ROUTE GUIDANCE APPLICATION IS AT YOUR SOLE RISK. LOCATION DATA MAY NOT BE ACCURATE." | the box at the top; 3 (word for word, twice) |
| Media Services | The EULA may not set usage rules that conflict with Apple's Media Services Terms | 15a takes priority for App Store use; 2 adds only restrictions Apple's rules allow |

Other platform rules the app and pages meet, checked against the code:

- Account deletion in the app (App Review 5.1.1(v)): More → SkiWithMe Pass → Delete my account; terms 4, privacy policy.
- Subscriptions (App Review 3.1.2): the pass screen shows each plan's length and price from the store, Restore purchases,
  Manage subscription, and links to the Terms and Privacy policy; terms 5-6 describe renewal and cancelling. The App Store
  listing must also link the Terms (the custom EULA does this).
- Location (App Review 5.1.1, 5.1.5, 2.5.4): the app explains location before iOS asks; background location only while
  recording, sharing with a group or following directions; group sharing is announced before creating or joining.
- Attribution: OpenStreetMap (ODbL), MET Norway (CC BY 4.0), US National Weather Service, MapLibre and OpenFreeMap are credited
  on `/legal/credits`, linked from the app.
- Privacy manifest: `PrivacyInfo.xcprivacy` declares no tracking and the ten data types.

## SkiWithMe risks the terms address (section 3 unless noted)

Inherent risks of skiing; injury, death, collisions, property damage (3, 17); map and 3D terrain errors; ratings; directions and
spoken turn-by-turn guidance; GPS accuracy, delay and loss; closures, hours, restricted terrain, lift status; avalanches,
weather, forecasts, radar; group positions and meeting points; directions to friends; background location and battery; motion
lock limits and the passenger switch (10 minutes); the SOS screen (numbers from public sources, no automatic call); offline maps
out of date; statistics and replays as estimates; other skiers' reports and lift waits (3, 10); third-party data (3, 11);
outages (3). No feature is described as making skiing safe.

## Every file changed in this pull request

| File | Change | Why |
| --- | --- | --- |
| `public/legal/terms.html` | Rewritten as the Terms of Use and End-User Licence Agreement: who we are, licence, a full safety section, account, free and paid features, buying and cancelling per platform, privacy summary, group rules, contributions, suspension, disclaimers, liability with consumer carve-outs, Apple (15a) and Google (15b) sections, disputes, changes | Apple's route-guidance notice and minimum EULA terms; one agreement for website, apps and stores; the audit's findings |
| `public/legal/privacy.html` | Seven corrections (group sharing starts on create/join; display name and rider leave the phone in a group; member number; report spot can be your position, exact spot and time kept; forecast pins send the pin's position; MapLibre/OpenFreeMap hosts; request logs) | They did not match the code |
| `public/legal/refunds.html` | First line now says the Paddle rules are for website purchases | It read as if every pass were sold by Paddle |
| `src/main.js` | `TERMS_V` 2026-12-11; location explanation names group sharing; group sharing notice above the Create and Join cards and in the start screen's Join a group box | Everyone agrees to the revised terms; clear notice before sharing starts |
| `src/i18n/*.js` (10 files) | The location explanation (phrase 766) in all ten languages | Same text in every language |
| `ios-beta/PrivacyInfo.xcprivacy`, `ios-beta/configure.py` | New privacy manifest, copied into the Xcode project at build time | Apple's recommended manifest, matching the store answers |
| `tools/eula_text.py`, `docs/APP_STORE_EULA.txt` | The EULA as plain text, generated from the terms | One source of truth |
| `tests/legal.test.js` | Checks notice, date, Apple terms, device limit, EULA text, manifest | Stops the documents drifting apart |
| `docs/STORE_RELEASE.md` | Store privacy answers per the audit; EULA step | Correct App Store Connect and Play answers |
| `docs/PRIVACY_DATA.md`, `CLAUDE.md` | Notes for future work | Keep the next change consistent |

## Second pass (2026-12-11, after the owner's review request)

Where this section and the third pass below differ (24-hour promise, age questions, countries), the third pass applies.

What changed, and the source each change rests on:

- **Telephone number** (Apple minimum term 8 asks for the developer's address, telephone number and email): added to terms
  section 1, 15a "Questions and complaints", the Contact section and the privacy policy's contact. The number is
  +1 (959) 800-6492 (the owner's Google Voice business number); `tests/legal.test.js` checks a number is present. The same
  number goes into App Store Connect's EU trader details and the App Review contact.
- **Age.** The app is for a general audience and not directed at children. Under COPPA (16 CFR 312) collecting a child's precise
  location needs verifiable parental consent, which the app has no way to get, and Google Play bars apps that target only children
  from precise location. So: 13 or older (or the higher age a country sets for agreeing to online services alone, up to 16 under
  GDPR article 8) to create an account, buy, create or join a group, or send anything; under 18 with a parent's agreement; under
  13 only the map, with a parent, nothing sent. The old wording ("younger with a parent, who decides whether they share their
  location with a group") implied children could share their location, and was removed. No age gate was added: COPPA's
  "actual knowledge" standard applies to general-audience apps, and the terms and policy say we delete a child's data if we learn of it.
- **Age rating stays 4+.** Apple's current values (App Store Connect Help, "Age ratings values and definitions") put user-generated
  content, messaging and chat, and Shared Location at 4+ in the general table. Answer **Shared Location: Yes** (a required
  declaration since 16 November 2026, due for every app by 12 January 2027); Apple then shows A16 in Brazil and keeps 4+ elsewhere.
  Answer **User-Generated Content: No** (nothing is broadly distributed in the app: names and meeting points reach only the
  members of a private group, and report notes are not shown to other users in the app), **Messaging and Chat: No** (no messages
  between people), **Social media: No**, **Unrestricted web access: No**.
- **Group safety (App Review 1.2), built in this pass.** A word filter on display names and meeting-point names (replaced by
  "Skier N" / "Meeting point") and on map-report notes (`rude` and `unrude` in `worker/room.js`); the group's creator can remove a
  member, whose position is deleted and who cannot rejoin that group (`remove` message, `room.removed`); every member's card has
  "Report this person" (an email to hello@ with the group code and name); leaving was already possible. The terms (section 8) say
  reports are reviewed within 24 hours. This is a promise the owner must keep: read hello@ daily during the season.
- **Liability (section 14)** now excludes only loss we did not cause through breach or negligence (third-party data, inherent
  risks, outages outside our control) and unforeseeable indirect loss; the cap (greater of 12 months' payments and US$50) does not
  apply to death or injury caused by our negligence where the law forbids it, naming Connecticut (Hanks v. Powder Ridge,
  276 Conn. 314 (2005); Reardon v. Windswept Farm, 280 Conn. 153 (2006)), nor to fraud, gross negligence or wilful misconduct.
  EU and UK consumer law (Unfair Terms Directive 93/13 annex 1(a); UK Consumer Rights Act 2015 s.65) forbid excluding this anyway.
- **Indemnity** narrowed to deliberate misuse or breaking the law, never for what we caused, and not where consumer law forbids it.
- **Arbitration and class waiver removed; one-year claim limit removed.** AAA consumer arbitration needs the clause registered
  with AAA (a yearly fee, reported as $600 by the National Consumer Law Center), the business pays most fees of every case, and
  mass filings make that costly; several states limit contractual shortening of limitation periods for consumers (for example
  Texas Civ. Prac. & Rem. Code 16.070 requires at least two years). Disputes now go to small-claims court or the Connecticut
  courts, and consumers keep the right to sue at home where their law gives it.
- **Release (section 17)** now covers only the inherent risks of skiing and says it does not cover our negligence; the earlier
  release of claims "from your use of information in the app" could reach our own negligence, which Connecticut will not enforce.
- **Subscriptions** checked against the code: plans and lengths (`PLANS`), Day and Week queued behind a running one
  (`applyPurchase`), one free day per email address, Apple upgrade Season to Crew (immediate, prorated refund
  by Apple, as long as Crew is the higher level in the "SkiWithMe Pass" subscription group: `docs/PAYMENTS_SETUP.md` step D),
  website upgrade through Paddle, reminder emails only for website passes. One gap fixed: the terms now say the Android app has
  no Season to Crew upgrade (cancel in Google Play, then buy Crew), matching `docs/PAID_TIER.md`.

## Final corrections (2026-12-11, third pass)

- **Blocking by anyone (App Review 1.2, Google Play UGC policy):** every member's card has "Block this person": from then on
  neither member sees the other's position, name or meeting point in that group (`block` message, `room.blocks`, per-member
  `publicState`). With the word filter, "Report this person" (email with the group code and name), the creator's "Remove from the
  group" and leaving, groups have filtering, reporting, blocking and published contact details. The app shows no other content
  from other people: map-report notes are not shown in the app (only counts and kinds of problems).
- **Age check in the app:** the first time someone creates or joins a group (also from an invite link), signs in, turns on map
  help, sends a map report or reply, or sends ski-day feedback, the app asks the year of birth, neutrally (`ageOk` in
  `src/main.js`). Under 13: those features stay closed with "Ask a parent or guardian"; the answer is remembered so it cannot be
  re-tried at once. Only "ok" or "under" is kept on the phone; the year is never stored or sent. Tried in a browser (born 2000:
  goes on; born 2018: refused, remembered). The map itself stays open. This follows the FTC's COPPA guidance for general-audience
  services (ask age neutrally, do not invite a false answer, act on what you learn).
- **Moderation promise:** "within 24 hours" replaced by "We review reports promptly" (terms section 8). Apple 1.2 asks for timely
  action; a one-person company cannot guarantee a 24-hour response.
- **Android upgrades:** the terms say that cancelling a Season Pass in Google Play only stops the next renewal, the pass runs to the
  end of its paid year, and buying Crew while it runs means paying for both for the overlap (Google does not refund it by itself).
- **Countries (owner's decision, 2026-12-11):** the app is not offered in the EU, the EEA (Iceland, Liechtenstein, Norway), the
  UK, Switzerland, China mainland, South Korea or Russia. No GDPR, UK or Swiss representative is appointed.

## Fourth pass (2026-12-11, family sharing review)

Where this section and the passes above differ, this one applies.

**Family location sharing: what is built and what is not.**

| Who | Built today | Legal basis |
| --- | --- | --- |
| Adults | Create or join private groups, share live location, pause, leave, block, report | Opt-in when creating or joining |
| Teenagers 13 to 17 | Same as adults, so a teenager can share with their parents | COPPA does not cover 13+; a parent agrees to the terms for them (terms 1) |
| Children under 13 | Map only. The year-of-birth check closes groups, sign-in and everything sent to us | COPPA needs verified parental consent before collecting a child's location; the app has no way to get it |

Not built (proposed only, issue #331, draft PR #332): a parent-verified family mode for under-13s. Simplest compliant
route: the parent consents in the website checkout while paying for a pass (a card payment in a real transaction is a
method the COPPA rule lists), a signed form as the free fallback, the child linked to the parent's groups only. No new
paid service; Paddle's usual fee on the pass. Several days of work across server, website, app and legal pages, plus the
COPPA rule's written security programme and retention policy. Not practical for the first release (Connor decided on
2026-12-11 to hold it for a later update). Until then the terms (section 1, "Family location sharing") and the privacy
policy ("Children") say plainly that under-13 sharing is not offered yet and why, instead of leaving it unsaid.

**Corrections in this pass**

- Terms 1: the old text said you must be 13 "to accept these terms", which contradicted letting a child use the map with a
  parent. Now: 13 for accounts, groups and sending; under 18 a parent "must" (was "should") agree for them; a child under 13
  uses the map only if a parent agrees and supervises; new paragraph on family sharing as above.
- Terms 8: "can suspend the account" became "may suspend or close the account" because no suspension tool exists yet: it
  is a right under section 12, done by hand.
- **In-app reporting (self-review, same day).** "Report this person" used to open the phone's email app, which leaves the
  app; Google Play's user-content policy asks for an in-app system for reporting users. It is now a sheet in the app
  (reason: offensive name or meeting point, unwanted tracking, harassment, something else; optional note) sent over the
  group's connection; the group's room emails it to hello@ through Resend (`report` in `worker/room.js`, `reportEmail`).
  One report per member about the same person; the list is kept with the room and wiped with it. Needs the server deploy
  and new app builds. Privacy policy row rewritten to match.
- Privacy policy: a row for "Reports about a group member" (the email, kept up to 12 months), "offensive words are replaced"
  in public map reports (`unrude` in `worker/evidence.js`), and the family-sharing paragraph under "Children".
- Apple age rating: Messaging and Chat stays **No**. The app has no chat or messages; the only text one member types
  that others see is a display name and a meeting point's name (a label on a pinned place, 60 characters, word-filtered).
- `docs/STORE_RELEASE.md` said Play target audience "16 and over" in one place; corrected to 13+.

**Texas SB 2420 (found in this pass).** In force since about 4 June 2026, after the Fifth Circuit stayed the December 2025
injunction; the appeal is still undecided. Apple now gives Texas accounts made since then an age category and parent
consent, and says that where the law requires it developers "need to check the age of the people using your app with the
Declared Age Range API", handle significant-change consent (PermissionKit) and the consent-revoked server notification.
Google's Play Age Signals API returns signals for Texas accounts created after 28 May 2026. **The app uses neither.** It
is not an App Review requirement (Apple: "no changes to the App Review process") but it is a legal duty for apps offered
in Texas, enforced by the Texas Attorney General as a deceptive trade practice. California's Digital Age Assurance Act
(1 January 2027) asks apps to request the operating system's age signal too; Utah and Louisiana moved to 2027. 

**Built (Connor chose it on 2026-12-11; same PR, not merged):** `@capawesome/capacitor-age-signals` 0.5.2 (free, MIT,
wraps Declared Age Range and Play Age Signals; fits Capacitor 8). `window.SkiWithMeAge.check()` in `ios-beta/native.js`
asks the store at every app start, but only where the store says age assurance is required (so nobody else sees a
prompt). `src/agesignal.js` reads the range; `storeAgeCheck` in `src/main.js` stores it in the same `ageGate` answer as
the year-of-birth question (a store's "under 13" always wins; its "13 or over" never reopens an "under"). On "under 13"
the phone also leaves its group, switches map help off and signs out (without a signal, at the next start that has one). Any failure (iOS before 26.2, an old Play Store,
no entitlement) falls back to the question. Terms 1 and the privacy policy ("Children") say so.

What it does not do, and why that is acceptable for now:
- **Significant changes.** Texas lets the developer decide what a significant change is; Apple and Google then ask a
  minor's parent again. Our rule: an update is significant only if it changes the age rating or adds a way for users to
  reach each other or share more data (for example under-13 family sharing or chat). None is planned before launch, so
  PermissionKit's significant-change flow is not built yet; build it with the first such change.
- **Consent revoked by a parent (Apple `RESCIND_CONSENT`).** Apple itself stops the app from opening. Our server accepts
  the notification (`/api/apple/notifications`) and has nothing tied to the device to delete; the account, if any, stays
  until deleted.
- **Age rating of in-app purchases (Texas).** The passes carry the app's 4+ rating; Apple's StoreKit age-rating property is
  read from App Store Connect, nothing to code.

**Connor's steps (iPhone):** Apple Developer → Certificates, Identifiers & Profiles → Identifiers →
`app.builtbyroger.skiwithme` → tick **Declared Age Range** → Save; then Profiles → the App Store profile → Edit → Save
(regenerate) → Download; base64 it and replace the GitHub secret `IOS_PROFILE_BASE64`. Until then the iPhone build signs
without the entitlement (the workflow prints a warning) and only the year-of-birth question works. Android needs nothing.

## Fifth pass (2026-12-11, closing the open questions without a lawyer)

- **Texas SB 2420, developer duties.** Read from summaries of the enrolled text (the statute site cannot be opened from the
  build environment):
  - use the store's age category and consent to verify age, and use that data only for age limits, legal compliance and
    safety: done;
  - delete what the store provides once verification is done: only "ok" or "under" is kept;
  - a developer that relied on the store's data in good faith is protected from liability;
  - **a developer violates the act if it enforces its terms against a minor who agreed to them without the parental consent
    the act requires.**
  Added to terms section 1: where such a law applies, we do not enforce the terms against a minor without the parent's
  consent given through the store; the app's safety limits still apply. Remaining uncertainty: the Fifth Circuit appeal,
  and exactly what counts as "enforcing".
- **Connecticut.** `docs/DATA_PROTECTION_ASSESSMENT.md` is the written data protection assessment for location data
  (Conn. Gen. Stat. 42-522 and the minors' sections). The working version is in this public repository; Connor signs and dates a
  copy that is kept privately; review yearly.
- **Warranty disclaimer (terms 13)** is now in capitals and names merchantability. Under UCC 2-316, a disclaimer of
  merchantability must name it and be conspicuous, if the UCC applies to an app at all; it costs nothing to meet.
- **Liability, release and indemnity (14, 17)** re-read against Connecticut law: no change.
  - The release covers only the inherent risks of skiing and states that it does not cover our negligence. Hanks v. Powder
    Ridge refused a release of the business's own negligence; ours does not ask for one.
  - The cap does not apply to death or injury caused by our negligence, fraud, gross negligence or wilful misconduct.
  - The indemnity covers only deliberate misuse or breaking the law.
  - No arbitration clause and no shortened claim period.
  - Residual risk: a court can still read any clause narrowly. The safety notices (section 3) are the main protection.
- **About page inside the store apps** (`ios-beta/prepare.mjs`): website prices, Paddle and "add this site to your phone"
  are left out, so nothing in the apps points to buying outside the App Store or Google Play (App Review 3.1.1 and 3.1.3).
  The terms and refund policy still describe website purchases. They are legal text with no buy link, which is common.

## Sixth pass (2026-12-30, texts for release 1.4.0, #1012)

A draft for both owners to read, not legal advice. Where it differs from the passes above, this one applies.

- **Terms** (`TERMS_V` 2026-12-30, so everyone agrees again): 3 (map layers, rough outlook, powder alerts, steepness is not avalanche
  information, imported days, no risks for a badge), 4 (creating a group is free but needs an account), 5 (free and paid parts,
  crew of 6, free day per email address, powder alerts), 7 and 8 (totals shown to a group, for people 18 and over, exported files, invite links). Apple's
  notice, the under-13 rules, refunds, liability and disputes are unchanged.
- **Privacy policy:** rows for ski totals and powder alerts, the notification services as recipients, files and pictures of a ski day.
- **Store answers:** one new type, Apple "Fitness" (linked) and Google "Fitness info", for the totals shown to a group. The privacy
  manifest lists ten data types. Powder alert notifications on the website change no store answer.
- **Significant change (Texas), to decide:** our rule in the fourth pass calls an update significant when it "adds a way for users to
  reach each other or share more data". Showing totals to a group is new data between users, so by that rule it may be one.
  PermissionKit's significant-change flow is not built. Since 2026-12-30 comparing is for people 18 and over, and switching it on needs
  an answer that says so (`setCompare` in `src/main.js`). Still to do before the release: an owner confirms that this settles it and
  writes the reason here, or has the flow built first.

## What leaving countries out does, and does not do

- Store availability follows the country of the person's Apple Account or Google Play account, not where they are standing. A
  skier with a US account who travels to Zermatt or Val Thorens keeps the app and their pass, and every feature works there (the
  maps of European resorts stay in the app). No extra permission is needed from them or from you.
- People with a European account cannot download the app from the stores. The website (skiwithme.builtbyroger.app) is still
  reachable from Europe and Paddle can still sell passes there; only the store apps are restricted.
- Uncertainty: GDPR article 3(2)(b) also covers "monitoring the behaviour" of people while they are in the EU, which live location
  of a visiting skier could be argued to be. Leaving the storefronts out removes the clear case (offering the app to people in
  Europe) but cannot remove this one entirely. The practical risk for occasional travellers is low; it is not zero.

## Remaining blockers

1. **Seller is the LLC.** Paste this licence only once App Store Connect shows Built By Roger LLC as the seller (organization
   conversion finished). The licence and terms name the LLC; under the individual account the seller would not match.
2. **Shared Location: Yes** in the age-rating questionnaire (required for every submission since 16 November 2026).
3. **The merged build.** The block, remove, report, word filter and age check exist only in this pull request. Build 721 and the
   live server do not have them. Merge, publish a release, let the deploy and the new TestFlight build finish, try them on a real phone, then submit.
4. Call +1 (959) 800-6492 once to check it rings through to you: it is published in the licence and Apple's contact details.
5. **Texas age signals** (fourth pass): built in the same PR. Before the iPhone build that is submitted, add the
   Declared Age Range capability and a new signing profile (steps above), or the iPhone app ships without it.

## Store set-up

**App Store Connect** (in this order)
1. Membership: confirm the account shows Built By Roger LLC (organization). Until then, stop here.
2. Pricing and Availability → Countries or Regions: deselect all 27 EU countries, Iceland, Liechtenstein, Norway, the United
   Kingdom, Switzerland, China mainland, South Korea and Russia. Keep the same list for the in-app purchases (they follow the app).
3. Business (or the app's App Information) → EU Digital Services Act: declare trader, with Built By Roger LLC, the address,
   +1 (959) 800-6492 and hello@builtbyroger.app. Apple asks every developer to declare a status even without EU distribution;
   with the EU deselected it is not shown anywhere.
4. App Information → License Agreement → Edit → custom licence agreement → paste all of `docs/APP_STORE_EULA.txt` → apply to all
   countries or regions.
5. App Information → Age Rating → Edit: Parental Controls No; Age Assurance **Yes** (the app asks the year of birth before groups
   and accounts); Unrestricted Web Access No; User-Generated Content No; Social Media No; Messaging and Chat No; Shared Location
   **Yes**; Advertising No; every Mature Themes, Medical, Sexuality, Violence and Chance question **None**; Age Rating Override:
   **None**. Result 4+. Do not pick 13+: a parent can still let a child use the map, and the features that need 13 are age-checked.
6. App Privacy: the table in `docs/STORE_RELEASE.md` (Name, Precise Location, Other User Content and, from 1.4.0, Fitness linked; no tracking;
   since #552 "Other Data Types" also covers the "battery low" flag (on by default since 2026-12-17, switchable off), and motion and barometer readings stay
   uncollected because they never leave the phone).
7. Subscriptions → SkiWithMe Pass group: drag Crew Season Pass to **level 1** and Season Pass to **level 2** (level 1 is the
   highest). This is what makes Season to Crew an immediate upgrade with Apple's prorated refund, as the terms say.
8. App Information: Privacy Policy URL `https://skiwithme.builtbyroger.app/legal/privacy`; description ends with
   "Terms of Use (EULA): https://skiwithme.builtbyroger.app/legal/terms".
9. The version: choose the new build made by the first release after this pull request is merged; App Review Information: the review account, contact
   phone +1 (959) 800-6492, and the notes below.

**Google Play Console**
1. Production → Countries/regions: remove the same countries.
2. App content → Target audience and content: tick only **13-15, 16-17 and 18 and over**; "Could your app unintentionally appeal to
   children?" **No**.
3. App content → Content rating (IARC): users can interact or exchange content **Yes** (group names and positions); shares the
   user's current location with other users **Yes**; purchase of digital goods **Yes** (passes); chat and unrestricted internet
   **No**. Data safety per `docs/STORE_RELEASE.md`; data deletion URL: the privacy policy.
4. Store listing: add the Terms link to the full description.

## Builds and deployment

- **iPhone and Android: new builds needed** (bundled pages, group and age screens, ten language files).
- **Website and server: a deploy is needed**, which the next published release does (block, remove and the word filter run on the server). Phones
  with build 721 keep working against the new server.
- Nothing is merged, deployed or submitted by this pull request.

## Consistency check (done 2026-12-11)

Terms, privacy policy, refund policy, EULA text, in-app text, store answers and privacy manifest were compared with the code:
device limit 2 (`MAX_SESSIONS`), 180-day sign-out, one free day per email address, plans and seats
(`PLANS`), renewal reminders only for website passes, Paddle never in the apps, Restore purchases and Manage subscription,
deletion scope (`deleteAccount`), group sharing on create/join with pause and leave, 12-hour group retention, member number,
meeting point with setter's name, report place and time, local-only ski days and searches, third-party hosts and logs.

## App Review notes (add to the existing notes)

```
Safety and licence: the app shows directions with spoken turn-by-turn prompts on ski runs, so our custom EULA and in-app
Terms (shown before first use) include "YOUR USE OF THIS REAL TIME ROUTE GUIDANCE APPLICATION IS AT YOUR SOLE RISK.
LOCATION DATA MAY NOT BE ACCURATE."

Location: the app explains location use before iOS asks. Background location is used only while the skier records a ski
day, shares with a group or follows directions. Creating or joining a group starts sharing that skier's position with
the group; the Group screen says so before the buttons, and sharing can be paused or the group left at any time.

Motion lock: while the skier moves fast on the mountain the screen is covered ("Eyes on the snow"). A passenger can
unlock it for 10 minutes. The SOS button stays available on it.

Motion & Fitness: on by default (the terms screen at first start says so); the system's Motion & Fitness question comes
the first time the app tracks the skier on the map, and only if they allow it there does the app read the barometer and
motion activity, for steadier ski-day stats (vertical, lift and run detection, leaving walking and driving out). A switch
in More → Appearance & advanced turns it off. The readings stay on the phone and are never sent. Battery: when the
battery is low the app draws the map lighter and asks for fewer positions; while sharing with their group, the group
sees a "battery low" flag (never the level), on by default and switchable off on the Group screen and in More.

Groups: private, joined only with a code from a friend. Display names and meeting-point names are filtered for offensive
words; any member can block another (neither then sees the other); the creator can remove a member, whose
membership then cannot be used again;
anyone can leave; every member's card has "Report this person", an in-app form (reason and note) that our server
emails to us (normally at once), and we review reports promptly. Group
data is deleted 12 hours after last activity.

Age: the first time someone creates or joins a group, signs in or sends anything, the app asks the year of birth;
under 13, those features stay closed and only the map can be used. To review groups, use a birth year of 2000.

Account deletion: More → SkiWithMe Pass → Delete my account.
```

## Updating installed apps without a store build (#1033)

Can the apps fetch a newer web part (screens, texts, logic) from us, with no store review? **Small fixes and corrections: yes, on
our reading. New features: no, they go through a store build first.** Nothing is built. All pages were read on 2027-01-01 in the
stores' own text. This is Claude's reading, not legal advice.

| Rule | What it says (exact words) | What it means for us |
| --- | --- | --- |
| [Apple agreement](https://developer.apple.com/support/terms/apple-developer-program-license-agreement/) 3.3.1(B), updated 2026-10-29 | "Interpreted code may be downloaded to an Application but only so long as such code: (a) does not change the primary purpose of the Application" | Allowed: our web part is interpreted code. It must also not get round iOS security or open a store for other apps |
| Same agreement, 3.3.1(C) | "an Application may not provide, unlock or enable additional features or functionality through distribution mechanisms other than the App Store" | **The real limit:** no new feature this way without Apple's written approval |
| [App Review](https://developer.apple.com/app-store/review/guidelines/) 2.5.2, updated 2026-10-16 | Apps may not "download, install, or execute code which introduces or changes features or functionality of the app" | Stricter than 3.3.1(B) if read alone. A reviewer could quote it, so keep to fixes |
| App Review 4.7 | "software that is not embedded in the binary, specifically HTML5 and JavaScript mini apps and mini games" | On our reading not about us: we would replace our own screens, not offer mini apps |
| App Review 3.1.1, 3.1.3 | "If you want to unlock features or functionality within your app [...] you must use in-app purchase" | Passes stay with Apple in every update. The looser US rules on links do not change our choice |
| [Google Play, Device and Network Abuse](https://support.google.com/googleplay/android-developer/answer/16559646?hl=en) | The ban on self-updating "does not apply to code that runs in a virtual machine or an interpreter [...] (such as JavaScript in a webview or browser)" | Allowed for the web part; never for native code. Every other Play rule still applies to what we send |
| [Google Play, Deceptive Behavior](https://support.google.com/googleplay/android-developer/answer/17006354?hl=en) (Google's key considerations) | "Don't dynamically download and execute code from a remote source that introduces features or functionality not present during the app review." | Same limit as Apple's: no new features |
| [Google Play, Payments](https://support.google.com/googleplay/android-developer/answer/9858738?hl=en) | "apps may not lead users to a payment method other than Google Play's billing system" (exceptions need enrolment) | Passes stay with Google Play in every update |

**Conditions if we do it**
- **The website build must never reach the apps:** it contains Paddle's checkout and website prices. Each phone gets its own phone
  build (#1031 first), and the release stops if a bundle contains Paddle's checkout or is for the other platform.
- A release with a new feature, permission or plugin goes to the stores first. Someone decides "fix or feature" for each release.
- Reviewers get the same app as everyone else. Bundles are signed, and the app works with no signal and without any update.

**The two plugins** (read in their published packages and the makers' pages)

| | [Capawesome](https://capawesome.io/docs/sdks/capacitor/live-update) live-update 9.2.0 | [Capgo](https://capgo.app/docs/plugins/updater/self-hosted/getting-started/) capacitor-updater 9.1.9 |
| --- | --- | --- |
| Licence; Capacitor 9 (ours: 9.2.1) | MIT; yes | MPL-2.0 (changes to its own files must be shared); yes |
| Our own hosting | Yes, without their service: our code asks our server, then hands the plugin the address | Yes; its three addresses point to Capgo until changed |
| Signing | Yes, ordinary signed zip | Yes, through its encrypted bundle format |
| A bundle that does not start | Returns to the version **inside the store build**; the last good download needs our own code | Returns to the **last good version**, else the one in the store build |
| What is sent about the phone | Hosted by us: a random number per installation, with the download. Their service: also app, system and bundle versions | Random number, system and app versions, install source; crash and error reports unless switched off |
| Maker's hosted plan | [$19 a month](https://capawesome.io/pricing), 10,000 active users, then $1 per 1,000 | [$14 a month, or $140 a year](https://capgo.app/pricing/), 2,000 users; $33 a month (paid yearly) for 10,000 |

**Not confirmed:** how a reviewer weighs 2.5.2 against 3.3.1(B), and where a "fix" becomes a "feature" (neither store draws the line);
the size of a download for skiers; either plugin running in our apps (nothing installed, not tried on a real phone).

**Recommendation, WAITING FOR BOTH OWNERS' YES:** Capawesome's plugin, signed bundles on our own Cloudflare R2, for fixes only. No
monthly fee: [R2](https://developers.cloudflare.com/r2/pricing/) charges nothing for downloads, and 10 GB and 10 million reads a month are
free (shared with the maps). It contacts nobody until we ask it to, and we already use this maker. The price is our own work: the
version check, and the return to the last good download that #1033 asks for. Update `docs/PRIVACY_DATA.md` for the random number.

## Sources

- [Apple Developer Program License Agreement](https://developer.apple.com/support/terms/apple-developer-program-license-agreement/) (section 3.3.3, Location and Maps)
- [Apple: App privacy details](https://developer.apple.com/app-store/app-privacy-details/)
- [Apple: Minimum Terms of Developer's EULA](https://www.apple.com/legal/internet-services/itunes/dev/minterms/) (not reachable from the build environment)
- [Apple App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [Google Play Developer Program Policies](https://play.google.com/about/developer-content-policy/)
- [Apple: Age ratings values and definitions](https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions)
- [Apple: New age rating content descriptors (Shared Location)](https://developer.apple.com/news/?id=yxkh08us)
- [Apple: EU Digital Services Act trader requirements](https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-trader-requirements)
- [Google Play: Families policy and target audience](https://support.google.com/googleplay/android-developer/answer/9893335)
- [Hanks v. Powder Ridge, 276 Conn. 314 (2005)](https://law.justia.com/cases/connecticut/supreme-court/2005/276cr147.html)
- [NCLC on AAA consumer clause registry fees](https://library.nclc.org/article/using-aaas-rules-defeat-arbitration-requirements)
