// spec-v164 2.3: ocular perfusion pressure. Mean OPP = ⅔·MAP − IOP plus the
// systolic/diastolic variants; the subtraction is guarded.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ocularPerfusionPressure } from '../../lib/ophtho-v164.js';

test('tile example: 120/80, IOP 15 → mean OPP 47.2, not low', () => {
  // MAP = 80 + (40/3) = 93.33; mean OPP = (2/3)·93.33 − 15 = 47.2
  const r = ocularPerfusionPressure({ sbp: 120, dbp: 80, iop: 15 });
  assert.equal(r.valid, true);
  assert.equal(r.meanOpp, 47.2);
  assert.equal(r.systolicOpp, 105);
  assert.equal(r.diastolicOpp, 65);
  // spec-v2020: was `true` under a 50 mmHg cut no source prints for mean OPP; the Barbados
  // Eye Studies cut is < 40 (Leske 2008), so a textbook-normal eye is not flagged.
  assert.equal(r.abnormal, false);
});

test('higher BP / lower IOP raises mean OPP above the low threshold', () => {
  const r = ocularPerfusionPressure({ sbp: 140, dbp: 90, iop: 12 });
  // MAP = 90 + 50/3 = 106.67; mean OPP = 71.1 − 12 = 59.1
  assert.ok(r.meanOpp >= 40);
  assert.equal(r.abnormal, false);
});

test('the 40 mmHg low boundary (Leske 2008) flags on its own side only', () => {
  // MAP 93.33 -> ⅔·MAP = 62.2; IOP 22.3 -> 39.9 (low), IOP 22.2 -> 40.0 (not low)
  const low = ocularPerfusionPressure({ sbp: 120, dbp: 80, iop: 22.3 });
  assert.equal(low.meanOpp, 39.9);
  assert.equal(low.abnormal, true);
  const at = ocularPerfusionPressure({ sbp: 120, dbp: 80, iop: 22.2 });
  assert.equal(at.meanOpp, 40);
  assert.equal(at.abnormal, false);
  // 47 mmHg sat under the old 50 cut and read "low".
  assert.equal(ocularPerfusionPressure({ sbp: 120, dbp: 80, iop: 16 }).abnormal, false);
});

test('guards: DBP >= SBP, blank inputs', () => {
  assert.equal(ocularPerfusionPressure({ sbp: 80, dbp: 80, iop: 15 }).valid, false);
  assert.equal(ocularPerfusionPressure({ sbp: 120, dbp: 80 }).valid, false);
  assert.equal(ocularPerfusionPressure({}).valid, false);
});
