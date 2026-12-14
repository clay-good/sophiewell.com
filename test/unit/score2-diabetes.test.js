// spec-v1988: SCORE2-Diabetes (Eur Heart J 2023;44:2544-2556, PMC10361012).
// Pinned three ways: the authors' calculator spreadsheet (supplementary appendix 2), to 1e-12;
// the paper's own worked examples (men and women A and B, moderate-risk region); and the refusals.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { score2Diabetes } from '../../lib/cvrisk-v103.js';

const SHEET = { region: 'moderate', age: 53, ageAtDiagnosis: 30, smoker: true, sbp: 110, totalChol: 4.5, hdl: 1.4, hba1c: 55, egfr: 95 };

test('reproduces the authors\' spreadsheet to twelve places', () => {
  assert.ok(Math.abs(score2Diabetes({ ...SHEET, male: '1' }).fraction * 100 - 13.116444885691047) < 1e-12);
  assert.ok(Math.abs(score2Diabetes({ ...SHEET, male: '0' }).fraction * 100 - 10.302441868725165) < 1e-12);
});

test('reproduces the paper\'s worked examples', () => {
  const base = { region: 'moderate', age: 60, smoker: false, sbp: 140, totalChol: 5.5, hdl: 1.3 };
  const A = { hba1c: 50, egfr: 90, ageAtDiagnosis: 60 };
  const B = { hba1c: 70, egfr: 60, ageAtDiagnosis: 50 };
  assert.equal(score2Diabetes({ ...base, ...A, male: '1' }).risk, 11);
  const manB = score2Diabetes({ ...base, ...B, male: '1' });
  assert.equal(manB.risk, 17.2);
  assert.equal(manB.band, 'SCORE2-Diabetes (moderate-risk region): 10-year CVD risk 17.2%.');
  assert.equal(score2Diabetes({ ...base, ...B, male: '0' }).risk, 12.7);
});

test('refuses ages outside the 40 to 69 the model was fitted on', () => {
  const r = score2Diabetes({ ...SHEET, age: 70, male: '1' });
  assert.equal(r.valid, false);
  assert.equal(r.band, 'SCORE2-Diabetes was fitted on ages 40 to 69; 70 is outside that range, and the model is not extrapolated.');
  assert.equal(score2Diabetes({ ...SHEET, age: 40, male: '1' }).valid, true);
});

test('an HbA1c typed as a percentage is refused with the conversion', () => {
  const r = score2Diabetes({ ...SHEET, hba1c: 7.5, male: '1' });
  assert.equal(r.valid, false);
  assert.match(r.band, /^An HbA1c of 7.5 mmol\/mol is 2.8% in NGSP units/);
  assert.equal(score2Diabetes({ ...SHEET, hba1c: 20, male: '1' }).valid, true);
});

test('a diagnosis age later than the current age is refused', () => {
  const r = score2Diabetes({ ...SHEET, ageAtDiagnosis: 54, male: '1' });
  assert.equal(r.valid, false);
  assert.match(r.band, /^The age at diabetes diagnosis \(54\) is above the current age \(53\)/);
});

test('an eGFR of zero and a blank field are refused, never computed', () => {
  assert.equal(score2Diabetes({ ...SHEET, egfr: 0, male: '1' }).valid, false);
  const blank = score2Diabetes({ ...SHEET, hba1c: null, male: '1' });
  assert.equal(blank.valid, false);
  assert.match(blank.band, /HbA1c in mmol\/mol/);
  assert.equal(score2Diabetes({ ...SHEET, region: '', male: '1' }).valid, false);
});
