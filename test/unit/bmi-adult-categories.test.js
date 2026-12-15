// spec-v2032: the BMI tile prints the WHO adult weight categories with no age field, and CDC applies them only
// from age 20 ("For adults 20 and older"; ages 2 through 19 use the BMI-for-age percentile,
// cdc.gov/bmi/adult-calculator/bmi-categories.html). A toddler's ordinary BMI of 16 read "Underweight" with
// nothing to say the category was not for a child. The page now says so above the result.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bmi } from '../../lib/clinical.js';

test('spec-v2032: the BMI page says the categories are for adults 20 and older', () => {
  const src = readFileSync(new URL('../../views/group-e.js', import.meta.url), 'utf8');
  const body = src.slice(src.indexOf('  bmi(root) {'), src.indexOf('  bsa(root) {'));
  assert.match(body, /weight categories are for adults 20 and older/);
  assert.match(body, /Pediatric BMI-for-Age Percentile/);
});

test('spec-v2032: the adult category is what the library returns for a toddler-sized body', () => {
  // 12 kg, 0.86 m: BMI 16.2, about the 50th percentile at age 2, and "Underweight" by the adult cut.
  assert.equal(bmi({ weightKg: 12, heightM: 0.86 }).category, 'Underweight');
});
