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

import { ottawaAnkle } from '../../lib/scoring-v4.js';

test('ottawa-ankle: the no-imaging reading carries no in-house words', () => {
  const r = ottawaAnkle({});
  assert.match(r.band, /No imaging indicated/);
  assert.doesNotMatch(r.band, /spec|deferred/i);
});

import { airwayResistance } from '../../lib/airway-resistance-v927.js';

test('airway-resistance: a negative peak or plateau is refused, not read as a usual resistance', () => {
  assert.equal(airwayResistance({ peakPressure: -5, plateauPressure: -12, inspiratoryFlow: 60 }).valid, false);
  assert.equal(airwayResistance({ peakPressure: 20, plateauPressure: -2, inspiratoryFlow: 60 }).valid, false);
  assert.equal(airwayResistance({ peakPressure: 30, plateauPressure: 25, inspiratoryFlow: 60 }).valid, true);
});

import { shuntFraction } from '../../lib/hemo-v194.js';

test('shunt-fraction: a 2% shunt is not called "within the 4-10% range"', () => {
  // Hb 15, PAO2 600, SaO2 100, PaO2 550, SvO2 75, PvO2 40 -> a small shunt.
  const r = shuntFraction({ hb: 15, pAO2: 600, sao2: 100, pao2: 550, svo2: 75, pvo2: 40 });
  assert.equal(r.valid, true);
  assert.ok(r.pct >= 0 && r.pct < 4, `pct ${r.pct}`);
  assert.doesNotMatch(r.band, /within/);
});

import { wintersFormula } from '../../lib/clinical-v4.js';

test('winters: a raised bicarbonate is refused, not read as a concurrent respiratory alkalosis', () => {
  assert.throws(() => wintersFormula({ hco3: 32, measuredPaco2: 45 }), /metabolic acidosis/);
  assert.throws(() => wintersFormula({ hco3: 24 }), /metabolic acidosis/);
  const r = wintersFormula({ hco3: 14, measuredPaco2: 29 });
  assert.equal(r.expectedPaco2Low, 27);
  assert.equal(r.secondaryDisorder, 'Appropriate respiratory compensation.');
});

import { canadianSyncope } from '../../lib/scoring-v5.js';

test('canadian-syncope: an ED diagnosis of both vasovagal and cardiac syncope is refused', () => {
  assert.throws(() => canadianSyncope({ edxVasovagal: true, edxCardiac: true }), /cannot be both/);
  assert.equal(canadianSyncope({ edxCardiac: true, heartDisease: true }).score, 3);
  assert.equal(canadianSyncope({ edxVasovagal: true, vasovagalPredisp: true }).score, -3);
});
