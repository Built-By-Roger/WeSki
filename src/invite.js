// "Invite your crew" (#606): the message a group's member sends to friends, and how it is sent. Nothing goes to our
// server: the phone's share sheet where there is one (iPhone Safari and the iPhone app's web view, Android Chrome),
// else the message is copied to paste anywhere, else the code is shown to read out.
// The link opens the join box with the code filled in (src/joinlink.js); the code is in the text too, to read out or type.
import { t } from './i18n.js';
import { joinLink } from './joinlink.js';

/** "Ski with me on SkiWithMe — join my group with code ABC123: https://…/join#ABC123" in the chosen language. */
// (site first: ios-beta/prepare.mjs puts the live address in place of "location.origin, S.group.code" in the phone apps)
export const inviteMessage = (site, code) => t('Ski with me on SkiWithMe — join my group with code {0}: {1}', code, joinLink(site, code));

/**
 * Share `text`: 'shared', 'cancelled' (the person closed the share sheet), 'copied', or 'failed' (nothing worked).
 * A share sheet that refuses (not allowed here, or no app to share to) falls back to copying.
 */
export async function shareInvite(text, nav = globalThis.navigator) {
  if (typeof nav?.share === 'function') {
    try { await nav.share({ text }); return 'shared'; } catch (e) { if (e?.name === 'AbortError' || e?.name === 'InvalidStateError') return 'cancelled'; }
  }
  try { await nav.clipboard.writeText(text); return 'copied'; } catch { return 'failed'; }
}
