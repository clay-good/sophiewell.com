import { test } from 'node:test';
import assert from 'node:assert/strict';
import { berlinArds } from '../../lib/scoring-v4.js';

const allFour = {
  timingLe1wk: true, bilateralOpacities: true,
  notExplainedByCardiacOrOverload: true, peepGe5cmH2O: true,
};

test('berlin-ards not met: no criteria checked', () => {
  const r = berlinArds({ ...allFour, timingLe1wk: false, pao2: 100, fio2: 0.5 });
  assert.equal(r.ards, false);
});

test('berlin-ards mild: all four + P/F 250', () => {
  const r = berlinArds({ ...allFour, pao2: 125, fio2: 0.5 });
  assert.equal(r.ards, true);
  assert.equal(r.severity, 'mild');
});

test('berlin-ards moderate: all four + P/F 150', () => {
  const r = berlinArds({ ...allFour, pao2: 75, fio2: 0.5 });
  assert.equal(r.severity, 'moderate');
});

test('berlin-ards severe: all four + P/F <= 100', () => {
  const r = berlinArds({ ...allFour, pao2: 50, fio2: 0.5 });
  assert.equal(r.severity, 'severe');
});

test('berlin-ards P/F > 300 fails severity criterion', () => {
  const r = berlinArds({ ...allFour, pao2: 200, fio2: 0.5 });
  assert.equal(r.ards, false);
  assert.match(r.band, /not met/);
});

test('berlin-ards: an FiO2 outside 0-1 (a percent, or a negative) is refused (spec-v1744)', () => {
  assert.throws(() => berlinArds({ ...allFour, pao2: 120, fio2: 50 }), /FiO2 \(decimal\) must be between 0 and 1/);
  assert.throws(() => berlinArds({ ...allFour, pao2: 120, fio2: 1.01 }), RangeError);
  assert.throws(() => berlinArds({ ...allFour, pao2: 120, fio2: -0.5 }), RangeError);
  assert.equal(berlinArds({ ...allFour, pao2: 120, fio2: 0 }).pfRatio, null);
  assert.equal(berlinArds({ ...allFour, pao2: 120, fio2: 1 }).severity, 'moderate');
  assert.equal(berlinArds({ ...allFour, pao2: 120, fio2: 0.5 }).severity, 'mild');
  // worked example: nothing checked, gases blank
  assert.equal(berlinArds({ pao2: '', fio2: '' }).ards, false);
});

// spec-v2034: 57 / 0.57 is exactly 100, but in floating point it is 100.00000000000001 and was graded moderate.
// Berlin 2012 (Ranieri, JAMA 2012;307:2526) grades a P/F of 100 or less as severe.
test('berlin-ards: a P/F of exactly 100 by arithmetic grades severe (57 / 0.57)', () => {
  const r = berlinArds({ ...allFour, pao2: 57, fio2: 0.57 });
  assert.equal(r.severity, 'severe');
});

// spec-v2034: a P/F of 300.4 was printed "300" beside "> 300: criteria not met".
test('berlin-ards: the printed P/F stays on the side of 300 it was graded', () => {
  const r = berlinArds({ ...allFour, pao2: 150.2, fio2: 0.5 });
  assert.equal(r.ards, false);
  assert.match(r.band, /PaO2\/FiO2 300\.4 > 300/);
});
