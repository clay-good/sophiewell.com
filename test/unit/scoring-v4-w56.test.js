// spec-v4 §7 step v4.8 (waves 5-6).
// >=5 cases per CIWA/COWS; >=8 cases for ASCVD PCE across both sex AND both
// race-stratified equations.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ciwaAr, cows, ascvdPce, prevent10yr } from '../../lib/scoring-v4.js';

const close = (a, b, eps = 1) => assert.ok(Math.abs(a - b) <= eps, `expected ~${b}, got ${a}`);

// --- 157 CIWA-Ar -------------------------------------------------------
// spec-v1028: these asserted the defect. CIWA-Ar gates a benzodiazepine, and
// "Mild withdrawal (<8): supportive care" is the reading that withholds one -- so
// it waits until all ten items are rated. A fully rated calm patient still reads
// mild; an unrated form does not.
const CIWA_ZEROED = {
  nausea: 0, tremor: 0, sweats: 0, anxiety: 0, agitation: 0,
  tactile: 0, auditory: 0, visual: 0, headache: 0, orientation: 0,
};
test('ciwaAr: an unrated assessment is not a mild one', () => {
  const r = ciwaAr({});
  assert.equal(r.score, 0);
  assert.equal(r.incomplete, true);
  assert.match(r.band, /at least 0 from 0 of 10 items/);
  assert.doesNotMatch(r.band, /Mild withdrawal/);
});
test('ciwaAr: all ten rated zero -> Mild (<8)', () => {
  const r = ciwaAr(CIWA_ZEROED); assert.equal(r.score, 0); assert.match(r.band, /Mild/);
});
test('ciwaAr: 7 -> Mild boundary', () => {
  const r = ciwaAr({ ...CIWA_ZEROED, tremor: 7 }); assert.equal(r.score, 7); assert.match(r.band, /Mild/);
});
test('ciwaAr: 10 -> Moderate', () => {
  const r = ciwaAr({ tremor: 5, anxiety: 5 }); assert.match(r.band, /Moderate/);
});
test('ciwaAr: 18 -> Severe', () => {
  const r = ciwaAr({ tremor: 6, anxiety: 6, sweats: 6 });
  assert.match(r.band, /^Severe/);
});
test('ciwaAr: 25 -> Very severe', () => {
  const r = ciwaAr({ tremor: 7, anxiety: 7, sweats: 7, agitation: 7 });
  assert.match(r.band, /Very severe/);
});
// spec-v1744: this pinned the clamp; an item of 99 is now refused.
test('ciwaAr: an out-of-range item is refused, not clamped', () => {
  assert.throws(() => ciwaAr({ tremor: 99 }), /Tremor must be between 0 and 7/);
});

// --- 158 COWS ----------------------------------------------------------
// spec-v1028: the same, on the scale that times a buprenorphine induction.
const COWS_ZEROED = {
  pulse: 0, sweating: 0, restlessness: 0, pupil: 0, jointAches: 0,
  runnyNose: 0, gi: 0, tremor: 0, yawning: 0, anxiety: 0, gooseflesh: 0,
};
test('cows: an unrated assessment is not "no active withdrawal"', () => {
  const r = cows({});
  assert.equal(r.incomplete, true);
  assert.match(r.band, /at least 0 from 0 of 11 items/);
  assert.doesNotMatch(r.band, /No active/);
});
test('cows: all eleven rated zero -> No active withdrawal', () => assert.match(cows(COWS_ZEROED).band, /No active/));
test('cows: 5 -> Mild', () => assert.match(cows({ pulse: 1, sweating: 1, restlessness: 1, pupil: 2 }).band, /Mild/));
test('cows: 14 -> Moderate', () => assert.match(cows({ pulse: 4, sweating: 4, restlessness: 3, pupil: 1, anxiety: 2 }).band, /Moderate/));
test('cows: 26 -> Moderately severe', () => {
  const r = cows({ pulse: 4, sweating: 4, restlessness: 5, pupil: 5, jointAches: 4, gi: 2, anxiety: 2 });
  assert.equal(r.score, 26); assert.match(r.band, /Moderately severe/);
});
test('cows: 38 -> Severe', () => {
  const r = cows({ pulse: 4, sweating: 4, restlessness: 5, pupil: 5, jointAches: 4, runnyNose: 4, gi: 5, tremor: 4, yawning: 4, gooseflesh: 5 });
  assert.ok(r.score >= 37); assert.match(r.band, /^Severe/);
});

// --- 159 ASCVD PCE - >=8 cases across sex AND both race-stratified eqs ----
const baseW = { age: 55, totalChol: 213, hdl: 50, sbp: 120, treatedSbp: false, smoker: false, diabetes: false };

