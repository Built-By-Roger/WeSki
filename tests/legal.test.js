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
  it('says the app does not track and lists the eight App Store data types', () => {
    expect(manifest).toMatch(/<key>NSPrivacyTracking<\/key>\s*<false\/>/);
    const types = [...manifest.matchAll(/<string>NSPrivacyCollectedDataType(\w+)<\/string>/g)].map((m) => m[1]).filter((n) => !n.startsWith('Purpose'));
    expect(types.sort()).toEqual(['CrashData', 'DeviceID', 'EmailAddress', 'Name', 'OtherUserContent', 'PreciseLocation', 'PurchaseHistory', 'UserID']);
    expect(manifest).not.toMatch(/<key>NSPrivacyCollectedDataTypeTracking<\/key>\s*<true\/>/);
  });
  it('is added to the Xcode project by configure.py', () => {
    expect(read('ios-beta/configure.py')).toMatch(/add_privacy_manifest\("ios\/App\/App\.xcodeproj\/project\.pbxproj", app\)/);
  });
});
