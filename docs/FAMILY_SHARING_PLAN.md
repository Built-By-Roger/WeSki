# Family sharing for children under 13 (issue #331)

Written 2026-12-11. **Status: options for Connor to choose from. Nothing in the app has changed.** This is research, not
legal advice: a short read by a lawyer is recommended before release (see "What a lawyer should read").

## The goal

A child under 13 with their own phone shares live GPS location with their parents inside a private group, and the
parent gives consent in a way the law accepts. Lowest cost, platform features first, no paid identity services unless
nothing else works.

## Where the app stands today

- Groups are temporary: a 6-character code, positions relayed through the group's Durable Object, the room wiped when
  the group ends or 12 hours after its last activity (`worker/room.js`, `docs/PRIVACY_DATA.md`). Nothing is kept
  afterwards. This is already good data minimisation and suits a children's feature.
- Creating a group needs a pass; joining is free.
- PR #330 (not merged) adds a neutral year-of-birth question before groups, sign-in, map help and reports. Under 13:
  "Ask a parent or guardian", and those features stay closed. The privacy policy says the app is not meant for
  unsupervised use under 13. App Store: 4+ with Age Assurance Yes; Google Play target audience 13+.

## The law that decides this

**COPPA (US, 16 CFR Part 312, amended in 2025; compliance required since 22 April 2026).** Precise location is a
child's "personal information". Before collecting it from a child under 13 the app must give the parent a direct notice
and get **verifiable parental consent** by a method "reasonably calculated, in light of available technology, to ensure
that the person providing consent is the child's parent". The rule lists methods that qualify:

| Method | Cost to us | Notes |
| --- | --- | --- |
| Signed consent form returned by post, fax or **scan/photo** | Free (our time to check it) | Slow: hours to a day |
| **Credit or debit card used in a real payment** (the card company notifies the holder) | Free: it is a pass purchase | Must be a monetary transaction, not just a card check |
| Toll-free phone call or video call with trained staff | Staff time | Not realistic for us |
| Government ID checked against a database, then deleted | About $1-2 per check (Stripe Identity, Persona) | Paid service |
| Knowledge-based questions; face matched to an ID photo (new in 2025) | About $1-3 per check | Paid service |
| "Email plus" and "text plus" (new in 2025) | Free | **Only for operators that do not disclose the child's information** |

"Disclose" includes releasing the child's information to anyone else and making it available to others in the
service. Showing a child's live position to other group members is a disclosure, so email plus and text plus are not
enough for a group that includes anyone other than the parent. Whether showing it **only to the consenting parent**
counts as a disclosure is not settled (parents have a separate right to see their child's data under 312.6, which
argues no). That is the one question worth a lawyer's answer if we want the free automatic method.

The 2025 amendments also require: separate consent before disclosing to third parties (we do not), a **written
information security programme** reviewed every year, a **written data retention policy** published in the privacy
policy, and deleting the child's data when no longer needed. Penalties are over $53,000 per violation.

The FTC's February 2026 policy statement relaxes enforcement only for data collected solely to check age. It does not
make Apple's or Google's parental approval count as COPPA consent.

**Apple and Google parental approval is not COPPA consent.** Apple's Ask to Buy, Screen Time, Declared Age Range and
PermissionKit, and Google's Family Link and Play Age Signals tell us a user is a supervised child and that a parent
approved the download or a change. The FTC has not approved any of them as a verifiable parental consent method (a
method can be submitted for approval under 312.12; none from the stores has been). Guides from law firms say the same:
the store's signal helps gate features but does not replace COPPA consent. They are still useful (see phase 2).

**State app-store laws.** Texas SB 2420 is in force (the Fifth Circuit stayed the injunction in June 2026; appeal
pending): developers must use the app store's age category and parental consent and tell the store about significant
changes. Utah and Louisiana moved their dates to 2027; California's Digital Age Assurance Act (AB 1043) and Alabama's
law start 1 January 2027 and require apps to request the operating system's age signal. These apply to the whole app,
not just this feature, and the native age-signal work below covers them.

