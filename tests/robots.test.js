import { describe, expect, it } from "vitest";
import { check, judge } from "../tools/dev/robots.mjs";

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
  it("goes on when it names us only to allow us", () => {
    const poley = "User-agent: *\nAllow: /\nDisallow: /api/logs/\n\nUser-agent: GPTBot\nAllow: /\nUser-agent: ClaudeBot\nAllow: /\nUser-agent: anthropic-ai\nAllow: /\n";
    expect(judge(200, poley)).toMatchObject({ ok: true, verdict: expect.stringContaining("allow us") });
    expect(judge(200, "User-agent: ClaudeBot\nDisallow:\n").ok).toBe(true);
    expect(judge(200, "User-agent: ClaudeBot\nUser-agent: GPTBot\nDisallow: /\n").ok).toBe(false);
    expect(judge(200, "User-agent: GPTBot\nUser-agent: ClaudeBot\nAllow: /\nDisallow: /wp-admin/\n").ok).toBe(false);
    expect(judge(200, "User-agent: *\nDisallow:\n# no Claude, please\n").ok).toBe(false);
  });
  it("stops when robots.txt could not be read", () => {
    for (const status of [0, 403, 429, 500, 503]) expect(judge(status, "").ok).toBe(false);
    expect(judge(200, "<!DOCTYPE html><title>Checking your browser</title>").ok).toBe(false);
  });
  it("stops when a web page comes back, whatever it starts with", () => {
    for (const page of ["<!-- cached --><link rel='x'>", "\n<meta charset='utf-8'>", "text <script>1</script>", "<head>User-agent: *</head>"])
      expect(judge(200, page).ok).toBe(false);
    expect(judge(200, "User-agent: *\nDisallow:", "text/html; charset=utf-8").ok).toBe(false);
  });
  it("stops when the answer has no User-agent line, but an empty file is fine", () => {
    expect(judge(200, "Welcome to our ski area").ok).toBe(false);
    expect(judge(200, "# User-agent: *").ok).toBe(false);
    expect(judge(200, "").ok).toBe(true);
    expect(judge(200, "\uFEFFuser-agent: *\nDisallow: /cms/", "text/plain").ok).toBe(true);
  });
  it("goes on when the file closes nothing: valid lines such as Sitemap, but no User-agent", () => {
    expect(judge(200, "Sitemap: https://ski.example/sitemap.xml\n", "text/plain").ok).toBe(true);
    expect(judge(200, "\uFEFF# our site\r\n\r\nSITEMAP : https://ski.example/a.xml # all pages\r\nHost: ski.example\r\n").ok).toBe(true);
    expect(judge(200, "Sitemap: https://ski.example/sitemap.xml\nWelcome to our ski area").ok).toBe(false);
    expect(judge(200, "<p>Sitemap: https://ski.example/sitemap.xml</p>").ok).toBe(false);
    expect(judge(200, "Sitemap: https://ski.example/sitemap.xml", "text/html").ok).toBe(false);
    expect(judge(200, "Sitemap: https://ski.example/sitemap.xml\nDisallow: /").ok).toBe(false); // closes something, for whom is not said
  });
  it("follows a redirect on the same host only", () => {
    const site = pages => url => pages[url] ?? { status: 404, type: "", next: "", text: "" };
    const move = next => ({ status: 301, type: "text/html", next, text: "<html>moved</html>" });
    const rules = { status: 200, type: "text/plain", next: "", text: "User-agent: *\nDisallow: /cms/" };
    expect(check("ski.example", site({ "https://ski.example/robots.txt": move("https://ski.example/r.txt"), "https://ski.example/r.txt": rules })).ok).toBe(true);
    expect(check("ski.example", site({ "https://ski.example/robots.txt": move("https://www.ski.example/robots.txt"), "https://www.ski.example/robots.txt": rules })))
      .toMatchObject({ ok: false, verdict: expect.stringContaining("www.ski.example") });
    expect(check("ski.example", site({ "https://ski.example/robots.txt": move("https://ski.example/robots.txt") })).ok).toBe(false);
  });
});
