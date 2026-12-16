// spec-v108 2.4: RABT (Joseph 2018). 0-4, >= 2 predicts massive transfusion.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rabtScore } from '../../lib/trauma-v108.js';

// spec-v1007: this test used to assert the defect -- "RABT score 0: below the
// massive-transfusion threshold" with no vitals and no shock index at all.
test('no inputs -> no score, and the refusal names the missing vitals', () => {
  const r = rabtScore({});
  assert.equal(r.total, null);
  assert.equal(r.mt, false);
  assert.equal(r.shockIndex, null);
  assert.match(r.band, /heart rate and systolic BP/);
});

test('shock index > 1 scores a point; <= 1 does not', () => {
  assert.equal(rabtScore({ hr: 130, sbp: 100 }).total, 1); // SI 1.3
  assert.equal(rabtScore({ hr: 90, sbp: 120 }).total, 0); // SI 0.75
});

test('band flip: total crossing 2 into the activation band', () => {
  const one = rabtScore({ hr: 130, sbp: 100 }); // SI > 1 only
  assert.equal(one.total, 1);
  assert.equal(one.mt, false);
  const two = rabtScore({ hr: 130, sbp: 100, pelvis: true });
  assert.equal(two.total, 2);
  assert.equal(two.mt, true);
  assert.equal(two.abnormal, true);
  assert.match(two.band, /massive transfusion predicted/);
});

test('all four items present clamp to 4', () => {
  const r = rabtScore({ hr: 150, sbp: 100, pelvis: true, penetrating: true, fast: true });
  assert.equal(r.total, 4);
  assert.equal(r.mt, true);
});

test('shock index reported when HR and SBP present, null otherwise', () => {
  assert.equal(rabtScore({ hr: 120, sbp: 100 }).shockIndex, 1.2);
  assert.equal(rabtScore({ pelvis: true }).shockIndex, null);
});

// spec-v1746: an entered value outside the range read as blank and was asked for again.
test('spec-v1746: a negative heart rate or SBP is told its range, a blank is still asked for', () => {
  const EX = { hr: 130, sbp: 100, pelvis: true };
  for (const k of ['hr', 'sbp']) {
    const r = rabtScore({ ...EX, [k]: -999999 });
    assert.equal(r.valid, false);
    assert.equal(r.total, null);
    assert.match(r.band, /must be greater than 0/);
  }
  assert.match(rabtScore({ pelvis: true, sbp: 100 }).band, /^Enter heart rate/);
  const ex = rabtScore(EX);
  assert.equal(ex.valid, true);
  assert.equal(ex.total, 2);
});

// spec-v2034: the shock index was rounded to 2 places before the > 1 test, so 201 / 200 (1.005) printed "1" and
// scored no point. Graded raw, printed at the digits that keep its side of 1.
test('a shock index just above 1 scores its point and does not print as 1', () => {
  const r = rabtScore({ hr: 201, sbp: 200 });
  assert.equal(r.total, 1);
  assert.ok(r.shockIndex > 1);
});
