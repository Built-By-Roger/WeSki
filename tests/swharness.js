// Runs public/sw.js with a pretend browser around it (cache, network, events), to test what it answers.
import { readFileSync } from 'node:fs';

export function loadSw({ files = [], net } = {}) {
  const store = new Map();   // cache key (path) -> response
  const cache = {
    match: async (k) => store.get(typeof k === 'string' ? k : new URL(k.url).pathname) || undefined,
    put: async (k, res) => { store.set(k, res); },
    delete: async (k) => store.delete(k),
    keys: async () => [...store.keys()].map((p) => ({ url: 'https://app.test' + p })),
  };
  const handlers = {};
  const self = { addEventListener: (t, f) => { handlers[t] = f; }, skipWaiting: () => {}, clients: { claim: async () => {} } };
  const caches = { open: async () => cache, keys: async () => ['weski-map'], delete: async () => {} };
  const calls = [];
  const fetch = async (req) => { calls.push(req); return net(req); };
  const code = readFileSync('public/sw.js', 'utf8').replace("'__VERSION__'", "'test'").replace('"__FILES__"', JSON.stringify(files));
  new Function('self', 'caches', 'fetch', 'location', code)(self, caches, fetch, { origin: 'https://app.test' });
  /** Ask the service worker for a path; resolves to its answer (or undefined when it lets the browser handle it). */
  const get = async (path, { cache: mode = 'default', headers = {} } = {}) => {
    let answer;
    const request = { method: 'GET', url: 'https://app.test' + path, mode: 'cors', cache: mode, referrer: '', headers: new Headers(headers) };
    const waits = [];
    handlers.fetch({ request, respondWith: (p) => { answer = p; }, waitUntil: (p) => waits.push(p) });
    const out = answer ? await answer : undefined;
    await Promise.all(waits);
    return out;
  };
  return { get, store, calls };
}

/** A minimal Response stand-in. */
export const res = (body, status = 200, headers = {}) => ({ ok: status >= 200 && status < 300, status, body, headers: new Headers(headers), clone() { return res(body, status, headers); }, json: async () => JSON.parse(body) });
