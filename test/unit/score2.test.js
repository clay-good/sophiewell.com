// spec-v103 2.1: SCORE2 (ESC 2021, age 40-69). Fixtures reproduce the two ESC
// published worked examples (50yo smoker, SBP 140, TC 5.5, HDL 1.3 mmol/L).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { score2 } from '../../lib/cvrisk-v103.js';

const base = { age: 50, smoker: true, sbp: 140, totalChol: 5.5, hdl: 1.3 };

test('missing inputs -> invalid', () => {
  assert.equal(score2({ age: 50, region: 'low' }).valid, false);
});

test('unrecognized region -> surfaced fallback, no undefined read', () => {
  const r = score2({ ...base, male: true, region: 'bogus' });
  assert.equal(r.valid, false);
  assert.match(r.band, /risk region/);
});

test('ESC worked example, men: low region 5.9% .. very-high 14.0%', () => {
  assert.equal(score2({ ...base, male: true, region: 'low' }).risk, 5.9);
  assert.equal(score2({ ...base, male: true, region: 'very-high' }).risk, 14);
});

test('ESC worked example, women: low region 4.2% .. very-high 13.7%', () => {
  assert.equal(score2({ ...base, male: false, region: 'low' }).risk, 4.2);
  assert.equal(score2({ ...base, male: false, region: 'very-high' }).risk, 13.7);
});

test('region drives the ESC category flip at a fixed profile', () => {
  // age 50 (50-69 band): low < 5, high < 10, very-high >= 10.
  assert.equal(score2({ ...base, male: true, region: 'low' }).category, 'high'); // 5.9%
  assert.equal(score2({ ...base, male: true, region: 'very-high' }).category, 'very-high'); // 14%
});

test('extreme fuzzed inputs clamp to a probability in [0,100]', () => {
  // spec-v1224: the systolic BP is the one predictor with a plausibility
  // envelope, so the overflow probe drives it to the top of that envelope and
  // fuzzes the rest. An SBP past the envelope is refused, not clamped.
  // spec-v1406: so is an age past the ageYears envelope; age sits at its top too.
  const r = score2({ age: 69, male: true, smoker: true, sbp: 300, totalChol: 1e9, hdl: 0, region: 'very-high' });
  assert.ok(r.risk >= 0 && r.risk <= 100 && Number.isFinite(r.risk));
});

// spec-v1408: SCORE2 is fitted on ages 40-69 (its own note). Outside that it clamped the age and
// answered: a 95-year-old was read on a 69-year-old's coefficients, "10-year CVD risk 7.6%".
test('an age outside the fitted 40-69 is refused, not clamped', () => {
  for (const age of [39, 95]) {
    const r = score2({ age, male: true, smoker: false, sbp: 120, totalChol: 5, hdl: 1.3, region: 'low' });
    assert.equal(r.valid, false, String(age));
    assert.match(r.band, /fitted on ages 40 to 69/);
  }
  assert.equal(score2({ age: 40, male: true, smoker: false, sbp: 120, totalChol: 5, hdl: 1.3, region: 'low' }).valid, true);
});

// spec-v1740: a negative HDL was clamped to the 0.2 mmol/L floor and read as a very low HDL.
test('a negative HDL is refused, not clamped to the model floor', () => {
  const r = score2({ ...base, male: true, region: 'very-high', hdl: -1.3 });
  assert.equal(r.valid, false);
  assert.match(r.band, /HDL/);
  assert.equal(score2({ ...base, male: true, region: 'very-high', hdl: 0 }).valid, true);
  assert.equal(score2({ ...base, male: true, region: 'very-high' }).valid, true);
});

// spec-v2036: the ESC category is read from the unrounded risk. SBP 155.5 gives a raw 4.96%, which
// used to print "5%" and read "high" at age 55, where the 50-69 line is 5%.
test('category from the unrounded risk at the 5% line (spec-v2036)', () => {
  const r = score2({ age: 55, male: true, smoker: false, sbp: 155.5, totalChol: 5, hdl: 1.3, region: 'low' });
  assert.equal(r.category, 'low-to-moderate');
  assert.ok(r.risk < 5, `printed ${r.risk} must stay under the 5% line it was graded against`);
});
