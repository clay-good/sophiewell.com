// spec-v130 2.2: PSA density (Benson 1992). PSAD = serum PSA / prostate volume;
// > 0.15 ng/mL/cc raises suspicion for clinically significant cancer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { psaDensity } from '../../lib/uro-v130.js';

test('density above 0.15 is flagged', () => {
  const r = psaDensity({ psa: 6, volume: 30 });
  assert.equal(r.valid, true);
  assert.equal(r.density, 0.2); // 6/30
  assert.equal(r.abnormal, true);
  assert.match(r.band, /raising suspicion/);
});

// spec-v2021: Bazinet 1994 (Urology 43:44, PMID 7506853), the source of the 0.15 cutoff, set biopsy at 0.15
// "below which" cancers were missed -- so exactly 0.15 is on the biopsy side. This test used to assert the
// opposite.
test('spec-v2021 a density of exactly 0.15 is flagged; just below it is not', () => {
  const r = psaDensity({ psa: 6, volume: 40 });
  assert.equal(r.density, 0.15); // 6/40 = 0.15
  assert.equal(r.abnormal, true);
  assert.match(r.band, /at or above 0\.15/);
  const below = psaDensity({ psa: 5.99, volume: 40 });
  assert.equal(below.abnormal, false);
  assert.match(below.band, /below 0\.15, the conventional lower-suspicion range/);
  // printed at the digits that keep its side: 0.14999 does not print as 0.15
  const edge = psaDensity({ psa: 4.4997, volume: 30 });
  assert.equal(edge.abnormal, false);
  assert.notEqual(edge.density, 0.15);
});

test('blank field -> valid:false; scalar -> valid:false; zero volume guarded', () => {
  assert.equal(psaDensity({ psa: 6 }).valid, false);
  assert.equal(psaDensity(7).valid, false);
  assert.equal(psaDensity({ psa: 6, volume: 0 }).valid, false);
});

// spec-v1746: an entered value outside the range read as blank and was asked for again.
test('spec-v1746 a PSA or volume of -999999 is told its range; a blank is still asked for', () => {
  assert.match(psaDensity({ psa: -999999, volume: 30 }).message, /PSA in ng\/mL must be greater than 0/);
  assert.match(psaDensity({ psa: 6, volume: -999999 }).message, /volume in cc must be greater than 0/);
  assert.equal(psaDensity({ psa: '', volume: 30 }).message, 'Enter the serum PSA (ng/mL) and the prostate volume (cc).');
  assert.equal(psaDensity({ psa: 6, volume: 30 }).valid, true);
});
