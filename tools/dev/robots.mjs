// Reads one site's robots.txt and says whether we may go on. Run it in a command of its own before the first page of
// a new site, and read what it prints before fetching anything else there:
//   node tools/dev/robots.mjs <host>
// It looks the address up in our own notes before asking (site_notes.mjs; --note-read once you have read them).
// Exit code 0: robots.txt was read and does not name Claude or Anthropic, or names them only to allow them (its rules,
// printed whole, still decide which paths are allowed). Exit code 1: stop at this site and use another source. A redirect to another host also stops: read
// that host's robots.txt in its own call.
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { held } from "./site_notes.mjs";

/** True when robots.txt names us only in groups that close nothing ("User-agent: ClaudeBot", "Allow: /"). One path closed
    to us, or our name anywhere but in a User-agent line, and it is no welcome: this tool does not know the path. */
function welcome(text) {
  let us = false, inRules = false;
  for (const raw of text.replace(/^\uFEFF/, "").split(/\r?\n/)) {
    const line = raw.trim(), ours = /claude|anthropic/i.test(line), agent = /^user-agent\s*:/i.test(line);
    if (ours && !agent) return false;
    if (agent) { us = (inRules ? false : us) || ours; inRules = false; }
    else if (/^(allow|disallow)\s*:/i.test(line)) {
      inRules = true;
      if (us && /^disallow\s*:\s*[^\s#]/i.test(line)) return false;
    }
  }
  return true;
}

/** What robots.txt means for us: { ok, verdict }. `status` is the HTTP status, 0 when nothing answered. */
export function judge(status, text, type = "") {
  if (status === 404 || status === 410) return { ok: true, verdict: `no robots.txt (${status})` };
  if (status !== 200) return { ok: false, verdict: `STOP: robots.txt answered ${status}, so it was NOT READ` };
  if (/text\/html/i.test(type) || /<(!--|(!doctype|html|head|body|link|script|meta)\b)/i.test(text))
    return { ok: false, verdict: "STOP: a web page came back instead of robots.txt, so it was NOT READ" };
  const named = text.split(/\r?\n/).filter(l => /claude|anthropic/i.test(l));
  if (named.length && !welcome(text)) return { ok: false, verdict: `STOP: it names us, use another source: ${named.map(l => l.trim()).join(" | ")}` };
  if (text.trim() && !/^[\s\uFEFF]*user-agent\s*:/im.test(text)) {
    // Only lines that close nothing (Sitemap and the like): open. A Disallow for nobody in particular still stops.
    const lines = text.split(/\r?\n/).map(l => l.replace(/^\uFEFF/, "").replace(/#.*/, "").trim()).filter(Boolean);
    if (lines.length && lines.every(l => /^(sitemap|host|allow|crawl-delay)\s*:/i.test(l)))
      return { ok: true, verdict: "it has no User-agent line and closes nothing; read the lines below" };
    return { ok: false, verdict: "STOP: the answer has no User-agent line, so it is not a robots.txt and was NOT READ" };
  }
  return { ok: true, verdict: named.length ? "it names us to allow us and closes nothing to us by name; read the rules below" : "neither Claude nor Anthropic is named; read the rules below" };
}

/** Reads robots.txt with `get(url)` → { status, type, next, text }, following redirects on the same host only. */
export function check(host, get) {
  let url = `https://${host}/robots.txt`;
  for (let hop = 0; hop < 6; hop++) {
    const { status, type, next, text } = get(url);
    if (status < 300 || status >= 400 || !next) return { ...judge(status, text, type), text };
    const to = new URL(next, url).hostname;
    if (to !== host.toLowerCase()) return { ok: false, text, verdict: `STOP: it sends on to another host, ${to}; read that host's robots.txt in its own call` };
    url = new URL(next, url).href;
  }
  return { ok: false, text: "", verdict: "STOP: too many redirects, so it was NOT READ" };
}

function curl(url) {
  let out = "\n0\t\t";
  try {
    out = execFileSync("curl", ["-s", "-m", "30", "--proto", "=http,https", "-A", "weski-build", "-w", "\n%{http_code}\t%{content_type}\t%{redirect_url}", url], { encoding: "utf8", maxBuffer: 1 << 26 });
  } catch { /* no answer: status 0 */ }
  const cut = out.lastIndexOf("\n"), [status, type, next] = out.slice(cut + 1).split("\t");
  return { status: +status, type, next, text: out.slice(0, cut) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2), host = args.find(a => a !== "--note-read") || "";
  if (!/^[a-z0-9.-]+$/i.test(host) || host.startsWith("-")) { console.error("usage: node tools/dev/robots.mjs <host>"); process.exit(2); }
  if (held(host, args)) process.exit(1);
  const { ok, verdict, text } = check(host, curl);
  console.log(`${host}: ${verdict}`);
  if (ok && !verdict.startsWith("no ")) console.log(text); // whole on purpose: a cut-off list once hid the line that names us
  process.exitCode = ok ? 0 : 1;
}
