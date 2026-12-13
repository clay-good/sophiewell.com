// spec-v1962: in forced-colors mode (Windows High Contrast) a chosen option still looks chosen. The system
// replaces author colors there, and the chosen segment of a segmented control and the highlighted search
// suggestion were marked by color and background alone, so they rendered exactly like their neighbors.
import { test, expect } from '@playwright/test';

test.skip(({ browserName }) => browserName !== 'chromium', 'forced-colors emulation');

// What a reader sees: the background blended over the system Canvas color (a 0.94-alpha white on a white
// canvas IS white), the text color, and any outline.
const look = (l) => l.evaluate((e) => {
  const probe = document.createElement('div');
  probe.style.cssText = 'background: Canvas; position: absolute; width: 1px; height: 1px;';
  document.body.appendChild(probe);
  const rgba = (s) => { const p = s.match(/[\d.]+/g).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const canvas = rgba(getComputedStyle(probe).backgroundColor);
  probe.remove();
  const c = getComputedStyle(e);
  const b = rgba(c.backgroundColor);
  const seen = ['r', 'g', 'b'].map((k) => Math.round(b[k] * b.a + canvas[k] * (1 - b.a))).join(',');
  return [seen, c.color, c.outlineStyle === 'none' ? 'no outline' : `${c.outlineStyle} ${c.outlineColor}`].join(' | ');
});

test.beforeEach(async ({ page }) => { await page.emulateMedia({ forcedColors: 'active' }); });

test('the chosen segment differs from an unchosen one', async ({ page }) => {
  await page.goto('/#metabolic-syndrome');
  const seg = page.locator('.segmented').first();
  await seg.getByRole('radio').first().click();
  const on = await look(seg.locator('[aria-checked="true"]'));
  const off = await look(seg.locator('[aria-checked="false"]').first());
  expect(on).not.toBe(off);
});

test('the highlighted search suggestion differs from the others', async ({ page }) => {
  await page.goto('/');
  await page.locator('#hero-search').fill('kidney');
  await expect(page.locator('.hero-search-result').nth(1)).toBeVisible();
  await page.keyboard.press('ArrowDown');
  const on = await look(page.locator('.hero-search-result.is-active'));
  const off = await look(page.locator('.hero-search-result:not(.is-active)').first());
  expect(on).not.toBe(off);
});
