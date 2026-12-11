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

## Needs your confirmation or a lawyer

1. **Apple account in conversion.** The terms name Built By Roger LLC as the licensor. Publish only once the App Store seller is
   Built By Roger LLC (organization membership, Paid Apps Agreement in the LLC's name). If the app went out under the individual
   account, the seller name on the App Store would not match the licensor; the terms do not mention the membership at all.
2. **New positions in the terms to approve:** liability cap now the greater of 12 months' payments and US$50 (was payments only);
   explicit carve-outs for gross negligence and wilful misconduct; arbitration limited to people in the United States; indemnity
   limited where consumer law forbids it; English prevails over translations unless local law says otherwise. These make the
   terms more likely to be enforced; a lawyer should confirm them, especially the release (Connecticut does not enforce releases
   of negligence in recreational activities, which the terms already say).
3. **EU, UK and Swiss representative.** A company outside the EU offering an app to people there generally needs an EU
   representative under GDPR article 27 (and a UK representative; Switzerland's FADP has a similar rule for some processing).
   Not set up. Ask a lawyer or use a representative service before selling in those markets.
4. **EU trader status (Digital Services Act).** App Store Connect asks whether you are a trader for EU distribution; as a
   business you are, and Apple then shows the address, phone number and email on the EU App Store. The only address on file is
   an apartment; you need a phone number. Decide what to publish.
5. **Mainland China: exclude for now.** Apps in China's App Store need an ICP filing number, and apps that show maps need maps
   approved under China's surveying and mapping rules; location data has export limits. Recommend removing China mainland from
   availability.
6. **South Korea: review before including.** Korea's Location Information Act expects location-based services to be reported to
   the regulator, and group location sharing may count. Recommend excluding it until checked.
7. **Quebec (Canada):** Quebec's Charter of the French language requires standard-form consumer contracts to be offered in French.
   The terms are English only. Recommend a French version or legal advice before the Canadian launch; the app UI is already in
   French.
8. **Translations.** The terms and privacy policy are English only; the app is in ten languages. Japan, Germany, France and others
   expect consumer terms that people can read. The terms are not claimed to satisfy every country's law.
9. **Age.** The terms keep the current rule: 13 on your own (16 in the EU and UK), younger with a parent. Answer Apple's age-rating
   questions truthfully (location sharing with other users, public reports); Apple may give 13+. In Google Play, set the target
   audience to 13 and over, so the Families policy does not apply. No change to the app.
10. **Google Play account deletion link.** Google asks for a web address where people can ask for deletion without the app. The
    privacy policy's "Your choices and rights" (email request) can serve; a dedicated page is better.
11. **Google Play background location.** The Android app records with a foreground service; Play Console's location and
    foreground-service declarations (and possibly a video) must be filled in.
12. **Lift-waits threshold, privacy wording and the policy as a whole** have had no lawyer's read (this was already noted).

## Store set-up

**App Store Connect**
1. App Information → License Agreement → Edit → choose a custom licence agreement, paste the whole of `docs/APP_STORE_EULA.txt`,
   and apply it to every country or region where the app is offered. In territories without it, Apple's standard EULA would apply,
   which lacks the route-guidance notice.
2. Pricing and Availability: remove China mainland (and South Korea until reviewed).
3. App Privacy: the table in `docs/STORE_RELEASE.md` (Name, Precise Location and Other User Content now linked).
4. App Information: Privacy Policy URL `https://skiwithme.builtbyroger.app/legal/privacy`; in the description add
   "Terms of Use (EULA): https://skiwithme.builtbyroger.app/legal/terms".
5. Pick the new build made from this pull request after it is merged (not 721), and paste the review notes below.

**Google Play Console**
1. App content → Privacy policy: the URL above. Data safety: the answers in `docs/STORE_RELEASE.md`. Target audience: 13 and over.
2. Store listing: add the Terms link to the full description. Google has no EULA upload; the terms apply through section 15b.
3. Data deletion: the privacy policy URL (or a dedicated page).
4. Countries: the same exclusions as Apple.

## Builds and deployment

- **iPhone: a new build is needed.** The terms, privacy policy, terms version, location and group text and the privacy manifest
  are all inside the app. Build 721 has the old versions. Merging to `main` makes the new TestFlight build automatically.
- **Android: a new build is needed** for the same bundled pages and text (no manifest on Android).
- **Website and server:** merging deploys the website with the new pages. No server code changed, so no backend change.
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

Account deletion: More → SkiWithMe Pass → Delete my account.
```

## Sources

- [Apple Developer Program License Agreement](https://developer.apple.com/support/terms/apple-developer-program-license-agreement/) (section 3.3.3, Location and Maps)
- [Apple: App privacy details](https://developer.apple.com/app-store/app-privacy-details/)
- [Apple: Minimum Terms of Developer's EULA](https://www.apple.com/legal/internet-services/itunes/dev/minterms/) (not reachable from the build environment)
- [Apple App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [Google Play Developer Program Policies](https://play.google.com/about/developer-content-policy/)
