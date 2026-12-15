// spec-v186 §2.3: LV meridional wall stress (Laplace). Wall thickness h is
// guarded > 0 before the σ = P·r/(2·h) division.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lvWallStress } from '../../lib/specialtymath-v186.js';

// spec-v2021: Grossman 1975 equation 3 is σ = P·Ri / [2h(1 + h/2Ri)]; the old expectation (204) omitted the
// (1 + h/2Ri) term. 120·2.5 / (2·1·1.2) = 125 mmHg -> 1.36·125 = 170 g/cm²; 1.33322·125 = 166.7.
test('spec-v2021 tile example: Grossman equation 3, with the (1 + h/2r) term', () => {
  const r = lvWallStress({ p: 120, r: 2.5, h: 1.0 });
  assert.equal(r.valid, true);
  assert.equal(r.gcm2, 170);
  assert.equal(r.dyn, 166.7);
});

test('a thicker wall lowers wall stress', () => {
  const thin = lvWallStress({ p: 120, r: 2.5, h: 0.8 });
  const thick = lvWallStress({ p: 120, r: 2.5, h: 1.4 });
  assert.ok(thick.gcm2 < thin.gcm2);
});

test('wall stress scales with pressure and radius', () => {
  const base = lvWallStress({ p: 100, r: 2.0, h: 1.0 });
  const hi = lvWallStress({ p: 150, r: 2.0, h: 1.0 });
  assert.ok(hi.gcm2 > base.gcm2);
});

test('guards: wall thickness must be > 0; blanks fall back', () => {
  assert.equal(lvWallStress({ p: 120, r: 2.5, h: 0 }).valid, false);
  assert.equal(lvWallStress({ p: 120, r: 2.5 }).valid, false);
  assert.equal(lvWallStress({}).valid, false);
});
