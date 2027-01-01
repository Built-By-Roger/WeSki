import { describe, expect, it } from "vitest";
import { against, held, pieces, records } from "../tools/dev/site_notes.mjs";

const note = {
  "own-site-opened.md": "**Hill (`hill`): bot check, do not open.** This holds for\nwww.hill.example.\n\n" +
    "Group 1, open: Peak (www.peak.example, map PDF there).\nClosed: cdn.peak.example (robots.txt answers 403).\n\n" +
    "| Lake (`lake`) | www.lake.example | open, map read |\n| Wood (`wood`) | www.wood.example | make no more requests |",
};

describe("our own notes, looked up before a site is asked", () => {
  it("holds for a closed site, with www, without it, and by id", () => {
    for (const w of ["www.hill.example", "hill.example", "hill", "wood.example"]) expect(against(w, note), w).toHaveLength(1);
  });
  it("leaves an open site alone when only another host of it, or the next row, is closed", () => {
    for (const w of ["www.peak.example", "www.lake.example", "never-seen.example"]) expect(against(w, note), w).toEqual([]);
    expect(against("cdn.peak.example", note)).toHaveLength(1);
  });
  it("takes the address as plain text, and not as part of a longer name", () => {
    for (const w of ["hillxexample", "ill.example", "hill.exam", "other.hill.example"]) expect(against(w, note), w).toEqual([]);
  });
  it("splits a paragraph where Closed: begins", () => {
    expect(pieces("Group 2, open: A (a.example). Closed: B (b.example).")).toEqual(["Closed: B (b.example)."]);
  });
  it("finds the two sites that were opened by mistake in the records themselves", () => {
    const texts = records();
    for (const w of ["www.coronetpeak.co.nz", "www.patspeak.com"]) expect(against(w, texts).length, w).toBeGreaterThan(0);
  });
  it("goes on once the note has been read", () => {
    expect(held("www.coronetpeak.co.nz", ["--note-read"])).toBe(false);
  });
});
