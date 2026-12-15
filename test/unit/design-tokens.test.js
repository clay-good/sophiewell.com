// spec-v2014: the token layer of styles.css, checked from the token values themselves.
//
// 1. Every `var(--name)` the stylesheet reads is defined. An undefined custom property does not fail loudly: a
//    shorthand that reads one is dropped whole. `--border-primary` (never defined) left the static tool and hub
//    page cards with no border at all, so their hover state changed a color nothing drew, and `.pa-ocr-btn` read
//    `--text`/`--bg` (never defined) and fell back to inherited white text on a #fff button in the dark theme.
//
// 2. Text on a TRANSLUCENT surface meets AA. text-contrast.spec.js measures against the first opaque background,
//    so a chip whose own tint sits on the answer card's tint was measured against the card alone. Composited the
//    way it renders, the critical status chip was 3.86:1 dark and 4.47:1 light; the copied-state copy button 3.96
//    light and 4.33 dark; the filled teal buttons 3.74 light. These pairs are computed here from the tokens.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../../styles.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

const block = (selector) => {
  const at = css.indexOf(`${selector} {`);
  assert.ok(at >= 0, `styles.css has a ${selector} block`);
  return css.slice(at, css.indexOf('}', at));
};
const tokensOf = (body) => Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
const dark = tokensOf(block(':root'));
const light = { ...dark, ...tokensOf(block('[data-theme="light"]')) };

test('every custom property styles.css reads is defined', () => {
  const defined = new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
  const read = new Set([...css.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]));
  assert.deepEqual([...read].filter((n) => !defined.has(n)).sort(), []);
});

// '#rrggbb' or 'rgba(r, g, b, a)' -> [r, g, b, a]
const color = (v) => {
  const h = v.match(/^#([0-9a-f]{6})$/i);
  if (h) return [0, 2, 4].map((i) => parseInt(h[1].slice(i, i + 2), 16)).concat(1);
  const m = v.match(/^rgba?\(([^)]+)\)$/);
  assert.ok(m, `a plain color: ${v}`);
  const p = m[1].split(',').map(Number);
  return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
};
// Composite a stack of token names, top first, onto the last (opaque) one.
const surface = (t, names) => names.slice().reverse().map((n) => color(t[n])).reduce((under, [r, g, b, a]) =>
  [r * a + under[0] * (1 - a), g * a + under[1] * (1 - a), b * a + under[2] * (1 - a)]);
const lum = (c) => c.slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; })
  .reduce((s, x, i) => s + x * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// [what, text token, surface stack top-first ending on an opaque token, floor]
const PAIRS = [
  ['status chip, low, in the answer card', '--sev-low-text', ['--sev-low-bg', '--accent-pop-tint', '--bg-secondary'], 4.5],
  ['status chip, moderate, in the answer card', '--sev-moderate-text', ['--sev-moderate-bg', '--accent-pop-tint', '--bg-secondary'], 4.5],
  ['status chip, high, in the answer card', '--sev-high-text', ['--sev-high-bg', '--accent-pop-tint', '--bg-secondary'], 4.5],
  ['status chip, critical, in the answer card', '--sev-critical-text', ['--sev-critical-bg', '--accent-pop-tint', '--bg-secondary'], 4.5],
  ['chosen segmented option', '--accent-pop-text', ['--accent-pop-tint', '--bg-secondary'], 4.5],
  ['pressed filter chip', '--accent-pop-text', ['--accent-pop-tint', '--bg-secondary'], 4.5],
  ['copied copy button on the meta panel', '--text-primary', ['--accent-pop-tint', '--bg-tertiary'], 4.5],
  ['muted caption on a field', '--text-muted', ['--bg-tertiary'], 4.5],
  ['focus ring on the card', '--focus-ring', ['--bg-secondary'], 3],
  ['focus ring on a field', '--focus-ring', ['--bg-tertiary'], 3],
];

for (const [name, t] of [['dark', dark], ['light', light]]) {
  for (const [what, fg, stack, floor] of PAIRS) {
    test(`${name} theme: ${what} meets ${floor}:1`, () => {
      const r = ratio(surface(t, [fg]), surface(t, stack));
      assert.ok(r >= floor, `${fg} on ${stack.join(' over ')} is ${r.toFixed(2)}:1`);
    });
  }
}

// The filled teal buttons (`.ask-go`, `.ti-ask`) print the page color on a teal; in the light theme they rest on
// the darker step, which is the pair that must hold.
test('filled teal buttons: page-color label on the teal each theme rests on meets 4.5:1', () => {
  assert.match(css, /\[data-theme="light"\] \.ask-form \.ask-go,\s*\[data-theme="light"\] \.ti-ask \{ background: var\(--accent-pop-strong\); \}/);
  assert.ok(ratio(surface(dark, ['--bg-primary']), surface(dark, ['--accent-pop'])) >= 4.5);
  assert.ok(ratio(surface(light, ['--bg-primary']), surface(light, ['--accent-pop-strong'])) >= 4.5);
  assert.ok(ratio(surface(light, ['--bg-primary']), surface(light, ['--accent-pop-text'])) >= 4.5);
});

// The pairs above are only the pairs on screen if the rules use those tokens.
test('the copied copy button and the pressed filter chip print the tokens measured above', () => {
  assert.equal(block(".copy-btn[data-copied='1']").match(/[\s;{]color:\s*var\((--[\w-]+)\)/)[1], '--text-primary');
  assert.equal(block('.chip--filter[aria-pressed="true"]').match(/[\s;{]color:\s*var\((--[\w-]+)\)/)[1], '--accent-pop-text');
});
