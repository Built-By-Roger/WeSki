// App error notes (#317): when something breaks on a phone (a screen throws, the 3D map fails to build, the graphics
// chip drops the map), the app sends the owners a short note so problems that only happen on some phones do not stay
// invisible. Private by design: the note carries the error text and the top of its stack with web addresses cut down
// to file names, the screen, the app version, the mountain and whether it is the website or the iPhone/Android app.
// Never a position, email, account, group code or member id: scrub() removes anything that looks like one before the
// note leaves the phone, and the server (worker/clienterrors.js) runs the same scrub again. See docs/PRIVACY_DATA.md.

export const MAX_NOTES = 5;           // notes one app session may send
export const MAX_MESSAGE = 300;       // characters of the error text
export const MAX_STACK_LINES = 5;     // lines of the stack
export const MAX_LINE = 160;          // characters per stack line
export const KINDS = ['error', 'rejection', 'map', 'webgl'];
export const MAP_WEBGL_QUIET_MS = 30e3;

// errors that say nothing useful (another site's script, a browser's own resize warning)
const NOISE = /^(Script error\.?|ResizeObserver loop (limit exceeded|completed with undelivered notifications)\.?)$/i;
const FILE_EXT = '(?:m?js|css|json|html?|map|wasm)';
const EMAIL_FILE = new RegExp(`\\.${FILE_EXT}$`, 'i');
const linePos = (s) => s.match(/(?::\d+){1,2}$/)?.[0] || '';

