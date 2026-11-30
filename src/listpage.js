// Long search lists: redraw once typing pauses, and draw only the first rows (the rest behind "Show more").
// The mountain list is meant to grow past 2,000; drawing every row on every key made typing slow on a phone.

/** How long to wait after the last key before redrawing a list. */
export const TYPE_WAIT_MS = 120;
/** Rows drawn at first, and how many more each "Show more" adds. */
export const LIST_FIRST = 50, LIST_STEP = 100;

/** fn runs once, `ms` after the last call; each call before then starts the wait again. */
export function debounce(fn, ms = TYPE_WAIT_MS) {
  let timer = null;
  const run = (...args) => { clearTimeout(timer); timer = setTimeout(() => { timer = null; fn(...args); }, ms); };
  run.cancel = () => { clearTimeout(timer); timer = null; };
  return run;
}

/** The rows to draw now (the first `max`) and how many wait behind "Show more". */
export function pageRows(list, max) {
  return { rows: list.slice(0, max), more: Math.max(0, list.length - max) };
}
