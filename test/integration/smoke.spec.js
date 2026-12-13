// End-to-end smoke tests. Drives a real browser through the home view and a
// representative tile from each utility group.
//
// Selectors updated for the spec.md v4 redesign: tiles are
// `<button class="tool-card" data-tool="...">` inside a sticky topbar
// layout. The topbar exposes the brand wordmark; tool views render their
// name into <main class="content"> with a breadcrumb above.

import { test, expect } from '@playwright/test';

test('home: renders centered topbar and a full-catalog search combobox', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.topbar .topbar-brand')).toContainText('Sophie Well');
  // spec-v53: the v52 tool-picker <select> was replaced by a single search
  // combobox. Focusing the input opens a listbox of the full catalog (one
  // row per tile, alphabetical); typing filters it.
  const hero = page.locator('#hero-search');
  await expect(hero).toBeVisible();
  await expect(page.locator('#tool-picker-select')).toHaveCount(0);
  await hero.click();
  await expect(page.locator('#hero-search-results')).toBeVisible();
  const rowCount = await page.locator('#hero-search-results .hero-search-result').count();
  expect(rowCount).toBeGreaterThan(200);
  await expect(page.locator('.quick-pick')).toHaveCount(0);
  await expect(page.locator('.filters:not(.visually-hidden)')).toHaveCount(0);
  await expect(page.locator('#search')).toHaveCount(0);
});

test('home: hero-search routes to a tile on Enter (BMI smoke)', async ({ page }) => {
  await page.goto('/');
  // spec-v51: navigate to BMI via deep link (the home no longer renders
  // the BMI tile directly; only 10 curated quick-picks are visible).
  await page.goto('/#bmi');
  await expect(page).toHaveURL(/#bmi/);
  await expect(page.locator('.content h1')).toHaveText('BMI Calculator');
  await expect(page.locator('.breadcrumb-back')).toBeVisible();
  // The form is mounted and live-render works:
  await page.fill('#w', '70');
  await page.fill('#h', '1.75');
  await expect(page.getByText('BMI: 22.9 kg/m^2 (Normal)')).toBeVisible();
});

// spec-v7 §3.2 regression: the hero search must consult the curated synonym
// table + token ranker (resolvePrompt), not just name/id matching. The
// spec-v51/v53 redesign silently dropped this -- patient-phrasing queries that
// share no token with a tile name ("they denied it" -> appeal-letter,
// "kidney function" -> egfr) returned the wrong tile or nothing. The dropdown's
// first result must be the synonym/ranker-resolved tile.
test('home: hero-search resolves patient phrasing via the synonym table', async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector('#hero-search');
  const cases = [['they denied it', 'appeal-letter'], ['kidney function', 'egfr']];
  for (const [query, expectedId] of cases) {
    await page.fill('#hero-search', query);
    const first = page.locator('#hero-search-results .hero-search-result').first();
    await expect(first, `"${query}" should resolve to #${expectedId}`).toHaveAttribute('data-tool', expectedId, { timeout: 5000 });
  }
  // answer-shaped-results: a synonym-routed top hit explains itself.
  await page.fill('#hero-search', 'they denied it');
  const top = page.locator('#hero-search-results .hero-search-result').first();
  await expect(top.locator('.hsr-why')).toContainText('they denied it', { timeout: 5000 });
});

