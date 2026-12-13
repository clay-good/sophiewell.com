// spec-v1949 / spec-v1958: a tool's scope ("Decision support, not a verdict. This applies ... It does not ...")
// is printed once, outside the answer. These views also printed the lib's identical `scopeNote` inside the
// answer region, so the same two sentences sat on the page twice and were re-read to a screen reader with
// every result. The rule checked here: no paragraph in the answer is already said, whole, elsewhere on the
// page. The ids are a sample: three of the views spec-v1949 fixed and all five spec-v1958 fixed.
import { test, expect } from '@playwright/test';

test.skip(({ browserName }) => browserName !== 'chromium', 'one engine; the rule is about page text');

const IDS = [
  'rls-criteria', 'who-hearing-grade', 'priapism-gas',
  'periop-bridging', 'gadolinium-nsf', 'sea-guideline', 'polyp-surveillance', 'hiv-pep-occupational',
];

for (const id of IDS) {
  test(`${id}: no answer paragraph repeats one already on the page`, async ({ page }) => {
    await page.goto(`/#${id}`);
    await expect(page.locator('#q-results')).not.toBeEmpty();
    await page.waitForTimeout(400);
    const repeated = await page.evaluate(() => {
      const q = document.getElementById('q-results');
      const body = document.getElementById('tool-body');
      const norm = (s) => (s || '').replace(/\s+/g, ' ').trim();
      const outside = [...body.querySelectorAll('p, li')].filter((n) => !q.contains(n) && !n.closest('select')).map((n) => norm(n.textContent));
      return [...q.querySelectorAll('p')].map((p) => norm(p.textContent)).filter((t) => t.length >= 60 && outside.some((o) => o.includes(t)));
    });
    expect(repeated).toEqual([]);
  });
}