**Connecticut (our home state).** The Connecticut Data Privacy Act treats precise location as sensitive data, and its
2023 amendments add duties for users known to be under 18; the Attorney General has named minors' geolocation consent
as an enforcement focus. Our opt-in for sharing already fits; show the child clearly when their location is being shared.

**Not offered:** the store apps are not offered in the EU, EEA, UK, Switzerland, China, South Korea or Russia (Connor,
2026-12-11), so GDPR's parental consent rules do not apply to them. The website is reachable from anywhere; family
sharing for children should be limited to US accounts at first.

## Apple and Google store rules

**Apple.** Guideline 5.1.4: apps that collect personal data (location included) from minors must comply with
children's privacy laws; take extra care. The app is not "primarily for kids", so it stays out of the Kids Category
(which would forbid third-party analytics and require a parental gate). Changes: App Store Connect privacy labels
already say Precise Location; the privacy policy must describe children's data; the age rating stays 4+. On iOS 26+,
**Declared Age Range** returns an age range shared by the person or their parent and whether parental controls are on,
and **PermissionKit** (iOS 26.2+) lets a child ask a parent in Messages for permission to communicate with someone;
it needs Family Sharing with Communication Limits switched on.

**Google Play.** Today the target audience is 13+. Allowing under-13 users means ticking the under-13 age groups, which
puts the app under the **Families policy** as a mixed-audience app: a neutral age screen (we have it), no ad or
analytics SDKs not approved for children (we have none), COPPA compliance, an accurate Data safety form. Precise
location is banned only for apps that target **only** children, so a mixed-audience app may use it. **Play Age
Signals** (beta) returns VERIFIED, DECLARED, SUPERVISED, SUPERVISED_APPROVAL_PENDING/DENIED and an age range, only in
places where the law requires it (the US states above, Brazil).

## Options

### Option 0: don't build it; point families to Apple Find My or Google Family Link

Free, nothing to build, no new legal duties. Parents see the child on a separate map, not in SkiWithMe, and none of
the ski features (which run, which lift, meeting points). Fallback only.

### Option A (recommended): parent verifies with a card payment, signed form as the free fallback

The parent proves who they are by paying for a pass with a card on the website (Paddle checkout), with the consent
notice and a consent tick box on the same page as the payment. That is a rule-listed method, it allows the child's
position to be shown to anyone in the parent's group, and it costs nothing extra: creating a group already needs a pass,
and the Crew Season pass (4 seats, $44.99) fits a family. A parent who does not want to pay on the web downloads a
one-page consent form, signs it and uploads a photo; Connor or Zach checks it (usually within a day) and marks it
approved in an owner screen.

- **Lawyer question:** whether a pass bought earlier counts, or whether the payment must be made as part of the
  consent. Safest: consent is given in the same checkout as a purchase or renewal.
- **App Store purchases do not count here:** Apple does not tell us who paid, so a pass bought in the iPhone app cannot
  serve as the verification. Those parents use the website checkout or the signed form.

### Option B: "parent-only" sharing with email plus or text plus

Free and instant: the parent enters an email address (or phone number), confirms by a link, and gets a second
confirmation message a day later that they can use to cancel. The child's position may then be shown **only to that
parent** (and possibly a second parent verified the same way), never to friends or older siblings in the group. Lowest
effort for parents, but it rests on the unsettled question above, and it shrinks the feature (no mixed groups).
Worth it only if a lawyer says showing a child's data to the consenting parent is not a disclosure.

### Option C: a paid verification service (ID check or face match)

Instant and automatic, allows full groups, about $1-3 per family through Stripe Identity, Persona or a COPPA consent
vendor (k-ID, PRIVO, SuperAwesome charge more and often a monthly fee). The parent uploads a driver's licence and a
selfie. Heavier for parents, a paid service, and it adds an identity processor to the privacy policy. Keep it in
reserve if card and form verification prove too slow.

