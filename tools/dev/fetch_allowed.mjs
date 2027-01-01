// Fetches one page, map or leaflet from a resort's site, but only when robots.txt allows its WHOLE address:
//   node tools/dev/fetch_allowed.mjs <https address> [file to save it in]     without a file it only answers yes or no
// Read the site first with `node tools/dev/robots.mjs <host>`, in a command of its own. That shows the rules; this holds
// us to them. (2026-12-27: two maps were read from folders that robots.txt closes, because only the page was compared.)
// It looks the address up in our own notes before asking (site_notes.mjs; --note-read once you have read them).
// It reads robots.txt of the site with and without "www", and the stricter one counts. It never follows a redirect: it
// prints where the site sends us, and that address needs its own call. Exit code 0: allowed (and saved); 1: stop.
import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { judge } from "./robots.mjs";
import { held } from "./site_notes.mjs";

const US = /^(\*|weski-build|claude.*|anthropic.*)$/i;
const NO_AI = /ai-input\s*=\s*no\b/i;

/** The rules that hold for us: those for everyone, for weski-build, and for Claude under any of its names. */
function rules(text) {
  const out = [];
  let names = [], inRules = false;
  for (const raw of text.replace(/^\uFEFF/, "").split(/\r?\n/)) {
    const m = /^([a-z-]+)\s*:\s*(.*)$/i.exec(raw.replace(/#.*/, "").trim());
    if (!m) continue;
    const key = m[1].toLowerCase(), value = m[2].trim();
    if (key === "user-agent") {
      if (inRules) names = [];
      inRules = false;
      names.push(value);
    } else if (key === "allow" || key === "disallow") {
      inRules = true;
      if (value && names.some(n => US.test(n))) out.push({ allow: key === "allow", path: value, group: names });
    }
  }
  return out;
}

// %69mages and images are the same folder; an escape that is not text stays as it is.
const plain = s => { try { return decodeURIComponent(s); } catch { return s; } };

/** A closed folder stays closed when a link spells it with other capitals (/CMS/Servidor/ for /CMS/servidor/); Allow does not. */
function matches(rule, path, allow) {
  const end = rule.endsWith("$"), body = plain(end ? rule.slice(0, -1) : rule);
  const re = body.split("*").map(p => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(".*");
  return new RegExp(`^${re}${end ? "$" : ""}`, allow ? "s" : "si").test(path);
}

/** The Disallow line that closes this address for us, or null. In each group the longest line decides, Allow on a tie. */
export function closedBy(text, url) {
  const u = new URL(url), path = plain(u.pathname + u.search), groups = new Map();
  for (const r of rules(text)) if (matches(r.path, path, r.allow)) groups.set(r.group, [...(groups.get(r.group) || []), r]);
  for (const hits of groups.values()) {
    const best = hits.sort((a, b) => b.path.length - a.path.length || b.allow - a.allow)[0];
    if (!best.allow) return best.path;
  }
  return null;
}

/** The same site under its other name: with "www." or without. */
export const twin = host => host.startsWith("www.") ? host.slice(4) : `www.${host}`;

/** robots.txt of `host` with `get(url)` → { status, type, next, text }. A redirect is followed (RFC 9309) only between
    the two names of the site: the rules found there count for both. */
function read(host, get) {
  let url = `https://${host}/robots.txt`;
  for (let hop = 0; hop < 6; hop++) {
    const a = get(url);
    if (a.status < 300 || a.status >= 400 || !a.next) return a;
    const to = new URL(a.next, url);
    if (![host, twin(host)].includes(to.hostname)) return { status: a.status, text: "", to: to.hostname };
    to.protocol = "https:"; // some sites send on to http:// first; we ask the same address over https
    url = to.href;
  }
  return { status: 310, text: "" };
}

/** May we fetch this address? { ok, why } */
export function plan(url, get) {
  const u = new URL(url);
  if (u.protocol !== "https:") return { ok: false, why: "only https addresses" };
  for (const host of [u.hostname, twin(u.hostname)]) {
    const a = read(host, get);
    if (a.status === 0 && host !== u.hostname) continue; // the other name does not exist, or does not answer
    if (a.to) return { ok: false, why: `robots.txt of ${host} sends on to ${a.to}: read that site's robots.txt first` };
    // judge() stops at any line that names Claude; here such a group simply counts as rules for us.
    const j = judge(a.status, a.text.replace(/claude|anthropic/gi, "named"), a.type);
    if (!j.ok) return { ok: false, why: `${host}: ${j.verdict}` };
    if (a.status !== 200) continue;
    if (NO_AI.test(a.text)) return { ok: false, why: `${host} says ai-input=no in robots.txt` };
    const line = closedBy(a.text, url);
    if (line) return { ok: false, why: `${host} closes ${line} in robots.txt` };
  }
  return { ok: true, why: "robots.txt allows this address" };
}

function curl(url, file) {
  const args = ["-sS", "-m", "60", "--proto", "=https", "-A", "weski-build", "-D", "-", "-w", "\n%{http_code}\t%{content_type}\t%{redirect_url}", "-o", file || "-"];
  let out = "";
  try { out = execFileSync("curl", [...args, url], { encoding: "utf8", maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] }); } catch { return { status: 0, text: "", head: "" }; }
  const cut = out.lastIndexOf("\n"), [status, type, next] = out.slice(cut + 1).split("\t"), rest = out.slice(0, cut);
  // A proxy puts its own short header block first; the site's header is the last one before the text.
  let text = rest, head = "";
  for (let m; (m = /^HTTP\/[\s\S]*?\r?\n\r?\n/.exec(text));) { head = m[0]; text = text.slice(m[0].length); }
  return { status: +status, type, next, text, head };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2), [url, file] = args.filter(a => a !== "--note-read");
  if (!URL.canParse(url || "")) { console.error("usage: node tools/dev/fetch_allowed.mjs <https address> [file]"); process.exit(2); }
  if (held(new URL(url).hostname, args)) process.exit(1);
  let { ok, why } = plan(url, u => curl(u));
  if (ok && file) {
    const a = curl(url, file);
    ok = a.status === 200 && !NO_AI.test(a.head);
    why = NO_AI.test(a.head) ? "the file itself says ai-input=no" : a.next ? `it sends on to ${a.next}: that address needs its own call` : `answered ${a.status} ${a.type}`;
    if (!ok) rmSync(file, { force: true });
  }
  console.log(`${ok ? "OK" : "STOP"} ${url}: ${why}`);
  process.exitCode = ok ? 0 : 1;
}
