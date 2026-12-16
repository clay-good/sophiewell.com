// spec-v249: worked examples for the renal & respiratory bedside formulas.
// Formulas spec-v97 verified (renal failure index; FEUA; ATS/ERS 2022; Nemer 2009).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renalFailureIndex, feua, bronchodilatorResponse, integrativeWeaningIndex } from '../../lib/renalpulm-v249.js';

test('renal-failure-index: < 1 prerenal', () => {
  const r = renalFailureIndex({ urineNa: 10, plasmaCr: 4, urineCr: 60 });
  assert.equal(r.score, 0.67);
  assert.equal(r.abnormal, false);
});
test('renal-failure-index: > 1 ATN', () => {
  const r = renalFailureIndex({ urineNa: 40, plasmaCr: 4, urineCr: 20 });
  assert.equal(r.score, 8);
  assert.equal(r.abnormal, true);
});

test('feua: normal 4-11%', () => {
  const r = feua({ urineUA: 30, serumCr: 1, serumUA: 6, urineCr: 60 });
  assert.equal(r.score, 8.3);
  assert.equal(r.abnormal, false);
});
test('feua: underexcretion flagged', () => {
  const r = feua({ urineUA: 10, serumCr: 1, serumUA: 6, urineCr: 60 });
  assert.ok(r.score < 4);
  assert.equal(r.abnormal, true);
});

test('bronchodilator-response: > 10% significant', () => {
  const r = bronchodilatorResponse({ pre: 2.0, post: 2.4, predicted: 3.0 });
  assert.equal(r.score, 13.3);
  assert.equal(r.abnormal, true);
});

test('integrative-weaning-index: >= 25 success', () => {
  const r = integrativeWeaningIndex({ compliance: 55, sao2: 97, rsbi: 55 });
  assert.equal(r.score, 97);
  assert.equal(r.abnormal, false);
});
test('integrative-weaning-index: < 25 below threshold', () => {
  const r = integrativeWeaningIndex({ compliance: 30, sao2: 90, rsbi: 120 });
  assert.ok(r.score < 25);
  assert.equal(r.abnormal, true);
});

// spec-v1648: exactly 1 printed "favors prerenal azotemia (< 1)".
test('renalFailureIndex: exactly 1 reads indeterminate, not "< 1"', () => {
  const r = renalFailureIndex({ urineNa: 10, plasmaCr: 6, urineCr: 60 });
  assert.equal(r.score, 1);
  assert.match(r.band, /at the cutoff \(indeterminate\)/);
  assert.doesNotMatch(r.band, /< 1\)/);
});

// spec-v2028: graded on the unrounded change (ATS/ERS 2022: more than 10% of predicted).
test('bronchodilator response of 10.04% of predicted is significant, and says 10.04', () => {
  const r = bronchodilatorResponse({ pre: 2, post: 2.2008, predicted: 2 });
  assert.equal(r.abnormal, true);
  assert.equal(r.score, 10.04);
  assert.equal(bronchodilatorResponse({ pre: 2, post: 2.2, predicted: 2 }).abnormal, false);
});

// spec-v2037: both indexes were graded on the rounded value, so a value just past a cut-off read as the other side.
test('spec-v2037: renal failure index 1.004 favors ATN, 0.996 favors prerenal, neither prints 1', () => {
  const hi = renalFailureIndex({ urineNa: 10.04, plasmaCr: 1, urineCr: 10 });
  assert.equal(hi.abnormal, true);
  assert.match(hi.band, /acute tubular necrosis/);
  assert.equal(hi.score, 1.004);
  const lo = renalFailureIndex({ urineNa: 9.96, plasmaCr: 1, urineCr: 10 });
  assert.match(lo.band, /prerenal/);
  assert.equal(lo.score, 0.996);
  assert.match(renalFailureIndex({ urineNa: 3, plasmaCr: 1, urineCr: 3 }).band, /at the cutoff/);
});
test('spec-v2037: FEUA 3.98% is underexcretion and 11.04% overexcretion', () => {
  const lo = feua({ urineUA: 3.98, serumCr: 1, serumUA: 1, urineCr: 100 });
  assert.equal(lo.abnormal, true);
  assert.match(lo.band, /underexcretion/);
  assert.equal(lo.score, 3.98);
  const hi = feua({ urineUA: 11.04, serumCr: 1, serumUA: 1, urineCr: 100 });
  assert.match(hi.band, /overexcretion/);
});