### Why A

It is a method the rule names, costs nothing beyond the pass the parent needs anyway, uses services already connected
(Paddle, sign-in by email code), and allows the group to contain grown-ups other than the parent. The signed form
covers parents who bought in the app or do not want to pay on the web, at the cost of our time.

## The experience (Option A)

### Parent

1. On their own phone or the website: More, then **Family**, then **Add a child under 13**. Signed in with their
   own account (adult, passed the age check).
2. A short notice: what the app collects from the child (a nickname and live location while in a family group), who
   sees it (members of groups the parent creates), how long it is kept (deleted when the group ends or 12 hours after
   last use), that there are no ads, no selling and no map help for children, and the parent's rights (see, pause,
   delete, withdraw at any time). Link to the full privacy policy.
3. **Verify:** "Confirm with a card" opens the website checkout for a pass (Crew Season suggested), with the tick box
   "I am this child's parent or legal guardian and I agree to the notice above" before paying. Or "Sign a form
   instead": download, sign, upload; a message arrives when approved.
4. The parent types the child's nickname (first name or anything; no surname, no email) and gets a **6-digit link
   code** (and a QR code) valid for 15 minutes.
5. In the Family screen afterwards: the child's phone, "Pause sharing", "See what we hold" (the nickname, the linked
   phone, the consent record), "Delete and unlink", "Withdraw consent".
6. When the parent creates a group, linked children can join it; the parent sees them in the group like any member.

### Child

1. Installs SkiWithMe (on an Apple or Google child account, the parent approves the download as usual).
2. The first time they tap Group, the age question appears. Under 13 now shows **"Let a parent set you up"** with a
   field for the parent's link code (instead of the current dead end).
3. After the code: "You're linked to Mom's family" and the phone's location permission prompt.
4. The child can join only groups their parent created (or, if the parent allows it, groups the parent is in). Codes
   for any other group are refused. A banner shows whenever their location is being shared and with whom.
5. The child cannot sign in, buy, turn on map help, send reports or feedback. The map, runs, lifts, directions within
   the family group and the SOS button stay available.
6. The child can always stop sharing by leaving the group; the parent sees "sharing paused".

### Phase 2 (platform signals, also needed for Texas and the 2027 state laws)

On iOS 26+ ask **Declared Age Range** first and on Android ask **Play Age Signals**: when the store says the user is
under 13, skip the year-of-birth question and go straight to "Let a parent set you up"; when a supervised account's
parent revokes the app (Apple server notification, Play revoked-approval notice) unlink the child. Tell the stores
about the change as a "significant change" so supervised children's parents are asked again. Optionally, PermissionKit
lets the child ask the parent in Messages to approve joining a group.

## Development requirements

Size: about the size of the lift-waits work. Nothing here needs a new paid service.

- **Server (`worker/accounts.js`, `worker/stores.js`):** a `family` table in the Accounts Durable Object: parent
  account, consent method (card with Paddle transaction id, or form with reviewer and date), notice version, time;
  children (id, nickname, linked device token, created). Link codes (15 minutes, one use). Revoke and delete. Paddle
  webhook: record the consent when `custom_data` carries a consent request id.
- **Group rules (`worker/room.js`):** a member joining with a child token is accepted only into a group whose creator
  (or, if allowed, a member) is that child's parent; the child's name in the group is the nickname; withdrawing consent
  removes the child from every room at once. The 12-hour wipe stays.
- **Website:** a consent page (notice, tick box, checkout), the printable form, an upload for the signed form, and an
  owner-only review screen (could live beside Map Studio, owner accounts only).
- **App (`src/main.js`):** Family screen for parents, the child path after the age check, child mode limits, the
  sharing banner. New text in all ten languages.
