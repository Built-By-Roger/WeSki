// The legal pages, the App Store licence text and the iPhone privacy manifest stay in step (#329).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const flat = (s) => s.replace(/\s+/g, ' ');
const terms = flat(read('public/legal/terms.html'));
const privacy = flat(read('public/legal/privacy.html'));
const main = read('src/main.js');
const NOTICE = 'YOUR USE OF THIS REAL TIME ROUTE GUIDANCE APPLICATION IS AT YOUR SOLE RISK. LOCATION DATA MAY NOT BE ACCURATE.';
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

describe('terms of use', () => {
  it('carry Apple\'s real-time route guidance notice word for word', () => {
    expect(terms).toContain(NOTICE);
  });

  it('are dated with the terms version people agree to (TERMS_V)', () => {
    const v = main.match(/const TERMS_V = '(\d{4})-(\d{2})-(\d{2})'/);
    expect(v).toBeTruthy();
    expect(terms).toContain(`Last updated ${Number(v[3])} ${MONTHS[Number(v[2]) - 1]} ${v[1]}`);
  });

  it('give the same number of signed-in devices as the server', async () => {
    const { MAX_SESSIONS } = await import('../worker/accounts.js');
    expect(terms).toContain(`signed in on up to ${MAX_SESSIONS}`);
    expect(privacy).toContain(`up to ${MAX_SESSIONS} devices`);
  });

  it('hold Apple\'s minimum licence terms for the iPhone app', () => {
    const apple = terms.slice(terms.indexOf('<h3>15a.'), terms.indexOf('<h3>15b.'));
    for (const part of ['not Apple', 'non-transferable licence', 'maintenance and support', 'refund the purchase price',
      'product liability', 'intellectual property', 'terrorist supporting', 'hello@builtbyroger.app', 'Third-party terms',
      'third-party beneficiaries']) expect(apple).toContain(part);
  });

  // Apple's minimum terms ask for the developer's telephone number as well as address and email. Set from the
  // owner's business number (Google Voice, 2026-12-11); rerun tools/eula_text.py after changing it.
  it('give the business telephone number (Apple minimum terms)', () => {
    for (const page of [terms, privacy]) {
      expect(page, 'replace the business number into the terms and privacy pages').not.toContain('PHONE_PENDING');
      expect(page).toMatch(/<span class="phone">\+?[\d ().-]{10,}<\/span>/);
    }
  });

  it('keep no arbitration clause or shortened claim period (removed 2026-12-11)', () => {
    expect(terms).not.toMatch(/arbitration|within one year after it arises/i);
  });
});

describe('group retention (#327)', () => {
  it('gives the same hours as the server in the privacy page and the data notes', async () => {
    const { IDLE_MS, AWAY_MS } = await import('../worker/room.js');
    const idle = IDLE_MS / 3600e3;
    const notes = flat(read('docs/PRIVACY_DATA.md'));
    expect(privacy).toContain(`${idle} hours after the group’s last activity`);
    expect(notes).toContain(`${idle} hours after its last activity`);
    expect(notes).toContain(`sent nothing for ${AWAY_MS / 3600e3} hours`);
    expect(read('worker/room.js')).toContain(`deleted ${idle} hours after its last activity`);
  });
});

describe('powder alert notifications (#1020)', () => {
  it('name every push service a message can go to, and the most mountains, in the privacy page', async () => {
    const { pushHost } = await import('../worker/webpush.js');
    const { MAX_MOUNTAINS } = await import('../src/powder.js');
    const row = privacy.slice(privacy.indexOf('<b>Powder alert notifications</b>'), privacy.indexOf('<b>Our email providers</b>'));
    for (const [maker, address] of [['Google', 'https://fcm.googleapis.com/x'], ['Apple', 'https://web.push.apple.com/x'],
      ['Mozilla', 'https://updates.push.services.mozilla.com/x'], ['Microsoft', 'https://a.notify.windows.com/x']]) {
      expect(pushHost(address), maker).toBeTruthy();
      expect(row).toContain(maker);
    }
    expect(privacy).toContain(`the mountains you picked (${MAX_MOUNTAINS} at most)`);
  });
});

describe('what the pages promise and the code does (#1168)', () => {
  it('the abuse, live-wait and recovery-copy times, and the watch and the lock screen', async () => {
    const { LIVE_KEEP_S } = await import('../src/waits.js');
    expect(LIVE_KEEP_S).toBe(3600);
    expect(privacy).toContain('Live reports are deleted after one hour');
    expect(privacy).toMatch(/recovery copies of our databases for up to 30 days/);
    expect(privacy).toMatch(/Lock screen and Apple Watch/);
  });
  it('the year-of-birth question comes before "Use my location" for a forecast pin', () => {
    expect(main).toMatch(/AGE_GATED = new Set\(\[[^\]]*'fc-pin-locate'/);
    expect(main).toMatch(/startsWith\('fc-'\)\) \{ if \(!AGE_GATED\.has\(act\) \|\| ageOk\(/);
  });
  it('the signature line of the assessment stays empty here', () => {
    expect(read('docs/DATA_PROTECTION_ASSESSMENT.md')).toMatch(/Signed off for Built By Roger LLC: _{20} \(name, date\)/);
  });
});

describe('App Store licence text', () => {
  it('is the current terms page (rerun tools/eula_text.py after changing the terms)', () => {
    const fresh = execFileSync('python3', ['-c', 'import sys; sys.path.insert(0, "tools"); import eula_text, pathlib; sys.stdout.write(eula_text.eula(pathlib.Path("public/legal/terms.html").read_text()))'],
      { cwd: new URL('..', import.meta.url), encoding: 'utf8' });
    expect(read('docs/APP_STORE_EULA.txt')).toBe(fresh);
    expect(fresh).toContain(NOTICE);
  });
});

describe('iPhone privacy manifest', () => {
  const manifest = read('ios-beta/PrivacyInfo.xcprivacy');
  it('says the app does not track and lists the ten App Store data types', () => {
    expect(manifest).toMatch(/<key>NSPrivacyTracking<\/key>\s*<false\/>/);
    const types = [...manifest.matchAll(/<string>NSPrivacyCollectedDataType(\w+)<\/string>/g)].map((m) => m[1]).filter((n) => !n.startsWith('Purpose'));
    expect(types.sort()).toEqual(['CrashData', 'DeviceID', 'EmailAddress', 'Fitness', 'Name', 'OtherDataTypes', 'OtherUserContent', 'PreciseLocation', 'PurchaseHistory', 'UserID']);
    expect(manifest).not.toMatch(/<key>NSPrivacyCollectedDataTypeTracking<\/key>\s*<true\/>/);
  });
  it('is added to the Xcode project by configure.py', () => {
    expect(read('ios-beta/configure.py')).toMatch(/add_privacy_manifest\("ios\/App\/App\.xcodeproj\/project\.pbxproj", app\)/);
  });
});
