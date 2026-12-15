// spec-v2009: acute-care audit (critical care, emergency, trauma, anesthesia, surgery).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as V5 from '../../lib/clinical-v5.js';

// Adrogue-Madias, NEJM 2000;342:1581, Table 3: change in serum Na per liter =
// (infusate Na - serum Na) / (TBW + 1). Its sign decides the direction, not a list.
test('sodiumCorrection: lactated Ringer\'s raises Na 120 and is not called a mismatch', () => {
  const r = V5.sodiumCorrection({ weightKg: 70, sex: 'M', currentNa: 120, infusate: 'lr', targetChangePer24h: 6 });
  assert.ok(r.changePerLiterInfusate > 0);
  assert.ok(r.volumeLiters > 0);
  assert.equal(r.directionMismatch, false);
  assert.equal(r.directionNote, null);
});
test('sodiumCorrection: 0.9% saline lowers Na 160 per the formula, no mismatch', () => {
  const r = V5.sodiumCorrection({ weightKg: 70, sex: 'M', currentNa: 160, infusate: '0.9-saline', targetChangePer24h: 6 });
  assert.ok(r.changePerLiterInfusate < 0);
  assert.equal(r.directionMismatch, false);
});
test('sodiumCorrection: 0.9% saline at Na 150 raises it, so it is a mismatch with no volume', () => {
  const r = V5.sodiumCorrection({ weightKg: 70, sex: 'M', currentNa: 150, infusate: '0.9-saline', targetChangePer24h: 6 });
  assert.equal(r.directionMismatch, true);
  assert.equal(r.volumeLiters, null);
});

import { heart } from '../../lib/scoring-v4.js';

// HEART (Six 2008): five elements, each graded 0, 1 or 2. A blank troponin is
// not a normal troponin.
test('heart: a troponin not yet graded is refused, not scored 0 and read Low', () => {
  assert.throws(() => heart({ history: 1, ekg: 0, age: 1, riskFactors: 1, troponin: '' }), /Not yet graded: Troponin/);
  assert.throws(() => heart({ history: 1, ekg: 0, age: 1, riskFactors: 1 }), /Troponin/);
});
test('heart: an element outside 0-2 is refused, not clamped', () => {
  assert.throws(() => heart({ history: 3, ekg: 0, age: 0, riskFactors: 0, troponin: 0 }), /History must be graded 0, 1 or 2/);
  assert.throws(() => heart({ history: 1.5, ekg: 0, age: 0, riskFactors: 0, troponin: 0 }), /History/);
});
test('heart: a complete form still scores, string grades included', () => {
  assert.equal(heart({ history: '1', ekg: '0', age: '1', riskFactors: '1', troponin: '0' }).score, 3);
  assert.equal(heart({ history: 0, ekg: 0, age: 0, riskFactors: 0, troponin: 0 }).score, 0);
});
