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

test.beforeEach(async ({ page, context, browserName }) => {
  // spec-v1943: `clipboard-read` and `clipboard-write` are Chromium-only permission names in
  // Playwright. Firefox and WebKit reject them outright -- `browserContext.grantPermissions:
  // Unknown permission: clipboard-read` -- so this line threw in `beforeEach` and failed all five
  // tests in this file, three times each, in both engines of the nightly cross-browser lane from
  // the night this spec landed. The two sibling copy specs (docs/spec-v1897.md, spec-v1898) skip
  // off Chromium entirely and so never met it.
  //
  // Skipping is the wrong fix here: what this file guards is the ORDER in which an engine fires a
  // text input's native `change` against the click that follows, which is exactly the thing that
  // differs between engines. So the tests keep running in all three and only the grant is
  // Chromium's. Nothing here reads the clipboard back -- every assertion is on `window.__writes`,
  // filled by the interception below before the real write is attempted -- so the grant buys only
  // a clean write underneath, and its absence cannot make a pass look like a failure.
  if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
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

// spec-v1902: the other arm, and the reason the deferral is conditional.
//
// `carin-eob-reader`'s coinsurance box is one of three fields in the catalog whose view recomputes on
// `change` ONLY. After an edit there, what is on screen is STALE until the change lands -- so deferring that
// recompute past a press would hand the reader a copy of the previous answer. A wrong number quietly copied
// is far worse than a press that has to be repeated, so here the recompute goes through and the press is
// lost, exactly as it did before spec-v1900.
//
// This test is what keeps that distinction honest: it fails if the deferral is ever widened to apply where
// the screen is not already current.
test('a view that recomputes only on change is left alone', async ({ page }) => {
  await page.goto('/#carin-eob-reader', { waitUntil: 'load' });
  await page.locator('#cer-file, input[type=file]').first()
    .setInputFiles('test/fixtures/file-kinds/carin-eob.json');
  await expect(page.locator('#q-results details.receipt').first()).toBeVisible({ timeout: 15000 });

  const coins = page.locator('#cer-coins');
  await coins.focus();
  await coins.fill('37');
  await page.waitForTimeout(150);

  await page.evaluate(() => {
    window.__rebuilds = 0;
    new MutationObserver(() => { window.__rebuilds += 1; })
      .observe(document.getElementById('tool-body'), { childList: true, subtree: true });
  });

  await page.locator('#q-results button.copy-btn').first().click();

  // The recompute the edit earned must still happen on this press, not be held back behind it.
  await expect.poll(() => page.evaluate(() => window.__rebuilds), {
    message: 'the real recompute was deferred, so a stale answer was on screen to be copied',
  }).toBeGreaterThan(0);

  // And nothing may have been copied off the stale screen before it.
  const writes = await page.evaluate(() => (window.__writes || []).length);
  expect(writes).toBe(0);
});

// spec-v1904: the same promise after routing from one tool to another.
//
// Every other test here loads its page fresh, which is the one path that cannot catch a watcher bound to a
// node that routing replaces. `#tool-body` IS replaced on a hash change, so this walks the reader's actual
// route -- open one tool, go to another without a page load, then type and press once.
test('the first press still lands after routing to another tool', async ({ page }) => {
  await page.goto('/#recist', { waitUntil: 'load' });
  await page.evaluate(() => { document.getElementById('tool-body').dataset.probe = 'first'; });

  await page.evaluate(() => { window.location.hash = '#midas'; });
  await page.waitForTimeout(400);
  // Confirm the premise: this is a different element, not the one the first render left behind.
  const replaced = await page.evaluate(() => {
    const b = document.getElementById('tool-body');
    return b ? b.dataset.probe !== 'first' : 'no tool-body';
  });
  expect(replaced, 'the premise no longer holds: tool-body survived routing').toBe(true);

  const field = page.locator('#tool-body input[type="text"], #tool-body input[type="number"], #tool-body textarea').first();
  await expect(field).toBeVisible();
  await field.focus();
  await field.press('End');
  await field.type('1');
  await page.evaluate(() => { window.__writes.length = 0; });
  await page.waitForTimeout(150);

  const btn = page.locator('#q-results button.copy-btn').first();
  await expect(btn).toBeVisible();
  await btn.click();
  await expect.poll(() => page.evaluate(() => window.__writes.length), {
    message: 'the first press was lost on a tool reached by routing',
  }).toBe(1);
});
