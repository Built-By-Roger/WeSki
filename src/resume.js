// Opening the app again while in a group (#323). It rejoins the group, but the skier's location is shared again only once
// they tap "Resume sharing": the phone may have closed the app hours ago, with the skier long since somewhere else.

/**
 * The stored group setting to start with. saved: {code, sharing, resort, resume} or null; `resume` means the offer is
 * open, and stays in the setting so that closing the app again keeps the offer. reloaded: the person tapped Reload
 * inside the app moments ago, which carries on exactly as it was.
 */
export function reopened(saved, reloaded) {
  if (!saved || reloaded) return saved;
  return { ...saved, sharing: false, resume: !!(saved.sharing || saved.resume) };
}
