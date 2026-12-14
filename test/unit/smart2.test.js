// spec-v2004: SMART2 (Hageman 2022, Eur Heart J; PMC9312860). Three independent checks:
// the authors' worked patient, the paper's Table 2 hazard ratios, and the SBP coefficient's scale.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { smart2Risk } from '../../lib/cvrisk-v103.js';

// The worked patient in the authors' repository (github.com/JorisHolt/extended_SMART2): male 65, SBP 140,
// diabetes, CAD only, 5 years since diagnosis, non-HDL 4.0 mmol/L, eGFR 70, CRP 3.0 mg/L, on an
// antithrombotic, non-smoker. Rendered there, before any regional recalibration, as 25%.
const EX = { age: 65, male: '1', smoker: 'no', diabetes: 'yes', sbp: 140, nonHdl: 4, egfr: 70, crp: 3, years: 5, cad: 'yes', cevd: 'no', pad: 'no', aaa: 'no', antithrombotic: 'yes' };

test('the authors\' worked patient: 25% where the region ratio is ~1 (Australia, E/O 1.004)', () => {
  assert.equal(smart2Risk({ ...EX, region: 'australia' }).risk, 25);
});

test('regional recalibration divides out the expected/observed ratio', () => {
  const r = (region) => smart2Risk({ ...EX, region }).risk;
  assert.equal(r('europe_low'), 29.8);
  assert.ok(r('europe_very_high') > r('europe_high') && r('europe_high') > r('europe_moderate') && r('europe_moderate') > r('europe_low'));
});

test('per-mmHg SBP: 10 mmHg moves the risk by the paper\'s HR of about 1.02, not 1.21', () => {
  const lo = smart2Risk({ ...EX, region: 'australia', sbp: 130 }).risk, hi = smart2Risk({ ...EX, region: 'australia', sbp: 140 }).risk;
  assert.ok(hi - lo > 0 && hi - lo < 1, `${lo} -> ${hi}`);
});

test('requires established ASCVD and every answer; refuses impossible values', () => {
  const base = { ...EX, region: 'japan' };
  assert.equal(smart2Risk(base).valid, true);
  assert.match(smart2Risk({ ...base, cad: 'no' }).band, /^SMART2 is for people with established/);
  assert.match(smart2Risk({ ...base, age: 39 }).band, /fitted on ages 40 to 80/);
  assert.match(smart2Risk({ ...base, age: 81 }).band, /fitted on ages 40 to 80/);
  assert.match(smart2Risk({ ...base, egfr: 0 }).band, /greater than 0 and at most 200/);
  assert.match(smart2Risk({ ...base, crp: 0 }).band, /hsCRP must be greater than 0/);
  assert.match(smart2Risk({ ...base, nonHdl: 0 }).band, /Non-HDL cholesterol must be greater than 0/);
  assert.match(smart2Risk({ ...base, years: -1 }).band, /cannot be negative/);
  assert.match(smart2Risk({ ...base, years: 70 }).band, /above the age/);
  for (const k of Object.keys(base)) assert.equal(smart2Risk({ ...base, [k]: '' }).valid, false, k);
});
