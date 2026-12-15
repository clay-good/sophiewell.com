// spec-v55 §2.8: Oxygenation Index (OI) + Oxygen Saturation Index (OSI).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { oxygenationIndex } from '../../lib/clinical-v6.js';

test('oi+osi moderate: FiO2 0.6, MAP 15, PaO2 80, SpO2 92 -> OI 11.3, OSI 9.8', () => {
  const r = oxygenationIndex({ fio2: 0.6, map: 15, pao2: 80, spo2: 92 });
  assert.equal(r.oi, 11.3);
  assert.match(r.oiBand, /moderate/);
  assert.equal(r.osi, 9.8);
  assert.match(r.osiBand, /moderate/);
});

test('oi mild: FiO2 0.5, MAP 12, PaO2 100 -> OI 6.0, no OSI', () => {
  const r = oxygenationIndex({ fio2: 0.5, map: 12, pao2: 100 });
  assert.equal(r.oi, 6);
  assert.match(r.oiBand, /mild/);
  assert.equal(r.osi, null);
});

test('oi severe: FiO2 1.0, MAP 20, PaO2 50 -> OI 40.0', () => {
  const r = oxygenationIndex({ fio2: 1.0, map: 20, pao2: 50 });
  assert.equal(r.oi, 40);
  assert.match(r.oiBand, /severe/);
});

test('osi only (no ABG): FiO2 0.5, MAP 12, SpO2 90 -> OSI 6.7 mild, OI null', () => {
  const r = oxygenationIndex({ fio2: 0.5, map: 12, spo2: 90 });
  assert.equal(r.osi, 6.7);
  assert.match(r.osiBand, /mild/);
  assert.equal(r.oi, null);
});

test('oxygenation-index rejects impossible input', () => {
  assert.throws(() => oxygenationIndex({ fio2: 0, map: 15, pao2: 80 }), /fio2/);
});

// spec-v2032: the cited PALICC-2 (Emeriaud 2023, PMC9848214, Table 1, DS 1.4.5) has two grades on invasive
// ventilation: mild/moderate OI < 16 or OSI < 12, severe OI >= 16 or OSI >= 12. The tile used PALICC-1's
// 7.5 / 12.3 OSI cuts, so an OSI of 12.0 read "moderate".
test('spec-v2032: OSI 12.0 is severe by PALICC-2, not moderate', () => {
  const r = oxygenationIndex({ fio2: 0.6, map: 18, spo2: 90 });
  assert.equal(r.osi, 12);
  assert.match(r.osiBand, /severe/);
});
test('spec-v2032: OI 6 and OI 11.3 are one grade, mild/moderate', () => {
  assert.match(oxygenationIndex({ fio2: 0.5, map: 12, pao2: 100 }).oiBand, /mild\/moderate/);
  assert.match(oxygenationIndex({ fio2: 0.6, map: 15, pao2: 80 }).oiBand, /mild\/moderate/);
});
test('spec-v2032: an OSI from an SpO2 above 97% is not graded (PALICC-2 Table 1 note b)', () => {
  const r = oxygenationIndex({ fio2: 1.0, map: 15, spo2: 99 });
  assert.equal(r.osi, 15.2);
  assert.doesNotMatch(r.osiBand, /pediatric ARDS/);
  assert.match(r.osiBand, /97%/);
});
test('spec-v2032: the printed OSI agrees with its grade at the 12 cut', () => {
  const r = oxygenationIndex({ fio2: 0.6, map: 17.94, spo2: 90 }); // 11.96
  assert.notEqual(r.osi, 12);
  assert.match(r.osiBand, /mild\/moderate/);
});