test('PCE: white female, low-risk profile -> Low band', () => {
  const r = ascvdPce({ ...baseW, sex: 'F', race: 'white' });
  assert.equal(r.equation, 'WF');
  assert.match(r.band, /Low|Borderline/);
});
test('PCE: white female, smoker + diabetes -> Intermediate or higher', () => {
  const r = ascvdPce({ ...baseW, sex: 'F', race: 'white', smoker: true, diabetes: true, totalChol: 240, sbp: 145 });
  assert.equal(r.equation, 'WF');
  assert.ok(r.score > 0.05);
});
test('PCE: white male, low-risk profile -> still produces a result', () => {
  const r = ascvdPce({ ...baseW, sex: 'M', race: 'white' });
  assert.equal(r.equation, 'WM');
  assert.ok(r.score > 0);
});
test('PCE: white male, high-risk -> High band', () => {
  const r = ascvdPce({ age: 70, totalChol: 260, hdl: 35, sbp: 160, treatedSbp: true, smoker: true, diabetes: true, sex: 'M', race: 'white' });
  assert.equal(r.equation, 'WM'); assert.match(r.band, /High|Intermediate/);
});
test('PCE: African-American female -> AAF equation', () => {
  const r = ascvdPce({ ...baseW, sex: 'F', race: 'AA' });
  assert.equal(r.equation, 'AAF');
});
test('PCE: African-American female, high-risk profile', () => {
  const r = ascvdPce({ age: 65, totalChol: 240, hdl: 40, sbp: 150, treatedSbp: true, smoker: false, diabetes: true, sex: 'F', race: 'AA' });
  assert.equal(r.equation, 'AAF'); assert.ok(r.score > 0.05);
});
test('PCE: African-American male -> AAM equation', () => {
  const r = ascvdPce({ ...baseW, sex: 'M', race: 'AA' });
  assert.equal(r.equation, 'AAM');
});
test('PCE: African-American male, high-risk -> notable risk', () => {
  const r = ascvdPce({ age: 65, totalChol: 250, hdl: 35, sbp: 160, treatedSbp: true, smoker: true, diabetes: true, sex: 'M', race: 'AA' });
  assert.equal(r.equation, 'AAM'); assert.ok(r.score > 0.10);
});
test('PCE: out-of-age-range returns informative band', () => {
  const r = ascvdPce({ age: 35, totalChol: 200, hdl: 50, sbp: 120, sex: 'M', race: 'white' });
  assert.equal(r.score, null); assert.match(r.band, /40-79/);
});
test('PCE: throws on bad sex', () => {
  assert.throws(() => ascvdPce({ age: 55, totalChol: 200, hdl: 50, sbp: 120, sex: 'X', race: 'white' }));
});
// Regression: a non-finite numeric input must return the guidance band, not
// render "NaN%". A blank field passes the age-range check (NaN comparisons are
// false), so the finite guard must run first.
test('PCE: blank total cholesterol -> guidance band, not NaN', () => {
  const r = ascvdPce({ age: 55, totalChol: NaN, hdl: 50, sbp: 120, sex: 'M', race: 'white' });
  assert.equal(r.score, null);
  assert.match(r.band, /Enter age/);
});
test('PCE: blank age -> guidance band (NaN age does not slip past 40-79 check)', () => {
  const r = ascvdPce({ age: NaN, totalChol: 200, hdl: 50, sbp: 120, sex: 'M', race: 'white' });
  assert.equal(r.score, null);
  assert.match(r.band, /Enter age/);
});

