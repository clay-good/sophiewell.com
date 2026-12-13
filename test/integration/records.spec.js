// spec-v1624 / spec-v1613 Tests: a synthetic health record (no real person)
// dropped on the home page fills the tools it can. The ready answers are the
// tools' own; opening one fills its fields from memory, marks each, and puts
// nothing from the file in the URL or history.

import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const REC = join(process.cwd(), 'test', 'fixtures', 'records');
const file = (name) => ({ name, mimeType: 'application/octet-stream', buffer: readFileSync(join(REC, name)) });

// The record's ages, recency notes and eGFR are read against today. Pin the page clock to the date the
// unit tests use (test/unit/record-readers.test.js), or "14 months ago" and the age-58 eGFR drift with the
// calendar: the first went red on October 4, 2026, and the second would on March 15, 2027.
const NOW = new Date('2026-09-29T12:00:00Z');

async function drop(page, files) {
  await page.clock.install({ time: NOW });
  await page.goto('/');
  const chooser = page.waitForEvent('filechooser');
  await page.locator('#hero-files-button').click();
  await (await chooser).setFiles(files);
}

for (const name of ['ccd-labs.xml', 'fhir-labs.json']) {
  test(`${name}: the record panel lists ready tools, one-short tools and the values found`, async ({ page }) => {
    await drop(page, [file(name)]);
    await expect(page).toHaveURL(/#\/records$/);
    await expect(page.locator('h1')).toHaveText('Your record can fill these tools');
    const egfr = page.locator('.record-ready li[data-tool="egfr"]');
    await expect(egfr).toContainText('58');
    await expect(egfr.locator('.record-used')).toContainText('Creatinine, serum or plasma 1.1 mg/dL (June 14, 2026)');
    await expect(page.locator('.record-ready li[data-tool="prevent"]')).toContainText('needs your answer:');
    await expect(page.locator('li[data-tool="fib4"]')).toContainText('needs alt');
    await expect(page.locator('.record-values')).toContainText('From July 20, 2025, 14 months ago.');
    await expect(page.getByText('Two results at the same time disagree, so neither is used.').first()).toBeVisible();
    await expect(page.getByText(/is not one this value converts from/)).toBeVisible();
    await expect(page.getByText(/more than five years old/)).toBeVisible();
  });
}

test('opening a ready tool fills it from memory, marks each field, and keeps the URL clean', async ({ page }) => {
  await drop(page, [file('ccd-labs.xml')]);
  const answerEl = page.locator('.record-ready li[data-tool="egfr"] .record-answer');
  await expect(answerEl).toHaveText(/^eGFR: 58\.\d mL/);
  const answer = (await answerEl.textContent()).trim();
  const historyBefore = await page.evaluate(() => history.length);
  await page.locator('.record-ready li[data-tool="egfr"] .record-open').click();
  await expect(page).toHaveURL(/#egfr$/);
  await expect(page.locator('#scr')).toHaveValue('1.1');
  await expect(page.locator('#age')).toHaveValue('58');
  await expect(page.locator('#sex')).toHaveValue('F');
  await expect(page.locator('.field-provenance').first()).toHaveText('from your file, June 14, 2026');
  await expect(page.getByText("Links aren't made from file values.")).toBeVisible();
  await page.waitForTimeout(300);
  // Nothing from the file in the fragment, now or after an edit.
  expect(new URL(page.url()).hash).toBe('#egfr');
  const captions = await page.locator('.field-provenance').count();
  await page.locator('#age').fill('59');
  // spec-v1952: a value the reader typed is not "from your file"; the other fields still are.
  await expect(page.locator('.field-provenance')).toHaveCount(captions - 1);
  await page.waitForTimeout(300);
  expect(new URL(page.url()).hash).toBe('#egfr');
  expect(await page.evaluate(() => history.length)).toBe(historyBefore + 1);
  // The panel's answer is the tool's own.
  await page.locator('#age').fill('58');
  await expect(page.locator('#q-results')).toContainText(answer);
});

// spec-v1953: Reset to example takes every file value off the page, so the page stops withholding the link.
test('after Reset to example, a record-filled tool gives the link back, carrying only the example', async ({ page }) => {
  await drop(page, [file('ccd-labs.xml')]);
  await page.locator('.record-ready li[data-tool="egfr"] .record-open').click();
  await expect(page.locator('#scr')).toHaveValue('1.1');
  await expect(page.getByText("Links aren't made from file values.")).toBeVisible();
  await page.locator('.example-reset').first().click();
  await expect(page.getByText("Links aren't made from file values.")).toHaveCount(0);
  await expect(page.locator('.copy-row button', { hasText: /copy link/i })).toHaveCount(1);
  await expect(page).toHaveURL(/#egfr&q=.*scr%3D1\.0/);
  // Nothing the file held reaches the URL.
  expect(decodeURIComponent(new URL(page.url()).hash)).not.toMatch(/scr=1\.1|age=58|79\.83|165/);
});

// spec-v1871: the sentence spec-v1867 added to the panel, on the page. The lib counts a value it could not
// read; this is the only test that the reader is ever told. The fixture is fhir-labs.json plus one
// hemoglobin whose valueQuantity.value is an object instead of a number -- what a converter that wraps a
// quantity produces -- so the other fifteen values still read and the panel still fills its tools.
test('a value the reader could not read is reported on the panel, naming the file', async ({ page }) => {
  await drop(page, [file('fhir-unreadable-value.json')]);
  await expect(page).toHaveURL(/#\/records$/);
  await expect(page.locator('.record-panel')).toContainText(
    '1 value in fhir-unreadable-value.json was written in a shape this tab could not read',
  );
  // the rest of the record still reads
  await expect(page.locator('.record-ready li[data-tool="egfr"]')).toContainText('58');
});

test('a record with nothing unreadable says nothing about unreadable values', async ({ page }) => {
  await drop(page, [file('fhir-labs.json')]);
  await expect(page.locator('.record-panel')).not.toContainText('could not read');
});