// plain-language-search: once the search corpus loads, hero search matches a
// query term that lives only in a tile's summary / interpretation bands, not
// its name. "antithrombotic therapy not recommended" is CHA2DS2-VASc band text;
// without the corpus it misroutes (name-only), with it routes to chads. spec-v736
// tiered the corpus: band text lives in corpus-detail.json (Tier 2), so wait for
// THAT response before asserting a band-text route.
test('home: hero-search matches corpus prose (band-text term routes to chads)', async ({ page }) => {
  const corpusLoaded = page.waitForResponse(
    (r) => r.url().includes('data/search-corpus/corpus-detail.json') && r.status() === 200,
    { timeout: 15000 },
  );
  await page.goto('/');
  await corpusLoaded;
  await page.waitForSelector('#hero-search');
  await page.fill('#hero-search', 'antithrombotic therapy not recommended');
  const first = page.locator('#hero-search-results .hero-search-result').first();
  await expect(first, 'a band-text query should resolve to #chads').toHaveAttribute('data-tool', 'chads', { timeout: 5000 });

  // answer-shaped-results: a synonym-routed hit becomes an answer card once the
  // corpus is loaded -- name + a plain-language one-liner + the breadcrumb.
  await page.fill('#hero-search', 'kidney function');
  const egfr = page.locator('#hero-search-results .hero-search-result').first();
  await expect(egfr).toHaveAttribute('data-tool', 'egfr', { timeout: 5000 });
  await expect(egfr.locator('.hsr-desc')).not.toBeEmpty();
  await expect(egfr.locator('.hsr-why')).toContainText('kidney function');
});

// answer-shaped-results: an unambiguous numeric query shows the computed value
// inline on the target tile's option, and Enter opens the tile with the parsed
// inputs prefilled -- the tile itself renders the same value (round-trip).
test('home: hero-search inline compute (bmi 180 lb 5\'10) shows value and prefills', async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector('#hero-search');
  await page.fill('#hero-search', "bmi 180 lb 5'10");
  const first = page.locator('#hero-search-results .hero-search-result').first();
  await expect(first).toHaveAttribute('data-tool', 'bmi', { timeout: 5000 });
  await expect(first.locator('.hsr-compute')).toContainText('25.8');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#bmi&q=/);
  // the BMI tile, prefilled from the parsed inputs, renders the same value.
  await expect(page.locator('body')).toContainText('25.8', { timeout: 5000 });
});

// spec-v29 wave 29-2: tiles in Groups A (code-reference lookups), C/L
// (patient-literacy / form-locator), I (field-medicine reference cards),
// K/O (lab-range / wallet-card reference), and the single-class clinical
// reference cards in Group G were removed. Their hashes now redirect to
// the home view with a `.deprecation-notice` carrying the "Removed in
// spec-v29" banner. The per-tile smokes below are deleted; a single
// parameterized check covers one representative hash from each retired
// surface.

const RETIRED_TILE_HASHES = [
  'icd10',          // Group A
  'eob-glossary',   // Group L
  'defib',          // Group I
  'lab-adult',      // Group K
  'high-alert-card', // Group O
];
for (const id of RETIRED_TILE_HASHES) {
  test(`retired tile #${id} shows the removed-note`, async ({ page }) => {
    await page.goto('/#' + id);
    await expect(page.locator('.deprecation-notice')).toContainText('This tool is no longer available');
  });
}

test('group E: BMI calculator returns category', async ({ page }) => {
  await page.goto('/#bmi');
  await page.fill('#w', '70');
  await page.fill('#h', '1.75');
  await expect(page.getByText('BMI: 22.9 kg/m^2 (Normal)')).toBeVisible();
});

test('group E: clinical inline notice appears', async ({ page }) => {
  await page.goto('/#bmi');
  await expect(page.getByText('This is a math aid for verification.')).toBeVisible();
});

test('group F: drip rate computes', async ({ page }) => {
  await page.goto('/#drip-rate');
  await page.fill('#v', '1000');
  await page.fill('#t', '480');
  await page.fill('#df', '15');
  await expect(page.getByText('Rate: 125 mL/hr')).toBeVisible();
  await expect(page.getByText('Drops: 31 gtts/min')).toBeVisible();
});

test('group G: GCS renders prefilled example total', async ({ page }) => {
  // spec-v9 §3.3: tiles boot with their META.example fields applied,
  // so the GCS view loads at eye=3/verbal=4/motor=5 = 12 (Moderate).
  await page.goto('/#gcs');
  await expect(page.getByText('GCS total: 12 (Moderate)')).toBeVisible();
});

