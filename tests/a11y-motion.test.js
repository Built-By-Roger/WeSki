// Touch targets, contrast and reduced motion (issue #218), checked in the styles and code.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
const globe = readFileSync(new URL('../src/globe.js', import.meta.url), 'utf8');

describe('reduced motion', () => {
  it('stops animations and transitions everywhere, including the endless rotate hint', () => {
    const block = css.slice(css.lastIndexOf('@media (prefers-reduced-motion: reduce)'));
    expect(block).toMatch(/animation-duration: \.01ms !important/);
    expect(block).toMatch(/transition-duration: \.01ms !important/);
    expect(block).toMatch(/#rotate svg \{ animation: none/);
  });
  it('the globe does not spin by itself', () => {
    expect(globe).toMatch(/prefers-reduced-motion: reduce/);
    expect(globe).toMatch(/this\.spin && [^\n]*!reduceMotion\(\)/);
  });
  it('the flight into a mountain is shortened and the clouds stand still', () => {
    const map = readFileSync(new URL('../src/map.js', import.meta.url), 'utf8');
    const clouds = readFileSync(new URL('../src/clouds.js', import.meta.url), 'utf8');
    expect(map).toMatch(/dur: reduceMotion\(\) \? Math\.min\(seconds, 0\.4\) : seconds/);
    expect(clouds).toMatch(/if \(!reduceMotion\(\)\) p\.z \+=/);
  });
});

describe('touch targets', () => {
  it('close buttons, swatches, top-bar pills, the update bar close, player buttons and the list bar reach 44 px', () => {
    expect(css).toMatch(/\.x::after \{ inset: -6px; \}/);            // 32 + 12 = 44
    expect(css).toMatch(/\.swatches button::after \{ inset: -5px; \}/); // 34 + 10 = 44
    expect(css).toMatch(/#topbar \.pills \.pill::after \{ inset: -8px -6px; \}/); // 28 + 16 = 44
    expect(css).toMatch(/#update-bar \.up-x::after \{ inset: -7px; \}/); // 30 + 14 = 44
    expect(css).toMatch(/#player button::after \{ inset: -3px; \}/);     // 38 + 6 = 44
    expect(css).toMatch(/#start-panel \.grab::before \{[^}]*inset: -20px -30px/); // 6 + 40 = 46
  });
});

describe('contrast', () => {
  // WCAG relative luminance and contrast ratio
  const lum = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  it('white step icons on the walking and climbing colour reach 4.5:1 (#b3620a gives 4.499)', () => {
    expect(main).not.toContain("'#b87a0e'");
    expect(main).toMatch(/s\.kind === 'walk' \|\| s\.kind === 'offwalk' \? '#b2610a'/);
    expect(ratio('#ffffff', '#b2610a')).toBeGreaterThanOrEqual(4.5);
  });
});
