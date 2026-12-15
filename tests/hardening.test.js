import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { esc, hexColor, groupCode } from '../src/safetext.js';
import { avatarSvg } from '../src/riderpic.js';
import { GroupClient } from '../src/group.js';

const main = readFileSync('src/main.js', 'utf8');
const fnBody = (name) => { const i = main.search(new RegExp(`(async )?function ${name}\\(`)); return main.slice(i, main.indexOf('\n}\n', i) + 2); };
const sources = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? sources(join(dir, e.name)) : e.name.endsWith('.js') ? [join(dir, e.name)] : []));

describe('text from the server or other members is escaped on the phone (#323)', () => {
  const evil = '"><img src=x onerror=alert(1)>';

  it('a member colour that is not a plain hex colour falls back to the default', () => {
    expect(hexColor('#0a84ff')).toBe('#0a84ff');
    expect(hexColor(evil)).toBe('#ff5a36');
    expect(hexColor('red;background:url(//x)')).toBe('#ff5a36');
    expect(hexColor(undefined)).toBe('#ff5a36');
  });

  it('a rider picture never carries a bad colour into the page', () => {
    const svg = avatarSvg('boy-ski', evil);
    expect(svg).not.toContain('<img');
    expect(svg).toContain('#ff5a36');
  });

  it('member ids, colours, the group code and problem reports go through esc or the colour check', () => {
    expect(main).not.toMatch(/data-(id|st)="\$\{[mf]\.id\}"/);
    expect(main).not.toMatch(/\$\{[mf]\.color\}/);
    expect(main).not.toMatch(/\[data-st="\$\{m\.id\}"\]/);
    expect(fnBody('travelToGroup')).toContain('<b>${esc(code)}</b>');
    expect(fnBody('knownProblemCard')).toContain('${esc(kindLabel(k.kind))}');
    expect(fnBody('knownProblemCard')).toContain("t('{0} skiers reported it', esc(k.people))");
  });

  it('a group code that is not six letters and digits is refused, and can never connect', () => {
    expect(groupCode(' abcd23 ')).toBe('ABCD23');
    for (const bad of [evil, 'ABCDE', 'ABCDEFG', 'ABC/DE', 'ABCD01', '', null, undefined]) expect(groupCode(bad)).toBe(null);
    expect(() => new GroupClient(groupCode(evil), {}, {})).toThrow(TypeError);
  });

  it('esc turns markup into plain text', () => {
    expect(esc(evil)).toBe('&quot;&gt;&lt;img src=x onerror=alert(1)&gt;');
    expect(esc("a & 'b'")).toBe('a &amp; &#39;b&#39;');
    expect(esc(null)).toBe('');
  });
});

describe('links that open a new window (#323)', () => {
  it('every target="_blank" link in the app says rel="noopener"', () => {
    const bad = [...sources('src'), 'public/legal/back.js'].flatMap((f) => {
      const text = readFileSync(f, 'utf8');
      return [...text.matchAll(/target="_blank"(?! rel="noopener)|\.target = '_blank';(?! a\.rel = 'noopener)/g)].map((m) => `${f}:${text.slice(0, m.index).split('\n').length}`);
    });
    expect(bad).toEqual([]);
  });
});

describe('phone backups (#323, owner 2026-12-15)', () => {
  it('Android backs up and moves the app\'s data, but never the sign-in cookies', () => {
    const py = readFileSync('ios-beta/configure_android.py', 'utf8');
    expect(py).toContain('android:allowBackup="true"\\n');
    expect(py).not.toContain('android:allowBackup="false"');
    expect(py).toContain('android:dataExtractionRules="@xml/data_extraction_rules"');
    expect(py).toContain('android:fullBackupContent="@xml/backup_rules"');
    expect(py).toMatch(/<cloud-backup>[\s\S]*<device-transfer>/);
    for (const f of ['app_webview/Default/Cookies', 'app_webview/Cookies']) expect(py).toContain(f);
    expect(py).not.toMatch(/exclude domain="(file|database|sharedpref|external)"/);
  });

  it('the iPhone keeps its cookie folder out of backups at every start', () => {
    const py = readFileSync('ios-beta/configure.py', 'utf8');
    expect(py).toMatch(/appendingPathComponent\("Cookies", isDirectory: true\)[\s\S]*isExcludedFromBackup = true/);
    expect(py).toMatch(/\nexclude_cookies_from_backup\(app \/ "AppDelegate.swift"\)/);
  });
});
