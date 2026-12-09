// spec-v1900: a text input fires its native `change` when focus LEAVES it, which happens at MOUSEDOWN --
// before the click the reader is making. Views bind `run` to that `change`, and `run` clears the result
// region, so the button was removed from the document before its own click was dispatched and the press did
// nothing. A second press worked, which is why it read as flaky rather than broken.
//
// Measured before the fix across a sample of 36 tools: of the 10 with both a copy button and a text field,
// 10 lost the first click; untouched, all 10 copied on the first press. So the editing is what broke it --
// the most ordinary order there is: fill the form in, then copy the answer.
//
// These three stand for that set. The assertion is an intercepted `clipboard.writeText`, never the button's
// copied-label: the label undoes itself after 1.5s and is also lost when the node is replaced, and an empty
// clipboard cannot tell "copied nothing" from "never clicked".
import { test, expect } from '@playwright/test';

const TOOLS = ['recist', 'midas', 'ipass-handoff'];

test.beforeEach(async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.addInitScript(() => {
    window.__writes = [];
    const orig = navigator.clipboard.writeText.bind(navigator.clipboard);
    navigator.clipboard.writeText = (t) => { window.__writes.push(String(t)); return orig(t); };
  });
});

for (const id of TOOLS) {
  test(`${id}: editing a field does not cost the reader their copy`, async ({ page }) => {
    await page.goto(`/#${id}`, { waitUntil: 'load' });

    const field = page.locator('#tool-body input[type="text"], #tool-body input[type="number"], #tool-body textarea').first();
    await expect(field).toBeVisible();
    await field.focus();
    await field.press('End');
    await field.type('1');
    await page.waitForTimeout(120);

    // Watch the region so the deferred recompute can be proved to have happened, not merely assumed.
    await page.evaluate(() => {
      window.__rebuilds = 0;
      window.__writes.length = 0;
      const r = document.getElementById('q-results');
      new MutationObserver((recs) => {
        for (const x of recs) if (x.type === 'childList') window.__rebuilds += 1;
      }).observe(r, { childList: true, subtree: true });
    });

    const btn = page.locator('#q-results button.copy-btn').first();
    await expect(btn).toBeVisible();
    await btn.click();

    // ONE click, deliberately: clicking twice would hide exactly the defect this guards.
    await expect.poll(() => page.evaluate(() => window.__writes.length), {
      message: 'the copy handler never ran on the first click',
    }).toBe(1);

    const copied = await page.evaluate(() => window.__writes[0]);
    expect(copied.trim().length).toBeGreaterThan(0);

    // And the recompute that was held back must still arrive, or this traded one defect for another.
    await expect.poll(() => page.evaluate(() => window.__rebuilds), {
      message: 'the deferred recompute never ran, so a change event was swallowed',
    }).toBeGreaterThan(0);
  });
}
