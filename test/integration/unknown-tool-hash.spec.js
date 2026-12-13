// spec-v1981: a link to a tool id that does not exist -- a typo, or an uncached /tools/<x>/ the service worker
// sends to the app offline -- showed the home page with no word that the link was wrong. It now says so and
// searches for the id's words, so the tool it meant is one click away. Focus is not moved.
import { test, expect } from '@playwright/test';

test('an unknown tool id says so and searches for its words', async ({ page }) => {
  await page.goto('/#chads-vasc');
  await expect(page.locator('main .deprecation-notice')).toHaveText('No tool lives at #chads-vasc. The closest matches are below.');
  await expect(page.locator('#hero-search')).toHaveValue('chads vasc');
  await expect(page.locator('#hero-search-results li').first()).toContainText('CHA2DS2-VASc');
  expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
});

test('a retired id still redirects, and a #/ route is not treated as a tool id', async ({ page }) => {
  await page.goto('/#kings-score');
  await expect(page).toHaveURL(/#king-score/);
  await page.goto('/#/nope');
  await expect(page.locator('main .deprecation-notice')).toHaveCount(0);
});
