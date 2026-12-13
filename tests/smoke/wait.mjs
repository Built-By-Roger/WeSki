// Waits shared by the smoke tests (#327): each waits for the thing itself, not for a fixed time that a slow machine can
// miss. One that never comes stops the test, saying what it was waiting for.

/** Wait until `fn(arg)`, run in the page on every frame, answers true. `what` finishes the sentence "waited for ...". */
export async function until(page, what, fn, arg = null, timeout = 30000) {
  try { await page.waitForFunction(fn, arg, { timeout }); }
  catch (e) { throw new Error(`waited for ${what}, which did not happen (${e.message.split('\n')[0]})`, { cause: e }); }
}

/** Inside the mountain: the start screen is gone and the flight down to the map is over. */
export const landed = (page) => until(page, 'the flight down to the mountain to end', () => {
  const d = globalThis.document;
  return d.querySelector('#start').classList.contains('hidden') && !d.body.classList.contains('flying');
}, null, 60000);

let calls = 0;
/** The element shows, none of its animations is running, and it kept one place and size for six frames in a row.
 *  (Not for an element with an animation of its own that never ends or holds its last picture: it never counts as still.) */
export const settled = (page, sel) => until(page, `${sel} to show and stop moving`, ({ sel, call }) => {
  const e = globalThis.document.querySelector(sel), r = e?.getBoundingClientRect();
  if (!r?.height || e.getAnimations().length) return false;
  const at = [r.top, r.left, r.width, r.height].join(), all = globalThis.__still ||= {}, was = all[call];
  if (was?.at !== at) { all[call] = { at, frames: 1 }; return false; }
  return ++was.frames >= 6;
}, { sel, call: ++calls });
