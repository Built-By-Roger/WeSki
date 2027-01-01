// What our own records say against asking a site. robots.mjs and fetch_allowed.mjs call this BEFORE any request and hold
// when a note names the address and speaks of a refusal; after reading the note, and only when it leaves the site open,
// run them again with --note-read. Look a mountain up by its id or name as well:
//   node tools/dev/site_notes.mjs <address, id or name>...
// (2027-01-01: two sites that a note closes were opened, because robots.txt alone said yes.)
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "bulk");
const FILES = /^(own-site-opened|full-checks-.*|hand-check.*|north-america-to-check)\.md$/;
const REFUSED = /refus|do not open|no more requests|bot check|(names|refuses) us|us by name|answer(s|ed)? 4\d\d|(?<!\d)4(03|29|30)(?!\d)|closed|not open(ed)? again|\bSTOP\b/i;
const OPENED = /^(Group \d+, open:|The search for harder pieces, open:)/;

/** A text in pieces that speak of one thing: a table row, a paragraph, or the part of one that begins with "Closed:". */
export function pieces(text) {
  return text.split(/\n\s*\n/)
    .flatMap(p => p.split(/\n(?=\||Closed:|Group \d+, )|(?<=[.)] )(?=Closed: )/))
    .map(p => p.replace(/\s+/g, " ").trim()).filter(p => p && !OPENED.test(p));
}

const inName = c => c !== undefined && /[a-z0-9-]/.test(c);

/** Where a text names this address on its own: not as part of a longer name or of another host, www apart. */
function* places(text, name) {
  for (let i = text.indexOf(name); i >= 0; i = text.indexOf(name, i + 1)) {
    const before = text[i - 1], otherHost = before === "." && text.slice(Math.max(0, i - 4), i) !== "www.";
    if (!inName(before) && !otherHost && !inName(text[i + name.length])) yield i;
  }
}

/** The pieces that name this address (with or without www), id or name, and a refusal within 300 letters of it. */
export function against(word, texts) {
  const name = word.toLowerCase().replace(/^www\./, ""), out = [];
  if (!name) return out;
  for (const [file, text] of Object.entries(texts)) for (const p of pieces(text))
    for (const i of places(p.toLowerCase(), name)) {
      const near = p.slice(Math.max(0, i - 300), i + name.length + 300);
      if (REFUSED.test(near)) { out.push(`${file}: ${near}`); break; }
    }
  return out;
}

export function records(dir = DIR) {
  if (!existsSync(dir)) return {};
  return Object.fromEntries(readdirSync(dir).filter(f => FILES.test(f)).map(f => [f, readFileSync(join(dir, f), "utf8")]));
}

/** For the tools: prints the notes and answers true when they must hold. */
export function held(host, args) {
  if (args.includes("--note-read")) return false;
  const notes = against(host, records());
  if (notes.length) console.log(`STOP ${host}: nothing was asked. Read our own notes first; only if they leave the site open, add --note-read:\n${notes.slice(0, 6).map(n => `- ${n}`).join("\n")}`);
  return notes.length > 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const texts = records();
  for (const w of process.argv.slice(2)) {
    const notes = against(w, texts);
    console.log(`${w}: ${notes.length ? "" : "no note against it"}${notes.map(n => `\n- ${n}`).join("")}`);
    if (notes.length) process.exitCode = 1;
  }
}