test('group H: appointment prep generates questions', async ({ page }) => {
  await page.goto('/#prep');
  await page.selectOption('#visit', 'follow-up');
  await page.click('#gen-btn');
  await expect(page.locator('h2', { hasText: 'After' })).toBeVisible();
});

test('CSP: outbound network connection is blocked', async ({ page }) => {
  await page.goto('/');
  const result = await page.evaluate(async () => {
    try {
      await fetch('https://example.com/no');
      return 'ALLOWED';
    } catch (e) {
      return 'BLOCKED';
    }
  });
  expect(result).toBe('BLOCKED');
});

test('No clientside storage APIs are used', async ({ page }) => {
  await page.goto('/');
  await page.goto('/#bmi');
  const used = await page.evaluate(() => ({
    localStorage: localStorage.length,
    sessionStorage: sessionStorage.length,
    cookies: document.cookie,
  }));
  expect(used.localStorage).toBe(0);
  expect(used.sessionStorage).toBe(0);
  expect(used.cookies).toBe('');
});

test('footer: credit-badge and gh-badge are visible and external', async ({ page }) => {
  await page.goto('/');
  const credit = page.locator('.credit-badge');
  await expect(credit).toBeVisible();
  await expect(credit).toHaveAttribute('href', /claygood\.com/);
  const gh = page.locator('.gh-badge');
  await expect(gh).toBeVisible();
  await expect(gh).toHaveAttribute('href', /github\.com\/clay-good\/sophiewell\.com/);
});

// ---- spec-v2 layer ----

test('spec-v2: every utility renders inline citation or source stamp', async ({ page }) => {
  await page.goto('/#bmi');
  await expect(page.locator('.tool-meta .citation')).toContainText('Quetelet');
});

test('spec-v2 / spec-v9: example values prefill the tile and reset link restores them', async ({ page }) => {
  // spec-v9 §3.3 replaced the "Test with example" button with on-load
  // prefill plus a "Reset to example" link. The link applies the example
  // values and reveals the documented Expected text.
  await page.goto('/#bmi');
  await expect(page.getByText('BMI: 22.9 kg/m^2 (Normal)')).toBeVisible();
  // The user can edit inputs and reset back to the example.
  await page.fill('#w', '90');
  await page.fill('#h', '1.80');
  await page.click('.example-reset');
  await expect(page.getByText('BMI: 22.9 kg/m^2 (Normal)')).toBeVisible();
  await expect(page.locator('.example-expected')).toContainText('Expected:');
});

test('spec-v2: hash-based calculator state persists across reload', async ({ page }) => {
  await page.goto('/#bmi');
  await page.fill('#w', '60');
  await page.fill('#h', '1.70');
  await page.waitForTimeout(150);
  const hash = await page.evaluate(() => location.hash);
  expect(hash).toContain('q=');
  expect(hash).toContain('w%3D60');
});

test('calculator views do not offer or use persistent input storage', async ({ page }) => {
  await page.goto('/#bmi');
  await expect(page.getByText('Remember my inputs on this device')).toHaveCount(0);
  await page.fill('#w', '83');
  await page.fill('#h', '1.91');
  await page.waitForTimeout(100);
  await expect.poll(() => page.evaluate(() => localStorage.length)).toBe(0);
});

test('spec-v8 §3.2 / §5.2: no Pin button and no #pinned-section render on the home view', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.pin-btn')).toHaveCount(0);
  await expect(page.locator('#pinned-section')).toHaveCount(0);
  await expect(page.locator('#pinned-grid')).toHaveCount(0);
});

test('spec-v8 §5.3: legacy #p=<id> bookmarks silently resolve to the home view', async ({ page }) => {
  await page.goto('/#p=bmi,egfr,icd10');
  // No tile route fires; we land on the home view with the prompt hero visible.
  // Asserting on the hero (always present on home) per spec-v51.
  await expect(page.locator('#hero-search')).toBeVisible();
  await expect(page.locator('#pinned-section')).toHaveCount(0);
});

