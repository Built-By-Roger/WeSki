import { describe, expect, it } from "vitest";
import { closedBy, plan, twin } from "../tools/dev/fetch_allowed.mjs";

const joomla = "User-agent: *\nDisallow: /administrator/\nDisallow: /images/\n";
const site = pages => url => pages[url] ?? { status: 0, text: "" };
const robots = text => ({ status: 200, type: "text/plain", text });

describe("closedBy: the whole address against robots.txt", () => {
  it("closes a file inside a closed folder, and leaves the pages open", () => {
    expect(closedBy(joomla, "https://a.example/images/pdf/plan.pdf")).toBe("/images/");
    expect(closedBy(joomla, "https://a.example/fr/pistes")).toBe(null);
  });
  it("lets a longer Allow line win, and an Allow of the same length", () => {
    const t = "User-agent: *\nDisallow: /default/\nAllow: /default/css/\nDisallow: /p\nAllow: /p\n";
    expect(closedBy(t, "https://a.example/default/css/a.css")).toBe(null);
    expect(closedBy(t, "https://a.example/default/map.pdf")).toBe("/default/");
    expect(closedBy(t, "https://a.example/p")).toBe(null);
  });
  it("understands *, $ and the part after the question mark", () => {
    const t = "User-agent: *\nDisallow: /*.pdf$\nDisallow: /*?page=\n";
    expect(closedBy(t, "https://a.example/x/plan.pdf")).toBe("/*.pdf$");
    expect(closedBy(t, "https://a.example/x/plan.pdf.html")).toBe(null);
    expect(closedBy(t, "https://a.example/list?page=2")).toBe("/*?page=");
  });
  it("sees through percent signs in the address", () => {
    expect(closedBy(joomla, "https://a.example/%69mages/plan.pdf")).toBe("/images/");
  });
  it("counts a group for Claude or for weski-build as well as the group for everyone, and no other", () => {
    expect(closedBy("User-agent: ClaudeBot\nDisallow: /\n\nUser-agent: *\nDisallow:\n", "https://a.example/")).toBe("/");
    expect(closedBy("User-agent: Weski-Build\nDisallow: /maps/\n", "https://a.example/maps/1")).toBe("/maps/");
    expect(closedBy("User-agent: BadBot\nDisallow: /\n\nUser-agent: *\nDisallow: /x/\n", "https://a.example/")).toBe(null);
  });
  it("reads several names over one group, comments and an empty line between rules", () => {
    const t = "User-agent: BadBot\nUser-agent: * # all\n\nDisallow: /a/ # closed\n\nDisallow: /b/\n";
    expect(closedBy(t, "https://a.example/b/1")).toBe("/b/");
  });
});

describe("plan: may this address be fetched?", () => {
  it("knows the address without www, and with it", () => {
    expect(twin("www.a.example")).toBe("a.example");
    expect(twin("a.example")).toBe("www.a.example");
  });
  it("closes the address when only the other name of the site closes it", () => {
    const get = site({ "https://www.a.example/robots.txt": robots("User-agent: *\nDisallow:\n"), "https://a.example/robots.txt": robots(joomla) });
    expect(plan("https://www.a.example/images/1.jpg", get)).toMatchObject({ ok: false, why: expect.stringContaining("a.example closes /images/") });
    expect(plan("https://www.a.example/fr", get).ok).toBe(true);
  });
  it("follows robots.txt to the site's other name, over http too, and to no other site", () => {
    const move = next => ({ status: 301, next, type: "text/html", text: "<html>moved</html>" });
    const rules = robots("User-agent: *\nDisallow: /cms/\n");
    const get = site({ "https://www.a.example/robots.txt": move("http://a.example/robots.txt"), "https://a.example/robots.txt": rules });
    expect(plan("https://www.a.example/map.jpg", get).ok).toBe(true);
    expect(plan("https://www.a.example/cms/map.jpg", get).ok).toBe(false);
    expect(plan("https://www.a.example/map.jpg", site({ "https://www.a.example/robots.txt": move("https://b.example/robots.txt"), "https://a.example/robots.txt": rules, "https://b.example/robots.txt": rules })).ok).toBe(false);
  });
  it("goes on when the other name does not answer, or has no robots.txt", () => {
    expect(plan("https://a.example/images/1.jpg", site({ "https://a.example/robots.txt": { status: 404, text: "" } })).ok).toBe(true);
  });
  it("stops when the other name refuses", () => {
    const get = site({ "https://a.example/robots.txt": { status: 404, text: "" }, "https://www.a.example/robots.txt": { status: 403, text: "" } });
    expect(plan("https://a.example/", get).ok).toBe(false);
  });
  it("stops when robots.txt cannot be read, or a web page comes back", () => {
    expect(plan("https://a.example/", site({})).ok).toBe(false);
    expect(plan("https://a.example/", site({ "https://a.example/robots.txt": { status: 200, type: "text/html", text: "<html>" } })).ok).toBe(false);
  });
  it("stops when the site says no to use by AI", () => {
    const get = site({ "https://a.example/robots.txt": robots("User-agent: *\nContent-Signal: search=yes, ai-input=no\nAllow: /\n") });
    expect(plan("https://a.example/", get)).toMatchObject({ ok: false, why: expect.stringContaining("ai-input=no") });
  });
  it("keeps a closed folder closed when the link spells it with other capitals", () => {
    const t = "User-agent: *\nDisallow: /CMS/servidor/\nAllow: /CMS/servidor/open/\n";
    expect(closedBy(t, "https://a.example/CMS/Servidor/map.jpg")).toBe("/CMS/servidor/");
    expect(closedBy(t, "https://a.example/CMS/Servidor/Open/map.jpg")).toBe("/CMS/servidor/");
    expect(closedBy(t, "https://a.example/CMS/servidor/open/map.jpg")).toBe(null);
  });
  it("takes only https addresses", () => {
    expect(plan("http://a.example/", site({})).ok).toBe(false);
  });
});
