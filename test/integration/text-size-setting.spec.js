// spec-v1961: the page follows the reader's browser text-size setting. The root size was a fixed 17px, so a
// reader who set their browser's default font to "Very large" (24px) still read 17px text. It is now 106.25% of
// their default: 17px at the browser's 16px, 25.5px at 24px.
import { test, expect } from '@playwright/test';

test.skip(({ browserName }) => browserName !== 'chromium', 'the default font size is set through the Chromium protocol');

const rootPx = (page) => page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));

test('the root text size is 17px at the browser default', async ({ page }) => {
  await page.goto('/#bmi');
  expect(await rootPx(page)).toBe(17);
});

const largeDefault = async (page) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Page.enable');
  await cdp.send('Page.setFontSizes', { fontSizes: { standard: 24 } });
};

test('a larger browser default font size makes the page text larger', async ({ page }) => {
  await largeDefault(page);
  await page.goto('/#bmi');
  expect(await rootPx(page)).toBe(25.5);
});

// Honouring the setting made the larger size reachable, and at 320px wide 2,118 tools then scrolled sideways.
// A whole-catalog sweep at that size now finds none. One tool for each cause it found:
const CAUSES = {
  'dka-hhs': 'a field\'s 12rem min-width beat max-width: 100%',
  'metabolic-syndrome': 'the hidden select behind a segmented control took that min-width over width: 1px',
  'bohan-peter': 'the breadcrumb, a flex item, would not wrap "(Polymyositis/Dermatomyositis)"',
  egsys: 'an answer line would not wrap "Precipitating/predisposing"',
  'partd-redetermination-request': 'a letter heading would not wrap "Redetermination"',
};
for (const [id, cause] of Object.entries(CAUSES)) {
  test(`${id} keeps to a 320px screen at a 24px browser default (${cause})`, async ({ page }) => {
    await largeDefault(page);
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(`/#${id}`);
    await expect(page.locator('#tool-body')).not.toBeEmpty();
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
}
