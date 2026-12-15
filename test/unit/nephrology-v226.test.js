// spec-v226: worked examples for the nephrology / fluid formulas. Formulas
// spec-v97 cross-verified (see module header for source pairs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  watsonTbw, salazarCorcoran, epvs, furosemideStressTest, feBicarbonate, correctedPotassiumPh,
} from '../../lib/nephrology-v226.js';

test('watson: male equation', () => {
  const r = watsonTbw({ age: 40, height: 175, weight: 80 });
  assert.equal(r.value, 44.5);
});
test('watson: female equation differs', () => {
  const r = watsonTbw({ age: 40, height: 175, weight: 80, female: true });
  assert.ok(r.value < 44.5);
});
test('watson: invalid without inputs', () => { assert.equal(watsonTbw({}).valid, false); });

test('salazar: obese CrCl', () => {
  const r = salazarCorcoran({ age: 50, weight: 120, height: 170, creatinine: 1.2 });
  assert.equal(r.value, 98.3);
});
test('salazar: invalid on zero creatinine', () => { assert.equal(salazarCorcoran({ age: 50, weight: 120, height: 170, creatinine: 0 }).valid, false); });

test('epvs: Duarte formula', () => {
  const r = epvs({ hematocrit: 40, hemoglobin: 13 });
  assert.equal(r.value, 4.62);
});

test('fst: progression below 200', () => {
  const r = furosemideStressTest({ weight: 70, urineOutput2h: 150 });
  assert.equal(r.dose, 70);
  assert.equal(r.progression, true);
});
// spec-v2029: Chawla 2013 (Crit Care 17:R207, abstract): "a urine volume of less than 200mls".
test('fst: exactly 200 mL is not below 200, so it does not predict progression', () => {
  const r = furosemideStressTest({ weight: 70, urineOutput2h: 200 });
  assert.equal(r.progression, false);
  assert.match(r.band, /200 mL is 200 or more/);
  assert.equal(furosemideStressTest({ weight: 70, urineOutput2h: 199.9 }).progression, true);
  assert.match(furosemideStressTest({ weight: 70, urineOutput2h: 150 }).band, /AKIN stage 3/);
});
test('fst: prior exposure uses 1.5 mg/kg', () => {
  const r = furosemideStressTest({ weight: 70, urineOutput2h: 300, priorExposure: true });
  assert.equal(r.dose, 105);
  assert.equal(r.progression, false);
});

test('fe-bicarbonate: distal band', () => {
  const r = feBicarbonate({ urineHco3: 20, plasmaHco3: 24, plasmaCr: 1.0, urineCr: 50 });
  assert.equal(r.value, 1.67);
  assert.match(r.band, /distal/);
});
test('fe-bicarbonate: proximal band', () => {
  const r = feBicarbonate({ urineHco3: 40, plasmaHco3: 24, plasmaCr: 2.0, urineCr: 20 });
  assert.ok(r.value > 15);
  assert.match(r.band, /proximal/);
});

test('corrected-k: rule of thumb', () => {
  const r = correctedPotassiumPh({ potassium: 5.4, ph: 7.2 });
  assert.equal(r.corrected, 4.2);
});
test('corrected-k: invalid pH out of range', () => { assert.equal(correctedPotassiumPh({ potassium: 4, ph: 5 }).valid, false); });

// spec-v1753: an envelope lib/bounds.js already declares; each tool refused ten times the ceiling but answered just past it.
test('spec-v1753: salazarCorcoran refuses a creatinine past the 75 mg/dL envelope', () => {
  // spec-v1763: bound widened (source in lib/bounds.js)
  const base = { age: 50, weight: 120, height: 170, female: false };
  assert.equal(salazarCorcoran({ ...base, creatinine: 75.1 }).valid, false);
  assert.match(salazarCorcoran({ ...base, creatinine: 75.1 }).message, /creatinine/i);
  // spec-v1764: the creatinine cap is the envelope (75 mg/dL), not the lib's own 50.
  assert.equal(salazarCorcoran({ ...base, creatinine: 75 }).valid, true);
  assert.equal(salazarCorcoran({ ...base, creatinine: 1.2 }).valid, true);
});
test('spec-v1753: feBicarbonate refuses a plasma bicarbonate past 75 or a plasma creatinine past 75', () => {
  // spec-v1763: bound widened (source in lib/bounds.js)
  const base = { urineHco3: 20, plasmaHco3: 24, plasmaCr: 1.0, urineCr: 50 };
  assert.equal(feBicarbonate({ ...base, plasmaHco3: 90 }).valid, false);
  assert.match(feBicarbonate({ ...base, plasmaHco3: 90 }).message, /bicarbonate/i);
  assert.equal(feBicarbonate({ ...base, plasmaCr: 75.1 }).valid, false);
  assert.match(feBicarbonate({ ...base, plasmaCr: 75.1 }).message, /creatinine/i);
  // spec-v1764: the plasma creatinine cap is the envelope (75 mg/dL), not the lib's own 50.
  assert.equal(feBicarbonate({ ...base, plasmaHco3: 75, plasmaCr: 75 }).valid, true);
  assert.equal(feBicarbonate(base).valid, true);
});
// spec-v1762: the envelope ceiling rose from 10 to 15 mmol/L (survival from 14.0 is reported).
test('spec-v1753: correctedPotassiumPh refuses a potassium past the 15 mmol/L envelope', () => {
  assert.equal(correctedPotassiumPh({ potassium: 20, ph: 7.2 }).valid, false);
  assert.match(correctedPotassiumPh({ potassium: 20, ph: 7.2 }).message, /potassium/i);
  assert.equal(correctedPotassiumPh({ potassium: 10, ph: 7.4 }).valid, true);
  assert.equal(correctedPotassiumPh({ potassium: 5.4, ph: 7.2 }).valid, true);
});