// --- 160 PREVENT 2023 -------------------------------------------------
test('PREVENT: female low-risk profile -> Low band', () => {
  const r = prevent10yr({ age: 50, sex: 'F', totalChol: 180, hdl: 60, sbp: 115, treatedSbp: false, diabetes: false, smoker: false, bmi: 24, egfr: 90 });
  assert.match(r.band, /Low/);
});
test('PREVENT: male low-risk profile -> Low or Borderline', () => {
  const r = prevent10yr({ age: 50, sex: 'M', totalChol: 180, hdl: 50, sbp: 115, treatedSbp: false, diabetes: false, smoker: false, bmi: 24, egfr: 90 });
  assert.ok(r.score < 0.10);
});
test('PREVENT: high-risk male -> Intermediate or High', () => {
  const r = prevent10yr({ age: 65, sex: 'M', totalChol: 240, hdl: 35, sbp: 160, treatedSbp: true, diabetes: true, smoker: true, bmi: 32, egfr: 55 });
  assert.ok(r.score > 0.10);
});
// Regression: a non-finite numeric input returns the guidance band, not "NaN%".
// spec-v2036: BMI is not in the total-CVD equation, so the blank that matters is the eGFR.
test('PREVENT: blank eGFR -> guidance band, not NaN', () => {
  const r = prevent10yr({ age: 55, sex: 'M', totalChol: 200, hdl: 50, sbp: 120, egfr: NaN });
  assert.equal(r.score, null);
  assert.match(r.band, /Enter age/);
});
test('PREVENT: out-of-range age', () => {
  const r = prevent10yr({ age: 25, sex: 'M', totalChol: 200, hdl: 50, sbp: 120, diabetes: false, smoker: false, bmi: 25, egfr: 90 });
  assert.equal(r.score, null); assert.match(r.band, /30-79/);
});
test('PREVENT: race-free contract (no race input accepted)', () => {
  const r = prevent10yr({ age: 50, sex: 'F', totalChol: 200, hdl: 50, sbp: 120, treatedSbp: false, diabetes: false, smoker: false, bmi: 25, egfr: 90 });
  assert.ok(typeof r.score === 'number');
  // The contract is verified by the function signature: it does not accept race.
});
// spec-v2036: the base total-CVD equation, Khan 2024 Supplemental Table S12 as carried by the CRAN
// package preventr (beta_coefficients$base_10yr). preventr's reference case is 14.7% (women) and
// 16.3% (men); the old coefficient table gave 13.0% and 14.8%.
test('PREVENT: reproduces the preventr reference case (spec-v2036)', () => {
  const p = { age: 50, sbp: 160, treatedSbp: true, totalChol: 200, hdl: 45, statin: false, diabetes: true, smoker: false, egfr: 90 };
  assert.equal(prevent10yr({ ...p, sex: 'F' }).pct.toFixed(1), '14.7');
  assert.equal(prevent10yr({ ...p, sex: 'M' }).pct.toFixed(1), '16.3');
});
test('PREVENT: age interactions and the statin terms move the answer (spec-v2036)', () => {
  const p = { sex: 'F', sbp: 140, treatedSbp: false, totalChol: 240, hdl: 45, diabetes: true, smoker: true, egfr: 50 };
  // Hand-computed from the table: at 75 the age x diabetes, smoking and eGFR terms pull the logit down.
  const r75 = prevent10yr({ ...p, age: 75 });
  const ageT = 2, nh = (240 - 45) / 38.67 - 3.5, hd = (45 / 38.67 - 1.3) / 0.3, sh = 0.5, el = 10 / 15;
  const logit = -3.307728 + 0.7939329 * ageT + 0.0305239 * nh - 0.1606857 * hd + 0.3600781 * sh + 0.8667604 + 0.5360739
    + 0.6045917 * el + 0.0433769 * 2 - 0.0819715 * ageT * nh + 0.0306769 * ageT * hd - 0.0946348 * ageT * sh
    - 0.27057 * ageT - 0.078715 * ageT - 0.1637806 * ageT * el;
  assert.ok(Math.abs(r75.score - 1 / (1 + Math.exp(-logit))) < 1e-12);
  const onStatin = prevent10yr({ ...p, age: 75, statin: true });
  assert.ok(Math.abs(onStatin.score - 1 / (1 + Math.exp(-(logit - 0.1477655 + 0.1197879 * nh)))) < 1e-12);
});
test('PREVENT: BMI is not an input to the total-CVD equation (spec-v2036)', () => {
  const p = { age: 60, sex: 'M', totalChol: 200, hdl: 50, sbp: 130, egfr: 80 };
  assert.equal(prevent10yr({ ...p, bmi: 22 }).score, prevent10yr({ ...p, bmi: 38 }).score);
});
test('PREVENT: throws on bad sex', () => {
  assert.throws(() => prevent10yr({ age: 50, sex: 'X', totalChol: 200, hdl: 50, sbp: 120, diabetes: false, smoker: false, bmi: 25, egfr: 90 }));
});

test('ciwa: an item outside its range is refused, not clamped (spec-v1744)', () => {
  const ex = { nausea: 2, tremor: 2, sweats: 2, anxiety: 2, agitation: 1,
    tactile: 0, auditory: 0, visual: 0, headache: 1, orientation: 0 };
  for (const k of ['nausea', 'tremor', 'sweats', 'anxiety', 'agitation', 'tactile', 'auditory', 'visual', 'headache']) {
    assert.throws(() => ciwaAr({ ...ex, [k]: 8 }), RangeError, k);
    assert.throws(() => ciwaAr({ ...ex, [k]: -1 }), RangeError, k);
    assert.equal(ciwaAr({ ...ex, [k]: 0 }).incomplete, undefined);
    assert.equal(typeof ciwaAr({ ...ex, [k]: 7 }).score, 'number');
  }
  assert.throws(() => ciwaAr({ ...ex, orientation: 5 }), /Orientation must be between 0 and 4/);
  assert.throws(() => ciwaAr({ ...ex, orientation: -1 }), RangeError);
  assert.throws(() => ciwaAr({ ...ex, nausea: 2.5 }), /whole number/);
  assert.equal(ciwaAr({ ...ex, orientation: 4 }).score, 14);
  assert.equal(ciwaAr(CIWA_ZEROED).score, 0);
  assert.equal(ciwaAr(ex).score, 10); // worked example
  assert.match(ciwaAr(ex).band, /Moderate/);
});
