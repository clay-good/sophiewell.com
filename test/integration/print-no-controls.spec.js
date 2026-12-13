// spec-v1963: a printed tool page carries no controls. "Copy all" and "Copy link" printed on every tool, "Copy
// results" on 2,061 and a file picker on 83; a whole-catalog sweep under print media now finds only the
// options that show the reader's choice -- segmented options and decision-tree options -- which stay.
import { test, expect } from '@playwright/test';

test.skip(({ browserName }) => browserName !== 'chromium', 'print media emulation');

const printedControls = (page) => page.evaluate(() => [...document.querySelectorAll('main button, main input[type="file"]')]
  .filter((b) => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
  .filter((b) => !b.closest('[role="radiogroup"]') && !b.classList.contains('tree-option'))
  .map((b) => (b.textContent || b.type).trim()));

test.beforeEach(async ({ page }) => { await page.emulateMedia({ media: 'print' }); });

for (const id of ['salicylate-toxicity', 'dead-space', 'partd-coverage-clock']) {
  test(`${id} prints its answer without its buttons`, async ({ page }) => {
    await page.goto(`/#${id}`);
    await expect(page.locator('#tool-body')).not.toBeEmpty();
    await page.waitForTimeout(200);
    expect(await printedControls(page)).toEqual([]);
  });
}

test('a decision-tree option still prints, since it shows the choice', async ({ page }) => {
  await page.goto('/#tetanus');
  await expect(page.locator('.tree-option').first()).toBeVisible();
});
