// Map Studio: keeping the owner's unsaved edits on the server as a draft (issue #210).
//
// Edits are sent a short while after the last change. The list is copied when the change is made (not when the timer
// fires), together with the mountain it belongs to, so picking another mountain inside that window can never save one
// mountain's draft with another's edits. Sends go one after another in order. `flush()` sends at once and waits;
// the page calls it before changing mountain or source. A failed send is remembered until a later send for the same
// mountain works, so the page knows to keep the edits in the tab rather than reload the server's older copy.
// `waitFor(promise)` holds every later send until the promise settles (Save: its server call deletes the draft, so a
// draft sent during it must arrive after it). Pure apart from the timer, unit tested in tests/studio.test.js.

export function createDraftSaver({ put, delay = 1200, onError = () => {}, setTimer = setTimeout, clearTimer = clearTimeout }) {
  let timer = 0, queued = null, seq = 0, failed = null;
  let chain = Promise.resolve();
  const inflight = new Map();                                   // mountain id -> sends not yet answered

  function send(job) {
    inflight.set(job.id, (inflight.get(job.id) || 0) + 1);
    const p = chain.then(() => put(job.id, job.edits)).then(
      () => { if (failed && failed.id === job.id && failed.seq <= job.seq) failed = null; return true; },
      (err) => { if (!failed || failed.seq <= job.seq) failed = job; onError(err, job); return false; },
    ).finally(() => { const n = inflight.get(job.id) - 1; if (n) inflight.set(job.id, n); else inflight.delete(job.id); });
    chain = p;
    return p;
  }
  function takeQueued() {
    clearTimer(timer); timer = 0;
    const j = queued; queued = null;
    return j;
  }

  return {
    /** Send this mountain's edits after the delay; a newer call replaces one not yet sent. */
    soon(id, edits) {
      clearTimer(timer);
      queued = { id, edits: [...edits], seq: ++seq };
      timer = setTimer(() => { const j = takeQueued(); if (j) send(j); }, delay);
    },
    /** Send what is waiting now and wait for every send. True when nothing is left unsaved. */
    async flush() {
      const j = takeQueued();
      if (j) send(j);
      await chain;
      return !failed;
    },
    /** Forget what is waiting (Save sends the edits itself). Sends already started still finish. */
    cancel() { takeQueued(); },
    /** Wait for the sends already started. */
    idle() { return chain; },
    /** Later sends wait until this promise settles. */
    waitFor(promise) { chain = chain.then(() => promise).then(() => true, () => true); },
    /** True while this mountain has edits waiting, being sent, or whose last send failed. */
    unsaved(id) { return (queued?.id === id) || inflight.has(id) || failed?.id === id; },
    /** The edits waiting to go (for a last send as the page closes), or null. */
    pending() { return queued ? { id: queued.id, edits: queued.edits } : null; },
    /** The owner chose to drop this mountain's unsaved edits: stop reporting its failed send. */
    forget(id) { if (failed?.id === id) failed = null; if (queued?.id === id) takeQueued(); },
  };
}
