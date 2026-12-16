// spec-v176 §2.5: gait speed (distance / time, m/s). Guarded denominator.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gaitSpeed } from '../../lib/ltcga-v176.js';

test('Gait speed = distance / time', () => {
  const r = gaitSpeed({ distanceM: 4, timeS: 5 });
  assert.equal(r.valid, true);
  assert.equal(r.speed, 0.8);
  assert.equal(r.value, 0.8);
});

test('Gait speed 0.8 m/s boundary (limited-community-ambulation cut-point)', () => {
  // < 0.8 is limited community ambulation; 0.8 itself is above that cut.
  assert.match(gaitSpeed({ distanceM: 4, timeS: 5.4 }).band, /limited community ambulation/); // 0.74
  assert.match(gaitSpeed({ distanceM: 4, timeS: 5 }).band, /reduced/); // 0.80
});

test('Gait speed < 0.6 high risk; >= 1.0 healthy', () => {
  assert.match(gaitSpeed({ distanceM: 4, timeS: 8 }).band, /high risk/); // 0.5
  assert.match(gaitSpeed({ distanceM: 4, timeS: 4 }).band, /healthy/); // 1.0
});

test('Gait speed guards the time denominator (zero/blank/negative -> valid:false, never Infinity)', () => {
  const zero = gaitSpeed({ distanceM: 4, timeS: 0 });
  assert.equal(zero.valid, false);
  assert.equal(gaitSpeed({ distanceM: 4, timeS: '' }).valid, false);
  assert.equal(gaitSpeed({ distanceM: 4, timeS: -2 }).valid, false);
  assert.equal(gaitSpeed({ distanceM: 0, timeS: 5 }).valid, false);
  assert.equal(gaitSpeed({}).valid, false);
});

// spec-v1746: an entered value outside the range read as blank and was asked for again.
test('spec-v1746 a distance of -999999 m is told its range; a blank is still asked for', () => {
  const bad = gaitSpeed({ distanceM: -999999, timeS: 5 });
  assert.equal(bad.valid, false);
  assert.match(bad.message, /distance in m must be greater than 0/);
  assert.equal(gaitSpeed({ distanceM: '', timeS: 5 }).message, 'Enter the walked distance (m) and the time taken (s).');
  assert.equal(gaitSpeed({ distanceM: 4, timeS: 5 }).valid, true);
});

// spec-v2038: the bands read the rounded speed and the tandem print rounded across its 10 s cut.
test('v2038: 0.796 m/s grades as limited ambulation and prints below 0.8', async () => {
  const { gaitSpeed, fourStageBalance } = await import('../../lib/ltcga-v176.js');
  const g = gaitSpeed({ distanceM: 3.98, timeS: 5 });
  assert.ok(g.speed < 0.8, `printed ${g.speed}`);
  assert.match(g.band, /limited community ambulation/);
  const b = fourStageBalance({ tandemSeconds: 9.996 });
  assert.equal(b.held, false);
  assert.ok(b.tandemSeconds < 10, `printed ${b.tandemSeconds}`);
});

// spec-v2040: the bands read the speed after rounding to two decimals; 4 m in 6.69 s (0.598 m/s) read 0.6.
test('gait speed grades the 0.6 m/s band on the unrounded speed', () => {
  const r = gaitSpeed({ distanceM: 4, timeS: 6.69 });
  assert.match(r.band, /high risk of adverse outcomes/);
  assert.ok(r.speed < 0.6);
});
