// spec-v127 2.3: AKIN (Mehta 2007). Stage 1-3; RRT forces 3; worst of Cr and UO.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { akinAki } from '../../lib/nephro-v127.js';

test('creatinine x3.5 -> stage 3', () => {
  const r = akinAki({ baselineCr: 1.0, currentCr: 3.5 });
  assert.equal(r.valid, true);
  assert.equal(r.stage, 3);
});

test('RRT initiation forces stage 3', () => {
  const r = akinAki({ rrt: true });
  assert.equal(r.stage, 3);
  assert.match(r.band, /renal replacement therapy/);
});

test('absolute rise >= 0.3 mg/dL -> stage 1', () => {
  const r = akinAki({ baselineCr: 1.0, currentCr: 1.4 });
  assert.equal(r.stage, 1);
});

// spec-v2037: Mehta 2007 Table 2 puts "150% to 200% (1.5- to 2-fold)" in stage 1 and makes stage 2 "more than
// 200% to 300% (> 2- to 3-fold)" and stage 3 "more than 300% (> 3-fold)". This test had read exactly x2 as stage 2.
test('more than x2 -> stage 2; exactly x2 stays stage 1', () => {
  assert.equal(akinAki({ baselineCr: 1.0, currentCr: 2.1 }).stage, 2);
  assert.equal(akinAki({ baselineCr: 1.0, currentCr: 2.0 }).stage, 1);
});

test('spec-v2037: exactly x3 is stage 2, more than x3 is stage 3', () => {
  assert.equal(akinAki({ baselineCr: 1.0, currentCr: 3.0 }).stage, 2);
  assert.equal(akinAki({ baselineCr: 1.0, currentCr: 3.1 }).stage, 3);
});

test('spec-v2037: an exact x1.5 is not lost to floating point (0.6 / 0.4)', () => {
  // 0.6 / 0.4 is 1.4999999999999998 and the rise is under 0.3, so only the ratio can stage it.
  assert.equal(akinAki({ baselineCr: 0.4, currentCr: 0.6 }).stage, 1);
});

test('nothing entered / scalar -> valid:false', () => {
  assert.equal(akinAki({}).valid, false);
  assert.equal(akinAki(9).valid, false);
});

test('one creatinine on its own cannot rule AKI out (spec-v1063)', () => {
  // The stage is the worse of two arms, and the creatinine arm needs BOTH a
  // baseline and a current value. Scoring an unassessed arm as a normal one made
  // this answer "AKIN: no AKI criteria met" for a patient whose current
  // creatinine nobody had entered -- on a form that otherwise looked complete.
  const half = akinAki({ baselineCr: 1.0, currentCr: null, rrt: false, uoClass: '0' });
  assert.equal(half.valid, false);
  assert.match(half.message, /cannot rule acute kidney injury in or out/);

  // The other arm may still rule IN, and says what it was scored from.
  const uoOnly = akinAki({ baselineCr: 1.0, currentCr: null, rrt: false, uoClass: '2' });
  assert.equal(uoOnly.valid, true);
  assert.equal(uoOnly.stage, 2);
  assert.equal(uoOnly.crAssessed, false);
  assert.match(uoOnly.band, /urine-output criterion alone/);

  // A complete pair is untouched.
  const both = akinAki({ baselineCr: 1.0, currentCr: 3.5, rrt: false, uoClass: '0' });
  assert.equal(both.crAssessed, true);
  assert.equal(both.stage, 3);
  assert.doesNotMatch(both.band, /alone/);
});

// spec-v1209: the same 0-3 urine-output selection as rifle-aki, in the sibling.
test('a urine-output category off the scale is refused', () => {
  const r = akinAki({ uoClass: 9999 });
  assert.equal(r.valid, false);
  assert.match(r.message, /urine-output category must be between 0 and 3/);
});

// spec-v1211: the same baseline-creatinine defect as rifle-aki, in the sibling.
test('an impossible baseline creatinine used to erase the whole staging', () => {
  // spec-v2037: 3.5, not 3.0 -- Mehta 2007 Table 2 needs more than x3 for stage 3.
  const real = akinAki({ baselineCr: 1.0, currentCr: 3.5 });
  assert.match(real.band, /AKIN stage 3/);
  const bad = akinAki({ baselineCr: 250, currentCr: 3.0 });
  assert.equal(bad.valid, false);
  // spec-v1763: bound widened (source in lib/bounds.js)
  assert.match(bad.message, /baseline creatinine in mg\/dL must be between 0.1 and 75/);
  assert.ok(!/no AKI criteria met/.test(bad.message));
});

test('the creatinine arm stays optional: urine output alone still stages', () => {
  assert.match(akinAki({ uoClass: 2 }).band, /AKIN stage 2/);
});

// spec-v1746: an entered value outside the range read as blank and was asked for again.
test('spec-v1746: an impossible creatinine is told its range, a blank is still asked for', () => {
  for (const k of ['baselineCr', 'currentCr']) {
    const r = akinAki({ baselineCr: '1.0', currentCr: '3.5', [k]: '-999999' });
    assert.equal(r.valid, false);
    assert.match(r.message, /must be between/);
  }
  assert.match(akinAki({ baselineCr: '1.0', currentCr: '' }).message, /^Enter both a baseline and a current creatinine/);
  const ex = akinAki({ baselineCr: '1.0', currentCr: '3.5' });
  assert.equal(ex.valid, true);
  assert.equal(ex.stage, 3);
});
