// spec-v1959: text in the tool page meets WCAG AA contrast (4.5:1, or 3:1 for large text) against the first
// opaque background behind it, in both themes. Nothing checked colour contrast: the static a11y lint reads
// markup, and the runtime sweep in all-tools.spec.js checks names. A whole-catalog sweep with this same
// measurement found two failures -- the "Related tools" links (4.39:1 on the light theme, on every tool) and
// the amber "MISSING:" completeness line (2.61:1 light, 4.41:1 dark) -- and none after the fix. These pages
// carry both.
import { test, expect } from '@playwright/test';

test.skip(({ browserName }) => browserName !== 'chromium', 'one engine; colour is computed style');

const PAGES = ['breach-clock', 'bmi', 'geneva-original'];

const measure = () => {
  const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(',').map(parseFloat); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const bgOf = (el) => { for (let n = el; n; n = n.parentElement) { const c = parse(getComputedStyle(n).backgroundColor); if (c && c.a > 0.9) return c; } return { r: 0, g: 0, b: 0, a: 1 }; };
  const bad = [];
  const seen = new Set();
  const w = document.createTreeWalker(document.querySelector('main'), 4 /* NodeFilter.SHOW_TEXT */);
  for (let t = w.nextNode(); t; t = w.nextNode()) {
    const el = t.parentElement;
    if (!el || seen.has(el) || !t.textContent.trim()) continue;
    seen.add(el);
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || el.closest('.visually-hidden, [hidden], details:not([open]) > :not(summary), option, select')) continue;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
    const fg = parse(cs.color); if (!fg) continue;
    const bg = bgOf(el);
    const c = fg.a < 1 ? { r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a) } : fg;
    const L1 = lum(c), L2 = lum(bg);
    const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const size = parseFloat(cs.fontSize);
    const need = (size >= 24 || (parseInt(cs.fontWeight, 10) >= 700 && size >= 18.66)) ? 3 : 4.5;
    if (ratio < need) bad.push(`${el.tagName.toLowerCase()}.${[...el.classList].join('.')} ${ratio.toFixed(2)}:1 "${t.textContent.trim().slice(0, 40)}"`);
  }
  return bad;
};

for (const theme of ['dark', 'light']) {
  for (const id of PAGES) {
    test(`${id}, ${theme} theme: every line of text meets AA contrast`, async ({ page }) => {
      await page.goto(`/#${id}`);
      await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme);
      await expect(page.locator('#q-results')).not.toBeEmpty();
      await page.waitForTimeout(300);
      expect(await page.evaluate(measure)).toEqual([]);
    });
  }
}

// spec-v1964: and on paper. Printing from the dark theme (the default) kept the dark theme's near-white text
// on the white print page -- field labels and answer values at 1:1. theme.js now prints in the light theme and
// restores the reader's theme afterwards; the folded citation, opened for print, also measured 4.39:1 until
// its link took the text token. A whole-catalog sweep printing from the dark theme now finds nothing.
for (const id of PAGES) {
  test(`${id}, printed from the dark theme: every line of text meets AA contrast`, async ({ page }) => {
    await page.emulateMedia({ media: 'print' });
    await page.goto(`/#${id}`);
    await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
    await expect(page.locator('#q-results')).not.toBeEmpty();
    await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
    await page.waitForTimeout(300);
    expect(await page.evaluate(measure)).toEqual([]);
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
    expect(await page.evaluate(() => document.documentElement.getAttribute('data-theme'))).toBe('dark');
  });
}
