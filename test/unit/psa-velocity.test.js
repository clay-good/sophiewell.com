// spec-v130 2.3: PSA velocity (Carter 1992). Two-point rate (later - earlier) /
// years; > 0.75 ng/mL/yr raises suspicion for cancer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { psaVelocity } from '../../lib/uro-v130.js';

test('rising velocity above 0.75 is flagged', () => {
  const r = psaVelocity({ psa1: 3, psa2: 4.5, months: 12 });
  assert.equal(r.valid, true);
  assert.equal(r.velocity, 1.5); // (4.5-3)/1yr
  assert.equal(r.abnormal, true);
  assert.match(r.band, /raising suspicion/);
});

test('slow rise below threshold is not flagged; interval scales to years', () => {
  const r = psaVelocity({ psa1: 4, psa2: 4.5, months: 24 });
  assert.equal(r.velocity, 0.25); // 0.5 over 2 years
  assert.equal(r.abnormal, false);
});

test('falling PSA reports a negative velocity', () => {
  const r = psaVelocity({ psa1: 5, psa2: 4, months: 12 });
  assert.equal(r.velocity, -1);
  assert.equal(r.abnormal, false);
  assert.match(r.band, /falling/);
});

test('blank field -> valid:false; scalar -> valid:false', () => {
  assert.equal(psaVelocity({ psa1: 3, psa2: 4.5 }).valid, false);
  assert.equal(psaVelocity(7).valid, false);
});

// spec-v2021: Carter 1992 (PMC3461837, Table 4) used "0.75 ug/L or greater per year", so 0.75 itself flags.
test('spec-v2021 a velocity of exactly 0.75 ng/mL/yr is flagged; 0.74 is not', () => {
  const at = psaVelocity({ psa1: 3, psa2: 3.75, months: 12 });
  assert.equal(at.velocity, 0.75);
  assert.equal(at.abnormal, true);
  assert.match(at.band, /at or above 0\.75/);
  const below = psaVelocity({ psa1: 3, psa2: 3.74, months: 12 });
  assert.equal(below.abnormal, false);
  assert.match(below.band, /below 0\.75/);
});
