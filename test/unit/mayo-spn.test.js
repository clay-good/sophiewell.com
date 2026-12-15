// spec-v115 2.1: Mayo Clinic SPN malignancy model (Swensen 1997). Logistic,
// x = -6.8272 + 0.0391*age + 0.7917*smoke + 1.3388*cancer + 0.1274*diameter
//   + 1.0407*spiculation + 0.7838*upperlobe; prob = e^x/(1+e^x). Pretest bands
// low < 5%, intermediate 5-65%, high > 65%.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mayoSpn } from '../../lib/pulmnod-v115.js';

test('worked example: age 51, smoker, 12 mm, spiculated, upper lobe -> 33.4% intermediate', () => {
  const r = mayoSpn({ age: 51, diameter: 12, smoking: true, spiculation: true, upperlobe: true });
  assert.equal(r.valid, true);
  assert.equal(r.pct, 33.4);
  assert.equal(r.tier, 'intermediate');
});

test('low anchor: age 45, no risk factors, 6 mm smooth -> 1.3% low', () => {
  const r = mayoSpn({ age: 45, diameter: 6 });
  assert.equal(r.pct, 1.3);
  assert.equal(r.tier, 'low');
});

test('high anchor: age 70, smoker, prior cancer, 30 mm, spiculated, upper -> > 65% high', () => {
  const r = mayoSpn({ age: 70, diameter: 30, smoking: true, cancer: true, spiculation: true, upperlobe: true });
  assert.equal(r.tier, 'high');
  assert.ok(r.pct > 65);
});

test('partial inputs render a complete-the-fields fallback', () => {
  const r = mayoSpn({ age: 60 });
  assert.equal(r.valid, false);
  assert.match(r.band, /Enter the patient age and the nodule diameter/);
});

test('extreme diameter does not overflow to NaN/Infinity', () => {
  // spec-v1741: an age of 1e9 is past the human envelope and refused now; the
  // overflow probe keeps the extreme diameter with the oldest age the envelope allows.
  assert.equal(mayoSpn({ age: 1e9, diameter: 1e9 }).valid, false);
  const r = mayoSpn({ age: 130, diameter: 1e9 });
  assert.equal(r.valid, true);
  assert.ok(Number.isFinite(r.pct));
  assert.ok(r.pct <= 100);
});

test('spec-v1741: a value ten times past its envelope is refused, not scored', () => {
  const ex = { age: 51, diameter: 12, smoking: true, spiculation: true, upperlobe: true };
  assert.equal(mayoSpn(ex).valid, true);
  const badAge = mayoSpn({ ...ex, age: 1300 });
  assert.equal(badAge.valid, false);
  assert.match(badAge.band, /age/);
  assert.equal(mayoSpn({ ...ex, age: 110 }).valid, true);
});

// spec-v1985: past 30 mm the lesion is a mass, and the answer says the model was not built for it.
test('mayo-spn names a lesion over 30 mm as a mass outside the model', () => {
  const big = mayoSpn({ age: 60, diameter: 100 });
  assert.equal(big.outsidePopulation, true);
  assert.ok(big.band.endsWith(' At 100 mm this lesion is a mass, not a nodule (over 30 mm in the Fleischner Society glossary), so it is outside what this model was built for and the figure extrapolates beyond it.'));
  const nodule = mayoSpn({ age: 60, diameter: 30 });
  assert.equal(nodule.outsidePopulation, false);
  assert.doesNotMatch(nodule.band, /mass/);
});

// spec-v2028: the pretest tier is read from the unrounded probability.
test('4.95% is low (printed 4.95), and 65.006% is high', () => {
  const lo = mayoSpn({ age: 82.75, diameter: 5 });
  assert.equal(lo.tier, 'low');
  assert.equal(lo.pct, 4.95);
  assert.equal(lo.abnormal, false);
  const hi = mayoSpn({ age: 60, diameter: 19.5, smoking: true, spiculation: true, upperlobe: true });
  assert.equal(hi.tier, 'high');
  assert.equal(hi.pct, 65.01);
});
