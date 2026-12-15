// spec-v683: Effective serum osmolality (tonicity).
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { effectiveOsmolality } from '../../lib/effective-osmolality-v683.js';

test('normal case: Na 140, glucose 90 -> 285 mOsm/kg (normal)', () => {
  const r = effectiveOsmolality({ sodium: '140', glucose: '90' });
  assert.equal(r.valid, true);
  assert.equal(r.osmolality, 285);
  assert.equal(r.tier, 'normal');
  assert.equal(r.abnormal, false);
});

test('HHS case: Na 140, glucose 900 -> 330 mOsm/kg (above the 300 HHS criterion)', () => {
  const r = effectiveOsmolality({ sodium: '140', glucose: '900' });
  assert.equal(r.osmolality, 330);
  assert.equal(r.tier, 'markedly-elevated');
  assert.equal(r.abnormal, true);
  assert.match(r.band, /330 mOsm\/kg/);
});

test('urea is excluded (formula is 2*Na + glucose/18 only)', () => {
  // Two calls with identical Na/glucose must match regardless of any urea input.
  const a = effectiveOsmolality({ sodium: '138', glucose: '180' });
  const b = effectiveOsmolality({ sodium: '138', glucose: '180', bun: '80' });
  assert.equal(a.osmolality, b.osmolality);
  assert.equal(a.osmolality, 2 * 138 + 180 / 18); // 286
});

// spec-v2029: the 2024 ADA/EASD/JBDS consensus (Diabetes Care 2024;47(8):1257-1275, Figure 2B) sets
// the HHS criterion at an effective osmolality > 300 mOsm/kg; the 2009 figure was 320. A 310 read
// "elevated" with no mention of HHS before.
test('band edges: <275 low, 275-295 normal, 295-300 elevated, >300 the HHS criterion', () => {
  // spec-v1234: this used a glucose of 0 to reach the low band cleanly. A serum
  // glucose of 0 is outside BOUNDS.glucose (5-2000, "beyond recorded survivable
  // extremes") and is now refused, so the band is reached with a hypoglycaemic
  // but survivable 36 mg/dL.
  assert.equal(effectiveOsmolality({ sodium: '135', glucose: '36' }).tier, 'low');       // 272
  assert.equal(effectiveOsmolality({ sodium: '140', glucose: '90' }).tier, 'normal');    // 285
  assert.equal(effectiveOsmolality({ sodium: '145', glucose: '180' }).tier, 'elevated'); // 300
  assert.equal(effectiveOsmolality({ sodium: '150', glucose: '400' }).tier, 'markedly-elevated'); // 322.2
  const r310 = effectiveOsmolality({ sodium: '145', glucose: '360' }); // 310
  assert.equal(r310.tier, 'markedly-elevated');
  assert.match(r310.band, /above 300, the HHS osmolality criterion/);
  assert.equal(effectiveOsmolality({ sodium: '145.5', glucose: '162.5' }).tier, 'markedly-elevated'); // 300.03
});

test('inputs are validated', () => {
  assert.equal(effectiveOsmolality({}).valid, false);
  assert.equal(effectiveOsmolality({}).code, 'MISSING_INPUT');
  assert.equal(effectiveOsmolality({ sodium: '140' }).field, 'glucose');
  assert.equal(effectiveOsmolality({ sodium: '0', glucose: '90' }).field, 'sodium');
});

// spec-v1746: an entered value outside the range read as blank and was asked for again; it is told its range now.
test('spec-v1746: an out-of-range entry is told its range, a blank is still asked for', () => {
  assert.equal(effectiveOsmolality({ sodium: 140, glucose: 900 }).valid, true);
  const r = effectiveOsmolality({ sodium: 140, glucose: -999999 });
  assert.equal(r.valid, false);
  assert.match(r.message, /glucose \(mg\/dL\) must be at least 0/);
  assert.equal(effectiveOsmolality({ sodium: 140, glucose: '' }).message, 'Enter serum glucose in mg/dL.');
});
