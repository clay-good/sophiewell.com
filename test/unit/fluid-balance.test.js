// spec-v61 §3.11: shift net fluid balance (I&O).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fluidBalance } from '../../lib/clinical-v7.js';

test('example: in 3000, out 2200, 80 kg -> +800 mL, 1.0%', () => {
  const r = fluidBalance({ intakeMl: 3000, outputMl: 2200, weightKg: 80 });
  assert.equal(r.netMl, 800);
  assert.equal(r.pctBodyWeight, 1.0);
});
test('net negative when output exceeds intake', () => {
  assert.equal(fluidBalance({ intakeMl: 2000, outputMl: 2500, weightKg: 80 }).netMl, -500);
});
test('weight 0 -> percent omitted (null)', () => {
  assert.equal(fluidBalance({ intakeMl: 3000, outputMl: 2200, weightKg: 0 }).pctBodyWeight, null);
});
test('impossible (negative intake) throws RangeError', () => {
  assert.throws(() => fluidBalance({ intakeMl: -1, outputMl: 0, weightKg: 80 }), RangeError);
});

// spec-v2040: the 10% flag read the percentage after rounding to one decimal, so 9.96% flagged as 10%.
test('fluid balance grades the 10% flag on the unrounded percentage', () => {
  const under = fluidBalance({ intakeMl: 7970, outputMl: 0, weightKg: 80 });
  assert.doesNotMatch(under.band, /fluid-overload/);
  assert.match(under.band, /\+9\.96% of body weight/);
  assert.match(fluidBalance({ intakeMl: 8000, outputMl: 0, weightKg: 80 }).band, /fluid-overload/);
});
