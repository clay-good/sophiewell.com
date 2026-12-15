// spec-v238: worked examples for the anthropometric / metabolic estimators.
// Formulas spec-v97 verified (Woolcott 2018; Thomas 2013; Hodgdon-Beckett 1984;
// Williams 2000).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { relativeFatMass, bodyRoundnessIndex, navyBodyFat, egdr } from '../../lib/anthro-v238.js';

test('relative-fat-mass: female adds 12', () => {
  assert.equal(relativeFatMass({ height: 170, waist: 90, sex: 'female' }).score, 38.2);
  assert.equal(relativeFatMass({ height: 170, waist: 90, sex: 'male' }).score, 26.2);
});
test('relative-fat-mass: needs a valid sex', () => {
  assert.equal(relativeFatMass({ height: 170, waist: 90, sex: '' }).valid, false);
});

test('body-roundness-index: computed', () => {
  assert.equal(bodyRoundnessIndex({ waist: 90, height: 170 }).score, 3.93);
});
test('body-roundness-index: guards impossible geometry', () => {
  assert.equal(bodyRoundnessIndex({ waist: 250, height: 60 }).valid, false);
});

// spec-v2032: 11.1 was the CENTIMETER density form run on inches. The DoD inch equation
// (86.010 x log10(abdomen - neck) - 70.041 x log10(height) + 36.76; PMC10282178, Methods) gives 17.5.
test('navy-body-fat: male estimate', () => {
  assert.equal(navyBodyFat({ sex: 'male', height: 70, neck: 15, waist: 34 }).score, 17.5);
});
test('navy-body-fat: waist must exceed neck', () => {
  assert.equal(navyBodyFat({ sex: 'male', height: 70, neck: 40, waist: 34 }).valid, false);
});

test('egdr: lower with more risk factors', () => {
  assert.equal(egdr({ waist: 100, hypertension: true, a1c: 8 }).score, 4.34);
  const sensitive = egdr({ waist: 80, hypertension: false, a1c: 5 });
  assert.ok(sensitive.score > 4.34);
});

// spec-v2032: the women's inch equation (163.205 x log10(waist + hip - neck) - 97.684 x log10(height) - 78.387).
// The cm density form on inches read 5.9% for this woman.
test('spec-v2032: navy-body-fat female uses the inch equation', () => {
  assert.equal(navyBodyFat({ sex: 'female', height: 64, neck: 13, waist: 30, hip: 38 }).score, 29.2);
});
test('spec-v2032: navy-body-fat agrees with the cm density form on the same body in cm', () => {
  const cm = (x) => x * 2.54;
  const density = 1.0324 - 0.19077 * Math.log10(cm(34) - cm(15)) + 0.15456 * Math.log10(cm(70));
  const viaCm = 495 / density - 450;
  assert.ok(Math.abs(navyBodyFat({ sex: 'male', height: 70, neck: 15, waist: 34 }).score - viaCm) < 0.5);
});
