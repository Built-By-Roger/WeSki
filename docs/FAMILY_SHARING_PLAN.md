# Family groups: a child under 13 in a parent's group (issue #534)

Rewritten 2026-12-15 around the design the owner chose (it replaces the options paper of issue #331, PR #332).
**Status: built on the branch `claude/family-groups`, on the test site for trying. Not tried on a real phone.**

**This is not legal advice.** It is our reading of the rules, written by the build sessions. Before the feature reaches
the live site, pay for **one review by a privacy lawyer** who knows COPPA (an hour or two of their time; the questions
are listed at the end). That is the only paid step this plan asks for.

## What it does

A parent adds their child (under 13) to a group the parent starts. Only the parent sees the child. Nobody else in the
group can see the child, the child's nickname or where the child is, and the server never sends it to them.

### The parent

1. Signs in with their own email (More → SkiWithMe Pass). The consent is tied to that account.
2. On the Group screen, before creating, switches on **"This group includes a child under 13"**.
3. Taps Create. A short notice opens (text in `src/familynotice.js`, version `FAMILY_NOTICE_V`):
   - **What we collect:** a nickname and the child's location while the group is live. No account, name, email, photo
     or contacts.
   - **Who sees it:** only the parent.
   - **How long we keep it:** only the newest position, never a track; deleted the moment the group ends (the parent
     closes or leaves it, or 12 hours after its last activity).
   - **Deleting it:** remove the child or close the group at any time; withdraw consent in the app or from the email.
   - **Your consent:** recorded with the account (when, which notice version); a confirmation email a day later with a
     link to withdraw.
4. Ticks "I am this child's parent or legal guardian…" and taps **Agree and start the group**. The server records the
   consent and creates the group.
5. In the group, the **Children** card: **Add a child** shows a QR code and a typed code (`ABCDEF-GHJKMN`), valid once
   for 10 minutes. Then each child shows with a "child" tag and **Remove and delete**.
6. Everyone else who joins (with the group code) waits. The parent sees them under **Waiting to join** with **Let in**
   and **Refuse**. A refused person is told "The group creator did not let you in" and cannot come back as the same
   phone.
7. **Withdraw my consent** ends every family group of that parent at once and deletes the children's data.
8. Leaving the group as the parent ends it for everyone (the app warns first).

### The child's phone

1. Points the camera at the QR code. It opens the website with `?child=CODE-INVITE` (in the phone apps too: the QR
   holds the live website's address). Or, in the app, types the code into **Join Group**.
2. No age question, no account, no name, no email, no photo. Picks a **nickname** (only the parent sees it).
3. Sees **Your parent's group**: the parent and themselves, with "Only (parent) sees where you are". The child's phone
   cannot set meeting points, send messages, block, report, invite or remove (the server refuses them).
4. If the store says the phone belongs to a child under 13 (the Texas age check in the phone apps), the app keeps the
   child in this group instead of leaving it, as it does for other groups.
5. A child who answered "under 13" first is told on "Ask a parent or guardian" that a parent can add them, and how (#1065).
   Both ways in still work after that answer: a child code is let through without the age question.

An invite link (#1027) changes none of this. A link to another group is refused where the child joined the parent's group in
that same browser, or in the app when the link opens it (#1089). Anywhere else, such as the website when the child joined in the app, the link cannot tell: the
year-of-birth question is the guard there, as with a typed code. Someone who opens a link with the family's group code waits for the parent like anyone who typed it.

## Where the rules live (the server decides, not the app)

| Rule | Code |
| --- | --- |
| Creating a family group needs a current consent of the current notice version (`403 family_consent`) | `worker/index.js` `createGroup`, `worker/stores.js` `familyOk` |
| The room records the parent's key (`room.family.pk`); before the parent arrives nobody else may join (`not_open`) | `worker/room.js` `hello` |
| A child joins only with an unexpired, unused child code; 10 wrong codes clear all codes; at most 3 codes at once, 4 children | `worker/room.js` `hello`, `invite` |
| Everyone else in a family room waits (`wait`) until the parent approves; at most 10 waiting | `worker/room.js` `hello`, `approve`, `remove` |
| A child is shown only to the parent and to itself; waiting people see only themselves and are hidden from all | `worker/room.js` `publicState` |
| The room's member count and public info leave children and waiting people out | `worker/room.js` `roomInfo` |
| A child may only send its position, pause sharing, keep-alive and leave | `worker/room.js` `act` |
| Removing a child deletes it outright (no "removed" record); the parent leaving closes the room | `worker/room.js` `remove`, `leave` |
| The child code reaches only the parent's phone | `worker/index.js` `GroupRoom` |
| Consent record, delayed email, withdraw link, withdraw ends the groups | `worker/stores.js` (`family_consents`), `worker/family.js`, `worker/index.js` `/api/family/*` |

Tests: `tests/family.test.js` (room rules, a full room with fake sockets, the consent and email flow, the withdraw page)
and `tests/qr.test.js` (the QR maker, `src/qr.js`, read back by an independent decoder in the test; not yet checked
with a phone camera).

## Consent: COPPA "email plus"

COPPA (16 CFR Part 312, amended 2025, compliance since 22 April 2026) treats a child's precise location as personal
information: we need a direct notice to the parent and **verifiable parental consent** before collecting it. The rule
lists methods. **"Email plus"** is allowed only for an operator that does **not disclose** the child's information
(that includes making it available to other users). That is why the design is parent-only: the child's data goes to the
parent and to nobody else.

How we do it:

- The parent proves they hold the email address by signing in with a one-time code sent to it.
- Signed in, they read the notice and agree in the app. We record account, time, notice version and the site used
  (`family_consents`).
- **24 hours later** (`FAMILY_CONFIRM_MS`) the Accounts store's alarm sends the "Please confirm" email: the notice again
  and a link to withdraw. Only a scrambled (hashed) form of the link is stored. If sending fails it retries every hour,
  24 times. The email goes through Resend, the service the app already uses for sign-in codes: no new service, no new
  secret.
- Withdrawing (link, or the app's **Withdraw my consent**) marks the consent withdrawn and ends every group the parent
  created as a family group, which deletes the children's data at once.
- A consent is per account and per notice version. A new notice version asks again.

The other listed methods (card payment, signed form, ID check) stay possible later if we want children to be seen by
other group members. That would need one of them.

## Retention (also in the privacy policy)

| Data | Kept |
| --- | --- |
| Child's nickname, newest position, member number and key | In the group room only. Deleted when the group ends (closed, parent leaves, 12 h without activity, consent withdrawn) or at once when the parent removes the child |
| Child codes, the waiting list | In the group room; codes expire after 10 minutes; all gone when the group ends |
| Consent record (account, time, notice version, site, email due/sent, hashed withdraw link, withdrawn time) | With the parent's account, until the account is deleted, so we can show who agreed to what and when |

**Backups:** Cloudflare keeps a point-in-time recovery copy of each SQLite store for about 30 days. Deleted rows can
exist in that copy for that time; nobody reads it unless we restore. A lawyer should confirm the policy wording covers
this.

## Other laws and store rules

- **State laws:** Texas SB 2420 (in force; the app reads the store's age range, see `docs/APP_SCREENS.md`); California
  AB 1043 and Alabama from 1 January 2027; Utah and Louisiana in 2027. Connecticut treats precise location as
  sensitive data, with extra duties for minors.
- **Not offered:** the store apps are not offered in the EU, EEA, UK, Switzerland, China, South Korea or Russia, so
  GDPR's rules for children do not apply to them. The website is reachable from anywhere.
- **App Store and Google Play:** the forms to fill in are in `docs/FAMILY_STORE_STEPS.md`.

## Ongoing duties once it is live

- Keep a written **security programme** (one page: who has access, Cloudflare and Resend as processors, how we would
  handle a breach) and review it every year (the 2025 COPPA amendments require it).
- Keep the **retention policy** above published in the privacy policy, and delete children's data when no longer needed.
- Answer a parent who asks to see or delete their child's data (the app does most of it; email for the rest).
- Ask for fresh consent (new `FAMILY_NOTICE_V`) before any new use of a child's data. No ads, analytics or other
  services that would receive children's data.

## Questions for the lawyer (one review)

1. Is in-app consent from a parent signed in by an email code, plus the confirmation email 24 hours later with a
   withdraw link, a valid "email plus" under 312.5(b)(2)(vi)? Or must the consent itself be given by replying to an
   email?
2. Must the direct notice (312.4(c)) be **emailed before** we collect anything, rather than shown in the app with the
   email following a day later? (Changing this is small: send the first email at once.)
3. Is showing the child's position **only to the consenting parent** a "disclosure"? Our design assumes not (parents
   have their own right to see their child's data under 312.6).
4. Are the parent-approves-every-member rule and the "only the parent sees the child" rule enough, given that other
   adults in the group can still see the parent?
5. Is the retention wording right, including the ~30-day point-in-time recovery copy?
6. Any change needed in the terms (section 1 and 8) and the privacy policy's "Children" section?

## Sources

- FTC amended COPPA rule: [Jones Day](https://jonesday.com/en/insights/2025/05/ftc-finalizes-amendments-to-coppa--rule),
  [National Law Review](https://natlawreview.com/article/amendments-ftc-coppa-rule-now-effect),
  [BBB National Programs](https://bbbprograms.org/media/insights/blog/coppa-amended); the rule itself at
  https://www.ecfr.gov/current/title-16/part-312 (could not be opened from the build container; check before release).
- State laws: [Loeb on 2026 state laws](https://www.loeb.com/en/insights/publications/2026/06/childrens-online-privacy-2026-state-app-store-design-code-and-social-media-laws),
  [Texas SB 2420 status](https://www.texaspolicyresearch.com/texas-app-store-law-remains-in-effect-as-legal-fight-continues/).
- Store rules: see `docs/FAMILY_STORE_STEPS.md`.