/** Remove from a piece of error text anything that could say who or where someone is. */
export function scrub(text) {
  return String(text ?? '')
    // emails first; a Safari stack line ("draw@index-Ab12.js:3:4") is a function and a file, not an address
    .replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, (m, at, s) =>
      (EMAIL_FILE.test(m) || /^:\d/.test(s.slice(at + m.length)) ? m : '[email]'))
    // web addresses (and app-local ones) become the file name only, without query or hash
    .replace(/\b(?:https?|wss?|capacitor|file|blob|webkit-masked-url|chrome-extension|moz-extension|safari-web-extension):\/\/[^\s()<>"'`]*/gi, (u) => {
      // keep the ":line:col" a stack line puts after the file, even after a query
      const pos = linePos(u);
      const path = u.slice(0, u.length - pos.length).replace(/^[a-z-]+:\/\/[^/]*/i, '').replace(/[?#].*$/, '');
      const name = path.split('/').filter(Boolean).pop() || '';
      return (name.replace(/[^\w.-]/g, '').slice(0, 60) || '[url]') + pos;
    })
    .replace(/(\/[^\s?#()<>"'`]*)[?#][^\s()<>"'`]*/g, (m, path) => path + linePos(m))
    // a pair of coordinates ("44.53, -72.78") or any number with three or more decimals (degrees, map metres)
    .replace(/-?\d{1,3}\.\d+\s*[,;/ ]\s*-?\d{1,3}\.\d+/g, '[pos]')
    .replace(/-?\d+\.\d{3,}/g, '[num]')
    .replace(/\beyJ[\w-]*(?:\.[\w-]*){1,2}/g, '[id]')
    .replace(/(?<![\w+/])(?=[A-Za-z0-9+/]*[+/])(?=[A-Za-z0-9+/]*\d)(?=[A-Za-z0-9+/]*[a-z])(?=[A-Za-z0-9+/]*[A-Z])[A-Za-z0-9+/]{20,}={0,2}/g, '[id]')
    // group codes (6 characters of the code alphabet, worker/room.js), long random ids and long digit runs (phone numbers)
    .replace(/\b[A-HJKMNP-Z2-9]{6}\b/g, '[code]')
    // (a whole token only, and never a file name such as "forecastview-Ab12Cd34.js")
    .replace(new RegExp(`(?<![\\w-])(?=[\\w-]*\\d)(?=[\\w-]*[A-Za-z])[\\w-]{16,}(?![\\w-])(?!\\.${FILE_EXT}\\b)`, 'g'), '[id]')
    .replace(/\+?\d[\d ()-]{7,}\d/g, '[num]')
    .replace(/\s+/g, ' ')
    .trim();
}

/** The top few lines of a stack, each scrubbed and cut short; a line that only repeats the message is left out. */
export function stackLines(stack, message = '') {
  const first = scrub(message);
  let lines = String(stack ?? '').split('\n');
  // Chrome's stacks start with "Name: message" (which can run over several lines): keep only its "at ..." lines
  if (lines.some((l) => /^\s*at /.test(l))) lines = lines.filter((l) => /^\s*at /.test(l));
  return lines.map((l) => scrub(l).slice(0, MAX_LINE))
    .filter((l) => l && l !== first && !l.endsWith(': ' + first) && l !== 'Error')
    .slice(0, MAX_STACK_LINES);
}

/** What an error event, a rejection reason or a caught value says: {message, stack}. */
export function describe(value) {
  if (value instanceof Error || (value && typeof value === 'object' && 'message' in value)) {
    const name = value.name && value.name !== 'Error' ? `${value.name}: ` : '';
    return { message: name + String(value.message ?? ''), stack: String(value.stack ?? '') };
  }
  return { message: typeof value === 'string' ? value : Object.prototype.toString.call(value).slice(8, -1), stack: '' };
}

/**
 * One note, ready to send. `ctx`: {screen, v, resort, app} from the app.
 * Returns null for errors that say nothing (cross-site "Script error.", browser warnings, empty text).
 */
export function buildNote(kind, value, ctx = {}) {
  const { message, stack } = describe(value);
  const msg = scrub(message).slice(0, MAX_MESSAGE);
  if (!msg || NOISE.test(msg)) return null;
  return {
    kind: KINDS.includes(kind) ? kind : 'error',
    msg,
    stack: stackLines(stack, message),
    screen: String(ctx.screen || '').slice(0, 32),
    v: String(ctx.v || 'unknown').slice(0, 40),
    resort: String(ctx.resort || '').slice(0, 40),
    app: ['web', 'ios', 'android'].includes(ctx.app) ? ctx.app : 'web',
  };
}

/** Which app this is: 'ios' or 'android' inside the store apps (Capacitor), 'web' on the website. */
export function appKind(g = globalThis) {
  const cap = g.Capacitor;
  if (!cap?.isNativePlatform?.()) return 'web';
  const p = cap.getPlatform?.();
  return p === 'ios' || p === 'android' ? p : 'web';
}

/**
 * The note sender for one app session. `send(note)` posts it (any failure is ignored); `context()` gives the screen,
 * version, mountain and app at the moment of the error; `enabled` false sends nothing at all (local development
 * without the flag, preview builds with the test tools). At most `max` notes, and each message once.
 */
export function createErrorNotes({ send, context = () => ({}), enabled = true, max = MAX_NOTES, now = Date.now }) {
  const seen = new Set();
  let sent = 0, busy = false, mapFailedAt = -Infinity;
  const report = (kind, value) => {
    if (kind === 'map') mapFailedAt = now();
    if (!enabled || sent >= max || busy) return false;
    busy = true;   // an error thrown while building or sending a note must not report itself
    try {
      const note = buildNote(kind, value, context() || {});
      if (!note) return false;
      const key = note.kind + '|' + note.msg;
      if (seen.has(key)) return false;
      seen.add(key);
      sent++;
      Promise.resolve().then(() => send(note)).catch(() => {});
      return true;
    } catch { return false; } finally { busy = false; }
  };
  return {
    report,
    get sent() { return sent; },
    /** Listen for uncaught errors, unhandled promise rejections and lost WebGL drawing (map and globe) on `win`. */
    listen(win) {
      // listened to in the bubbling phase: a failed <img> or <script> load does not reach it, only code errors
      win.addEventListener('error', (e) => {
        const where = e.filename ? `${e.filename}:${e.lineno || 0}:${e.colno || 0}` : '';
        report('error', e.error || { message: e.message, stack: where ? `at ${where}` : '' });
      });
      win.addEventListener('unhandledrejection', (e) => report('rejection', e?.reason));
      // "webglcontextlost" does not bubble, so it is caught on its way down to the canvas
      win.addEventListener('webglcontextlost', (e) => {
        if (win.document?.hidden || now() - mapFailedAt < MAP_WEBGL_QUIET_MS) return;
        const where = e?.target?.closest?.('[id]')?.id || e?.target?.id || 'canvas';
        report('webgl', `WebGL context lost (${scrub(where).slice(0, 24)})`);
      }, true);
    },
  };
}