- **Native (`ios-beta/`):** small Capacitor plugins for Declared Age Range and Play Age Signals (phase 2); Apple and
  Google notifications for revoked approval go to the Worker.
- **Tests:** server rules (child refused from other groups, revoke empties rooms, link code expiry), smoke test of the
  child path.
- **Legal pages:** a children's section in the privacy policy (what, why, who sees it, retention, parents' rights, how
  to contact us), the direct notice text, terms update, bump `TERMS_V`.
- **Store forms:** App Store privacy labels (unchanged types; mention children in the policy), App Review notes with a
  test parent and child; Play target audience adds under 13, Families policy declarations, Data safety form.

## Ongoing obligations once it is live

- Keep the written **security programme** (one page is enough for us: who has access, Cloudflare and Paddle as
  processors, how we would respond to a breach) and review it **every year**.
- Keep and publish the **retention policy**: child positions live only in the group room (wiped as today); the link,
  nickname and consent record are kept while the child is linked and deleted 30 days after unlinking or a year of no use.
- Answer parents' requests to see, delete or withdraw promptly (the Family screen does most of it; hello@ for the rest).
- Ask for fresh consent before any new use of a child's data (for example, if lift waits or map help ever included
  children).
- No ads, analytics or third-party SDKs that would receive children's data, now or later.
- Watch Texas (appeal pending), and the 1 January 2027 California and Alabama dates; check that the age-signal plugins
  keep working with each new iOS and Play library version.
- Optional: join an FTC-approved COPPA safe harbour programme (paid, a few thousand dollars a year); not needed.

## What a lawyer should read (one-time)

1. Whether the website card payment, as designed, is valid consent, and whether a pass bought earlier counts.
2. Whether showing a child's position only to the consenting parent is a "disclosure" (decides whether Option B is usable).
3. The direct notice, the privacy policy's children's section and the retention policy.

## Sources

- FTC amended COPPA rule, summaries: [Jones Day](https://jonesday.com/en/insights/2025/05/ftc-finalizes-amendments-to-coppa--rule),
  [National Law Review](https://natlawreview.com/article/amendments-ftc-coppa-rule-now-effect),
  [BBB National Programs](https://bbbprograms.org/media/insights/blog/coppa-amended)
- FTC age-verification policy statement (Feb 2026): [Hunton](https://www.hunton.com/privacy-and-cybersecurity-law-blog/ftc-issues-coppa-policy-statement-encouraging-adoption-of-age-verification-technologies),
  [Cooley](https://www.cooley.com/news/insight/2026/2026-03-02-ftc-issues-coppa-enforcement-discretion-policy-to-incentivize-use-of-age-verification-technologies)
- Apple: [Declared Age Range](https://developer.apple.com/documentation/declaredagerange/requesting-people-share-their-age-range-with-your-app),
  [PermissionKit](https://developer.apple.com/documentation/permissionkit), [WWDC25 session 293](https://developer.apple.com/videos/play/wwdc2025/293/)
- Google: [Play Age Signals](https://developer.android.com/google/play/age-signals/v3/use-age-signals-api),
  [significant changes](https://developer.android.com/google/play/age-signals/notify-significant-changes),
  [Families policy](https://support.google.com/googleplay/android-developer/answer/9893335)
- State laws: [Loeb on 2026 state laws](https://www.loeb.com/en/insights/publications/2026/06/childrens-online-privacy-2026-state-app-store-design-code-and-social-media-laws),
  [Texas SB 2420 status](https://www.texaspolicyresearch.com/texas-app-store-law-remains-in-effect-as-legal-fight-continues/),
  [Connecticut minors](https://www.jdsupra.com/legalnews/connecticut-signals-heightened-1646725/)
- Store age signals are not COPPA consent: [mojoauth guide](https://mojoauth.com/blog/apple-declared-age-range-google-play-age-signals)

The eCFR text of Part 312 could not be opened from the build container; check the method list against
https://www.ecfr.gov/current/title-16/part-312 before building.
