import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { inPhoneApp } from '../src/platform.js';

describe('phone app or web (#475)', () => {
  it('tells the iPhone and Android apps from a browser', () => {
    expect(inPhoneApp({})).toBe(false);
    expect(inPhoneApp({ Capacitor: { isNativePlatform: () => false } })).toBe(false);
    expect(inPhoneApp({ Capacitor: { isNativePlatform: () => true } })).toBe(true);
  });

  it('shows the "Install SkiWithMe" card in More only on the web', () => {
    const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
    const at = main.indexOf('<h4>Install SkiWithMe</h4>');
    expect(at).toBeGreaterThan(0);
    expect(main.slice(Math.max(0, at - 80), at)).toMatch(/IN_APP \? '' : `<div class="card">$/);
  });
});
