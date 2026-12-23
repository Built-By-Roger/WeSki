// Reads one site's robots.txt and says whether we may go on. Run it in a command of its own before the first page of
// a new site, and read what it prints before fetching anything else there:
//   node tools/dev/robots.mjs <host>
// Exit code 0: robots.txt was read and does not name Claude or Anthropic (its rules, printed whole, still decide which
// paths are allowed). Exit code 1: stop at this site and use another source.
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

/** What robots.txt means for us: { ok, verdict }. `status` is the HTTP status, 0 when nothing answered. */
export function judge(status, text) {
  if (status === 404 || status === 410) return { ok: true, verdict: `no robots.txt (${status})` };
  if (status !== 200) return { ok: false, verdict: `STOP: robots.txt answered ${status}, so it was NOT READ` };
  const named = text.split(/\r?\n/).filter(l => /claude|anthropic/i.test(l));
  if (named.length) return { ok: false, verdict: `STOP: it names us, use another source: ${named.map(l => l.trim()).join(" | ")}` };
  if (/^\s*<(!doctype|html)/i.test(text)) return { ok: false, verdict: "STOP: a web page came back instead of robots.txt, so it was NOT READ" };
  return { ok: true, verdict: "neither Claude nor Anthropic is named; read the rules below" };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const host = process.argv[2] || "";
  if (!/^[a-z0-9.-]+$/i.test(host) || host.startsWith("-")) { console.error("usage: node tools/dev/robots.mjs <host>"); process.exit(2); }
  let out = "\n000";
  try {
    out = execFileSync("curl", ["-sL", "-m", "30", "-A", "weski-build", "-w", "\n%{http_code}", `https://${host}/robots.txt`], { encoding: "utf8", maxBuffer: 1 << 26 });
  } catch { /* no answer: status 0 */ }
  const cut = out.lastIndexOf("\n"), text = out.slice(0, cut), { ok, verdict } = judge(+out.slice(cut + 1), text);
  console.log(`${host}: ${verdict}`);
  if (ok && !verdict.startsWith("no ")) console.log(text); // whole on purpose: a cut-off list once hid the line that names us
  process.exitCode = ok ? 0 : 1;
}
