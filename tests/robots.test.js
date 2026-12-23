import { describe, expect, it } from "vitest";
import { judge } from "../tools/dev/robots.mjs";

describe("tools/dev/robots.mjs: may we read this site?", () => {
  it("goes on when robots.txt is read and does not name us, or does not exist", () => {
    expect(judge(200, "User-agent: *\nDisallow: /admin/").ok).toBe(true);
    expect(judge(404, "<html>not found</html>").ok).toBe(true);
  });
  it("stops when Claude or Anthropic is named, however far down and in any case", () => {
    const long = "User-agent: SomeBot\nDisallow: /\n\n".repeat(200);
    for (const name of ["ClaudeBot", "Claude-Web", "anthropic-ai", "CLAUDEBOT"])
      expect(judge(200, `${long}User-agent: ${name}\r\nDisallow: /`)).toMatchObject({ ok: false, verdict: expect.stringContaining(name) });
  });
  it("stops when robots.txt could not be read", () => {
    for (const status of [0, 403, 429, 500, 503]) expect(judge(status, "").ok).toBe(false);
    expect(judge(200, "<!DOCTYPE html><title>Checking your browser</title>").ok).toBe(false);
  });
});
