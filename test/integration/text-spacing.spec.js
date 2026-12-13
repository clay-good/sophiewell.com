// spec-v1960: WCAG 1.4.12 text spacing. A reader who raises line height to 1.5, letter spacing to 0.12em, word
// spacing to 0.16em and paragraph spacing to 2em loses no content and gets no horizontal scroll on a 320px
// screen. A whole-catalog sweep under exactly that stylesheet found five tools pushed past the viewport -- a
// result headline written as an h2 and the band pill, neither of which wrapped a word with no break in it
// ("(observation/imaging)", "oropharyngeal/respiratory-predominant") -- and none after the fix.
import { test, expect } from '@playwright/test';

test.skip(({ browserName }) => browserName !== 'chromium', 'one engine; layout under a user stylesheet');

const SPACING = '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }';

for (const id of ['alvarado-pas', 'psi', 'steroid-equiv', 'mgfa', 'heckerling-pneumonia']) {
  test(`${id} keeps to a 320px screen with WCAG text spacing applied`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(`/#${id}`);
    await expect(page.locator('#q-results')).not.toBeEmpty();
    await page.addStyleTag({ content: SPACING });
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
}
