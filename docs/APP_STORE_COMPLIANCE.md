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
- Privacy manifest: `PrivacyInfo.xcprivacy` declares no tracking and the seven data types.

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
  (`applyPurchase`), free day per account and per network every 30 days, Apple upgrade Season to Crew (immediate, prorated refund
  by Apple, as long as Crew is the higher level in the "SkiWithMe Pass" subscription group: `docs/PAYMENTS_SETUP.md` step D),
  website upgrade through Paddle, reminder emails only for website passes. One gap fixed: the terms now say the Android app has
  no Season to Crew upgrade (cancel in Google Play, then buy Crew), matching `docs/PAID_TIER.md`.

## Remaining blockers and open points

Mandatory before submitting:

1. **Business telephone number**: done in the pages and EULA (+1 (959) 800-6492); still to enter in App Store Connect's trader details.
2. **Shared Location declaration** in the App Store age-rating questionnaire (required for any submission since 16 November 2026).
3. **Seller name.** The terms name Built By Roger LLC as licensor. Submit with this EULA once the Apple account shows the LLC
   as seller (organization conversion done, D-U-N-S verified, Paid Apps Agreement in the LLC's name). If the app must go out under
   the individual account first, the licensor should be the individual until conversion finishes; tell Claude and the terms
   can name both for that period.
4. **EU trader status** (Digital Services Act articles 30-31): selling passes makes the LLC a trader; Apple removes apps from EU
   storefronts without verified trader details (address, phone, email, shown publicly on the EU App Store page). Or leave the EU
   out of availability for now.

Not blocking submission, but known:

5. **GDPR article 27 / UK GDPR article 27 representative** for the EU and UK (ongoing location processing is not "occasional").
   No-cost choice: leave the EU, EEA, UK and Switzerland out of availability until one is appointed. Otherwise, a representative
   service (a yearly fee).
6. **China mainland: exclude** (ICP filing required for App Store China; maps need approval under China's surveying rules).
7. **South Korea: exclude until filed** (Location Information Act: operators, foreign ones included, must report a location-based
   service to the regulator; the KCC has referred unreported apps to police).
8. **Russia: exclude** (personal-data localisation law 242-FZ requires Russian citizens' data on servers in Russia).
9. **Quebec:** the Charter of the French language (as amended by Bill 96, in force since June 2023) requires standard-form
   contracts to be given in French first. Canada can't be partly excluded on the App Store; the risk is a complaint, not removal.
   A French version of the terms is the fix when wanted.
10. **New Jersey:** the Truth-in-Consumer Contract, Warranty and Notice Act penalises "where the law allows" wording that does
    not say which parts apply in New Jersey. Low risk at this size; noted, not changed.
11. **Google Play:** target audience 13+ (Families policy then does not apply); data deletion URL; location and foreground-service
    declarations (possibly a video).
12. Nothing here guarantees that a term will be enforced in a given court; the changes make the terms more conservative, not certain.

## Store set-up

**App Store Connect**
1. App Information → License Agreement → Edit → custom licence agreement: paste the whole of `docs/APP_STORE_EULA.txt` (after the
   phone number is in), for every country or region.
2. App Information → Age Rating → Edit: Shared Location **Yes**; User-Generated Content, Messaging and Chat, Social Media,
   Unrestricted Web Access, Advertising **No**; Parental Controls and Age Assurance **No**; every content question **None**.
   Result: 4+ (A16 in Brazil).
3. Business → EU Digital Services Act: trader, with the LLC's address, the business phone number and hello@builtbyroger.app (or
   remove the EU from availability).
4. Pricing and Availability: remove China mainland, South Korea and Russia (and the EU, EEA, UK and Switzerland if no
   representative yet).
5. App Privacy: the table in `docs/STORE_RELEASE.md` (Name, Precise Location and Other User Content linked).
6. Subscriptions → SkiWithMe Pass group: Crew Season Pass at a higher level than Season Pass.
7. Privacy Policy URL `https://skiwithme.builtbyroger.app/legal/privacy`; in the description add
   "Terms of Use (EULA): https://skiwithme.builtbyroger.app/legal/terms".
8. Pick the new build made after this pull request is merged (not 721), and paste the review notes below.

**Google Play Console**
1. App content → Target audience and content: **13-15, 16-17 and 18 and over** only (no age group under 13). Answer that the app
   does not appeal to children.
2. App content → Privacy policy URL; Data safety per `docs/STORE_RELEASE.md`; Data deletion: the privacy policy URL.
3. Content rating (IARC questionnaire): users interact (group members see names and positions): Yes; shares user location with
   other users: Yes; no chat, no unrestricted user content. Expect "Users Interact, Shares Location" notices.
4. Store listing: add the Terms link to the full description (Play has no EULA field; terms section 15b applies).
5. Countries: the same exclusions as Apple.

## Builds and deployment

- **iPhone and Android: new builds needed.** The bundled terms and privacy pages, the group screens (remove, report) and ten
  language files changed. Build 721 has the old versions.
- **Website and server: a deploy is needed**, which merging does: the server now filters names and handles "remove" in groups.
  Phones with build 721 keep working against the new server (they never send "remove").
- Nothing is merged, deployed or submitted by this pull request.

## Consistency check (done 2026-12-11)

Terms, privacy policy, refund policy, EULA text, in-app text, store answers and privacy manifest were compared with the code:
device limit 2 (`MAX_SESSIONS`), 180-day sign-out, one free day per account and per network in 30 days, plans and seats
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

Groups: private, joined only with a code from a friend. Display names and meeting-point names are filtered for offensive
words; the creator can remove a member, who cannot rejoin; anyone can leave; every member's card has "Report this
person", which emails us, and we review reports within 24 hours. Group data is deleted 12 hours after last activity.

Account deletion: More → SkiWithMe Pass → Delete my account.
```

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
