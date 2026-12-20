# Store forms for family groups (a child under 13 in a parent's group)

Plain steps for the owner, for when family groups go into a release that also goes to the App Store and Google Play.
The general store steps are in `docs/APP_STORE_COMPLIANCE.md` ("Steps") and `docs/STORE_RELEASE.md`; this page says
only what changes, or what to check again, because of family groups (`docs/FAMILY_SHARING_PLAN.md`).

Checked against the official pages on 2026-12-15 (links at each step). These pages change: if a screen looks different,
follow the page, and tell a session so this file can be corrected. **Not legal advice**: the one lawyer review in
`docs/FAMILY_SHARING_PLAN.md` should look at these answers too.

Short version: **nothing about the app's category or audience changes.** The app stays a general app for everyone,
4+ on the App Store and 13+ as its target audience on Google Play. A child is a guest added by a parent, without an
account. What changes: one Apple age-rating answer (Parental Controls), the review notes, and checking that the privacy
answers mention what a child's phone sends.

## App Store Connect (Apple)

1. **Do not choose the Kids Category.** The app is not made for children (guideline 1.3 and 5.1.4). Do not write "for
   kids" in the name, subtitle, icon, screenshots or description either: guideline 2.3.8 forbids implying that children
   are the main audience of an app outside the Kids Category.
   [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
2. **Age rating** (Apps → SkiWithMe → App Information → Age Ratings → Edit):
   - **Parental Controls: Yes** (changed from No). The app now has controls for a parent: approving who joins a group
     with their child, removing the child, withdrawing consent. Apple lists Parental Controls as an in-app control that
     keeps the rating at 4+.
   - Age Assurance **Yes** and Shared Location **Yes**: unchanged.
   - Every other answer unchanged (Messaging and Chat No: a child's phone cannot send text). Age category / override:
     **Not Applicable** (not "Made for Kids").
   - The result should still be **4+** (A16 in Brazil). If it shows anything else, stop and ask a session before
     submitting: in Texas a change of age rating counts as a "significant change" that parents must approve again.
   [Set an app age rating](https://developer.apple.com/help/app-store-connect/manage-app-information/set-an-app-age-rating),
   [Age ratings values and definitions](https://developer.apple.com/help/app-store-connect/reference/age-ratings),
   [Declared Age Range and significant changes](https://developer.apple.com/news/?id=2ezb6jhj)
3. **App Privacy** (App Privacy → Edit): the types stay the ones in `docs/STORE_RELEASE.md`. Apple asks for everything
   the app collects, including from children, so check these three say what a child's phone sends:
   - **Precise Location**, linked, App Functionality: a child's position, held in the group with the nickname.
   - **Name**, linked, App Functionality: the child's nickname (it counts as a name).
   - **User ID**, linked, App Functionality: the child's random member number in the group.
   - **Tracking: No.** Nothing goes to advertisers or data brokers.
   [App privacy details](https://developer.apple.com/app-store/app-privacy-details/)
4. **Privacy policy link**: unchanged (`/legal/privacy`). Its "Children" section now describes family groups, which
   guideline 5.1.4(b) asks of any app that can collect location from a minor.
5. **App Review notes** (the version → App Review Information → Notes): add a paragraph like this:
   > Family groups: a signed-in parent can add a child under 13 to a group they start (Group → "This group includes a
   > child under 13" → notice → agree). The child's phone scans a one-time code and picks a nickname; it has no
   > account. Only the parent sees the child; the server does not send the child's location to anyone else, and the
   > parent approves every other person who joins. Consent is recorded and confirmed by email a day later
   > (COPPA "email plus"). Privacy policy section "Children".
   Give the review account (already in the notes) the steps to try it, if they ask.
6. **Texas and other age-range laws**: nothing new to submit. Family groups do not change the age rating if step 2 is
   followed, so no significant-change notice is needed.
   [Texas law in force from 4 June 2026](https://developer.apple.com/news/?id=sg176nne)

## Google Play Console

1. **Target audience and content** (Policy → App content → Target audience and content): **keep 13-15, 16-17 and 18
   and over**, and "Could your app unintentionally appeal to children?" **No**. The app is designed for teenagers and
   adults; a child uses it only as a guest added by a parent. Ticking any age group under 13 would put the whole app
   under the Families policy.
   [Target audience and content](https://support.google.com/googleplay/android-developer/answer/9867159)
   - This is a judgment call, and the lawyer should confirm it. If Google's review says the app must declare children,
     tick **"Ages 9-12"** too (it becomes a "mixed audience" app). The app already meets the Families policy for that:
     it asks the age neutrally, has no ad or analytics SDK, needs an adult to turn on the child's sharing, and precise
     location is banned only for apps that target **only** children.
     [Families policy](https://support.google.com/googleplay/android-developer/answer/9893335)
2. **Data safety** (Policy → App content → Data safety): the answers in `docs/STORE_RELEASE.md` already cover a
   child's phone: Location → **Precise location**; Personal info → **Name** (Google's description includes a
   nickname); **User IDs**. Purpose App functionality; not shared with third parties; encrypted in transit; deletion
   possible. Do **not** tick the "committed to follow the Play Families Policy" badge unless step 1 changed to include
   children.
   [Data safety form](https://support.google.com/googleplay/android-developer/answer/10787469)
3. **Content rating** (IARC questionnaire): unchanged (users interact Yes; shares location Yes; digital purchases Yes;
   chat No).
4. **Age signals**: nothing new. The Android app already reads the store's age range where the law requires it
   (`docs/APP_SCREENS.md`); a child in a family group stays in it.
   [Play Age Signals](https://developer.android.com/google/play/age-signals/overview),
   [Age signals in the Console](https://support.google.com/googleplay/android-developer/answer/16585319)

## Before you press submit

- The privacy policy and terms on the live site show the family group text (they go live with the release).
- The lawyer review is done, or you have decided to release without it (not recommended).
- Family groups were tried on two real phones (a session cannot do this).
