// The notice a parent reads and agrees to before adding a child under 13 to a group (issue #534,
// docs/FAMILY_SHARING_PLAN.md). One copy for the app's screen (src/main.js) and the confirmation email
// (worker/family.js), so both always say the same. A change to what it says needs a new FAMILY_NOTICE_V: every parent
// is then asked again before their next family group, and the consent records name the version each parent agreed to.
export const FAMILY_NOTICE_V = '2027-01-02';

/** How long after agreeing the confirmation email goes out ("email plus": a second, delayed message the parent can
 *  use to withdraw). The test site uses a shorter time (tools/preview/testsite.js) so it can be tried in one sitting. */
export const FAMILY_CONFIRM_MS = 24 * 60 * 60 * 1000;

/** Children one parent can add to one group. */
export const MAX_CHILDREN = 4;

/** The notice, as a title and plain sentences. The app translates them (src/i18n/*.js); the email is in English. */
export const FAMILY_NOTICE = {
  title: 'Adding a child under 13',
  points: [
    ['What we collect', 'From your child\'s phone: a nickname you or your child pick, and its location while your group is live. No account, no name, no email, no photo, no contacts.'],
    ['Who sees it', 'Only you. Other people in the group do not see your child, their nickname or where they are. Our server never sends it to them.'],
    ['How long we keep it', 'Only the newest location is kept, never a track. Your child\'s nickname and location are deleted the moment the group ends: when you close it, when you leave it, or 12 hours after the group was last used.'],
    ['Deleting it', 'Remove your child in the group screen, or close the group, at any time: everything about your child is deleted at once. Our host\'s automatic recovery copies can hold it for up to 30 days more. You can also withdraw your consent in the app or from the email we send you.'],
    ['Your consent', 'We record that you agreed, when, and to which version of this notice, with your account. A day later we email you to confirm, with a link to withdraw.'],
  ],
  agree: 'I am this child\'s parent or legal guardian, and I agree to my child\'s location being collected and shown to me as described above.',
};
