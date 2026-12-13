// spec-v1897: "Copy all" is how a result gets handed to someone else, and views/receipt.js says the receipt
// is there "so it can be shown to someone else and checked". It was the one action that dropped it.
//
// The getter took `innerText`, which is what is RENDERED -- and a closed <details> renders only its summary.
// So the copy carried the bare word "Receipt" and left behind the dataset edition, the tool build, the file
// hashes and the result hash. Measured on this very tool before the fix: 917 characters with no build and no
// result hash; after it, 1,346 with both.
//
// Worth noting why a unit test could not hold this: jsdom does not implement innerText, so the defect is
// invisible outside a real engine.

import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const DIR = join(process.cwd(), 'test', 'fixtures', 'file-kinds');
const era = () => ({ name: 'era.835', mimeType: 'text/plain', buffer: readFileSync(join(DIR, 'x12-835.835')) });

test.skip(({ browserName }) => browserName !== 'chromium', 'one engine; the copy path is engine-independent');

test('Copy all carries the receipt that vouches for the number', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/#x12-835-reader');
  await page.locator('#x835-files').setInputFiles(era());

  const receipt = page.locator('details.receipt');
  await expect(receipt).toBeVisible();
  // The point of the test: it is CLOSED, so innerText cannot see inside it.
  await expect(receipt).not.toHaveAttribute('open', '');

  await page.getByRole('button', { name: 'Copy all' }).click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());

  // The result itself still travels.
  expect(copied).toContain('Receipt');
  // And so does what produced it.
  expect(copied).toContain('Result SHA-256');
  expect(copied).toContain('Tool x12-835-reader');
  expect(copied).toMatch(/SHA-256 [0-9a-f]{6}/);
});

// spec-v1956: the tool's own "Copy results" button sits inside the region Copy all reads, and its label was
// pasted into the middle of the result.
test('Copy all copies the result, not the buttons beside it', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/#isth-bat');
  const own = page.locator('#q-results button', { hasText: 'Copy results' });
  await expect(own).toHaveCount(1);
  await page.getByRole('button', { name: 'Copy all' }).click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain('ISTH-BAT 5');
  expect(copied).toContain('Contributors:');
  expect(copied).not.toContain('Copy results');
  // ...and the button is still there afterwards.
  await expect(own).toBeVisible();
});