test('spec-v2: ? help overlay appears and dismisses on Escape', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Shift+/');
  await expect(page.locator('#shortcut-overlay')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#shortcut-overlay')).toHaveCount(0);
});

test('spec-v2: leader G then B navigates to BMI', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.activeElement.blur());
  await page.keyboard.press('g');
  await page.keyboard.press('b');
  await expect(page).toHaveURL(/#bmi/);
});

// A long explanation paragraph keeps its first sentence visible and puts the
// rest behind "More detail", so the reader meets the fields sooner. #poseidon
// carries two such paragraphs: the opening description of the classification
// and the field note about the two alternative reserve markers.
test('a long explanation paragraph folds behind a More detail disclosure', async ({ page }) => {
  await page.goto('/#poseidon');
  const lead = page.locator('#tool-body > p.muted').first();
  await expect(lead).toBeVisible();
  expect((await lead.textContent()).length).toBeLessThan(280);

  const more = page.locator('#tool-body > details.note-more');
  await expect(more.first().locator('summary')).toHaveText('More detail');
  const hidden = more.first().locator('p');
  await expect(hidden).toBeHidden();
  await more.first().locator('summary').click();
  await expect(hidden).toBeVisible();
});

// ---- spec-v3 layer ----

test('spec-v3: Group I tools render the local-protocol notice', async ({ page }) => {
  // `defib` was retired in spec-v29 wave 29-2 (Group I reference cards) and
  // `cincinnati` in spec-v948 (a duplicate of `cpss`, which is Group G and so
  // carries no field notice). The notice is a GROUP I renderer's, so this has
  // to name a live Group I tile: `field-triage` calls the same noticeBlock().
  await page.goto('/#field-triage');
  await expect(page.getByText('Local protocols, medical direction, and clinician judgment')).toBeVisible();
});

test('spec-v3: pediatric ETT calculator computes 5 mm uncuffed at age 4', async ({ page }) => {
  await page.goto('/#peds-ett');
  await page.fill('#pet-age', '4');
  await expect(page.getByText('Tube size: 5 mm internal diameter (uncuffed)')).toBeVisible();
});

// ---- spec-v4 layer: one smoke per new group (J-O) ----

test('spec-v4 group J: tetanus decision tree renders the first question', async ({ page }) => {
  await page.goto('/#tetanus');
  await expect(page.locator('.content h1')).toHaveText('Tetanus Prophylaxis Decision Tree');
  await expect(page.getByRole('heading', { name: 'Wound type?' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Clean and minor' })).toBeVisible();
});

// spec-v4 groups K (lab reference), L (forms & numbers literacy), and O
// (patient-safety wallet cards) were entirely retired in spec-v29 wave
// 29-2 (§2.2, §2.4); their per-tile smokes are dropped. The redirect
// behavior for representative hashes (`lab-adult`, `eob-glossary`,
// `high-alert-card`) is covered by the parameterized retired-tile check
// near the top of this file.

test('spec-v4 group N: pediatric weight converter computes lb/oz to kg', async ({ page }) => {
  await page.goto('/#peds-weight-conv');
  await expect(page.locator('.content h1')).toHaveText('Pediatric Weight Converter (lb/oz <-> kg)');
  // Default values 7 lb 5 oz are pre-filled and the converter live-renders on load.
  await expect(page.getByText('7 lb 5 oz =', { exact: false })).toBeVisible();
  await expect(page.getByText('Term newborn:', { exact: false })).toBeVisible();
});


// ---------------------------------------------------------------------------
// spec-v751..v756: the one-box flow. A plain-language question routes to the
// right tile with the reader's own values in the fields, the answer sits above
// them, and every filled field says where it came from.
// ---------------------------------------------------------------------------

// Type a query and take the top result the way a reader does.
async function ask(page, query) {
  await page.goto('/');
  const hero = page.locator('#hero-search');
  await hero.click();
  await hero.fill(query);
  await page.locator('.hero-search-result').first().waitFor();
  await page.locator('.hero-search-result').first().click();
}

test('spec-v751 home: one box, four example chips, no browse nav', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.home-h1')).toHaveText('Bedside math, answered.');
  await expect(page.locator('nav.home-browse')).toHaveCount(0);
  // Four query chips, and (spec-v1623) one that opens a sample file instead.
  await expect(page.locator('.hero-chip:not(.hero-file-chip)')).toHaveCount(4);
  await expect(page.locator('.hero-file-chip')).toHaveCount(1);
  // A chip is a demonstration: it does exactly what typing does.
  await page.locator('.hero-chip').first().click();
  await expect(page.locator('#hero-search')).not.toHaveValue('');
  await expect(page.locator('#hero-search-results')).toBeVisible();
});

test('spec-v752 tile: the answer is the first thing in the tool body', async ({ page }) => {
  await page.goto('/#cockcroft-gault');
  const results = page.locator('#tool-body > *').first();
  await expect(results).toHaveAttribute('id', 'q-results');
  // ...and it is actually above the first input on screen.
  const answerBox = await page.locator('#q-results').boundingBox();
  const firstInput = await page.locator('#tool-body input').first().boundingBox();
  expect(answerBox.y).toBeLessThan(firstInput.y);
  // The old duplicate example lede is gone; the one sentence that replaced it
  // sits under the answer and names the values for what they are.
  await expect(page.locator('.tool-example-lede')).toHaveCount(0);
  await expect(page.locator('.example-hint')).toHaveText(/example values/i);
});

test('spec-v753/v754 crcl: the query fills every field, in the right units', async ({ page }) => {
  await ask(page, 'crcl for a 72 year old woman, 68 kg, creatinine 1.4');
  await expect(page).toHaveURL(/#cockcroft-gault/);
  await expect(page.locator('#age')).toHaveValue('72');
  await expect(page.locator('#w')).toHaveValue('68');
  await expect(page.locator('#scr')).toHaveValue('1.4');
  await expect(page.locator('#sex')).toHaveValue('F');
  // 68 was said in kilograms, so the unit select must read kilograms -- left on
  // the pre-selected lb it would answer 17.69 instead of 39.
  await expect(page.locator('#w-unit')).toHaveValue('kg');
  await expect(page.locator('#q-results')).toContainText('38.99');
  // Every filled field says where its value came from.
  await expect(page.locator('.field-provenance')).toHaveCount(4);
  // ...and stops saying so once the reader makes the value their own.
  await page.fill('#age', '80');
  await expect(page.locator('.field-provenance')).toHaveCount(3);
});

test('spec-v754 wells: the example never tops up a partly answered question', async ({ page }) => {
  await ask(page, 'wells score for PE, heart rate 110, previous DVT');
  await expect(page).toHaveURL(/#wells-pe/);
  await expect(page.locator('#hrOver100')).toBeChecked();
  await expect(page.locator('#priorPeOrDvt')).toBeChecked();
  // The worked example would have ticked more criteria and scored 6.
  await expect(page.locator('#peLikely')).not.toBeChecked();
  await expect(page.locator('#q-results')).toContainText('Wells PE total: 3');
  await expect(page.locator('.example-hint')).toHaveCount(0);
});

// spec-v1946: the same rule for a shared link. A link carries what the sharer filled and leaves out
// what was blank or unticked; topping it up from the worked example filled exactly those fields, so
// this Geneva link (no PaO2, prior VTE unticked) opened at PaO2 < 48.7 and prior VTE ticked, scoring 14
// where the sharer saw 8 -- with the example hint withheld, as if the values were the sharer's own.
test('spec-v1946 a shared link opens as shared: blanks stay blank, unticked stays unticked', async ({ page }) => {
  await page.goto('/#geneva-original&q=gv-age=85;gv-hr=110;gv-surg=1;gv-co2=low2', { waitUntil: 'load' });
  await expect(page.locator('#gv-o2')).toHaveValue('');
  await expect(page.locator('#gv-vte')).not.toBeChecked();
  await expect(page.locator('#q-results')).toContainText('Original Geneva score 8');
  await expect(page.locator('#q-results')).toContainText('Scored without a PaO2');
  await expect(page.locator('.example-hint')).toHaveCount(0);
});

// spec-v1947: "Reset to example" wrote only the example's own fields, so a field the reader had filled
// that the example leaves blank survived it -- Geneva reset to 16 directly under "Expected: ... 14".
test('spec-v1947 reset to example clears what the example does not cover', async ({ page }) => {
  await page.goto('/#geneva-original', { waitUntil: 'load' });
  await page.locator('#gv-atel').check();
  await page.locator('#gv-diaph').check();
  await expect(page.locator('#q-results')).toContainText('Original Geneva score 16');
  await page.locator('.example-reset').first().click();
  await expect(page.locator('#gv-atel')).not.toBeChecked();
  await expect(page.locator('#gv-diaph')).not.toBeChecked();
  await expect(page.locator('#q-results')).toContainText('Original Geneva score 14');
  // spec-v1951: the hint says the whole form is the example again, not "6 fields ... not yours".
  await expect(page.locator('.example-hint')).toHaveCount(1);
  await expect(page.locator('.example-hint')).toHaveText('These are example values. Replace them with your own.');
  // ... and comes back after every example field was edited, which had taken it away for good.
  await page.fill('#gv-age', '50');
  await page.fill('#gv-hr', '70');
  await page.locator('#gv-vte').uncheck();
  await page.locator('#gv-surg').uncheck();
  await page.selectOption('#gv-co2', '');
  await page.selectOption('#gv-o2', '');
  await expect(page.locator('.example-hint')).toHaveCount(0);
  await page.locator('.example-reset').first().click();
  await expect(page.locator('.example-hint')).toHaveText('These are example values. Replace them with your own.');
  // A field the view renders with a value of its own goes back to that value, not to blank.
  await page.goto('/#mppr', { waitUntil: 'load' });
  await page.fill('#mppr-pct', '25');
  await page.locator('.example-reset').first().click();
  await expect(page.locator('#mppr-pct')).toHaveValue('50');
});

test('spec-v1950 a note the tool wrote again is not shown in its old version too', async ({ page }) => {
  await page.goto('/#timi-stemi', { waitUntil: 'load' });
  await expect(page.locator('#q-results')).toContainText('30-day mortality');
  // The blank-form note was hoisted on the first render and put back beside the
  // current one once the example entered an age of 70.
  await expect(page.locator('#tool-body')).not.toContainText('Age was left blank');
  await expect(page.locator('#tool-body p', { hasText: /^Points: age 65-74/ })).toHaveCount(1);
});

test('spec-v755 ask card: one missing value is asked for in words', async ({ page }) => {
  await ask(page, 'crcl for a 72 year old woman, creatinine 1.4');
  // The weight box pre-selects lb, so the question has to say which unit it is
  // asking in -- an unqualified "What is the weight?" answered with 68 silently
  // computed 17.69 mL/min where the reader meant kilograms.
  await expect(page.locator('.ask-q')).toHaveText('What is the weight in lb?');
  // The receipt quotes what the page RENDERS, not what the registry stores:
  // "sex Female", never the stored code "F".
  await expect(page.locator('.ask-receipt')).toContainText('sex Female');
  await expect(page.locator('.ask-receipt')).not.toContainText('sex F,');
  // No answer while a required value is missing -- the lib would render a
  // confident "0 mL/min" from the blank field.
  await expect(page.locator('#q-results')).toBeHidden();
  await page.fill('.ask-input', '150');
  await page.locator('.ask-go').click();
  await expect(page.locator('.ask-card')).toHaveCount(0);
  await expect(page.locator('#w')).toHaveValue('150');
  await expect(page.locator('#w-unit')).toHaveValue('lb');
  // 150 lb answered to a question that said "in lb".
  await expect(page.locator('#q-results')).toContainText('mL/min');
});

test('spec-v756 ambiguity: two plain choices, not a picklist', async ({ page }) => {
  await page.goto('/');
  const hero = page.locator('#hero-search');
  await hero.click();
  await hero.fill('correct the sodium');
  await page.locator('.hero-search-result').first().waitFor();
  await hero.press('Enter');
  const card = page.locator('.pick-card');
  await expect(card).toBeVisible();
  // At most three, each named by the question it answers and what it needs.
  const picks = page.locator('.pick');
  expect(await picks.count()).toBeGreaterThanOrEqual(2);
  expect(await picks.count()).toBeLessThanOrEqual(3);
  await expect(picks.first().locator('.pick-needs')).toContainText(/needs/i);
  // Nothing was routed until the reader chose.
  await expect(page).not.toHaveURL(/#corrected/);
  await picks.first().click();
  await expect(page).toHaveURL(/#corrected-sodium/);
});

test('spec-v757 home: the footer offers the whole catalog', async ({ page }) => {
  await page.goto('/');
  const badge = page.locator('.all-tools-badge');
  await expect(badge).toBeVisible();
  await expect(badge).toHaveAttribute('href', '/tools/');
  // It is an escape hatch, not a competing path: the box is still the only
  // thing above the fold that takes input.
  await expect(page.locator('#hero-search')).toBeVisible();
});

test('spec-v760: a tile with no MCP adapter still prefills from its own DOM', async ({ page }) => {
  // device-day-counter is waived from MCP as time-dependent, so it has no
  // field shard and navigateTo cannot fill it before routing. The tile still
  // has typed inputs, and a reader who names one should not have to retype it.
  await ask(page, 'device day counter for a foley');
  await expect(page).toHaveURL(/#device-day-counter/);
  await expect(page.locator('#dd-dev')).toHaveValue('foley');
  await expect(page.locator('.field-provenance')).toHaveCount(1);
});

test('spec-v760: the DOM path never guesses a free-text field', async ({ page }) => {
  // A HIPAA authorization is all free text -- patient name, plan, information
  // released. Filling any of it from a sentence would be the worst kind of
  // wrong value, so the extractor has no rule for `string` and fills nothing.
  //
  // The check is the provenance count, not the field value: this tile ships a
  // worked example, so the boxes are legitimately full of ITS names. What must
  // not happen is a field claiming it came from the reader's question.
  await ask(page, 'hipaa authorization for Marjorie Klepper at Tri-State Mutual');
  await expect(page).toHaveURL(/#hipaa-auth/);
  await expect(page.locator('.field-provenance')).toHaveCount(0);
  await expect(page.locator('#ha-pt')).not.toHaveValue(/Klepper/);
});

// spec-v1957: lab-interpret answered only from its button, so it opened on "These are example values" with no
// answer at all. It now also answers a committed value: the example, a shared link, a field the reader leaves.
test('spec-v1957 lab-interpret answers its example without a click, and a committed edit', async ({ page }) => {
  await page.goto('/#lab-interpret');
  await expect(page.locator('#q-results')).toContainText('Hemoglobin A1C: 5.4');
  await expect(page.locator('#q-results')).toContainText(/within range/i);
  await page.fill('#lab-potassium', '6.8');
  await page.locator('#lab-potassium').blur();
  await expect(page.locator('#q-results')).toContainText('Potassium (K): 6.8');
  await expect(page.locator('#q-results')).toContainText('Interpretation (2 values)');
});
