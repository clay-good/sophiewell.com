// spec-v86 §2.2: EXTRIP salicylate hemodialysis-indication boundary examples
// per Juurlink DN, et al; EXTRIP Workgroup. Ann Emerg Med. 2015;66(2):165-181.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { salicylateToxicity } from '../../lib/tox-v86.js';

test('acute level over 100 mg/dL -> hemodialysis recommended, criterion named', () => {
  const r = salicylateToxicity({ level: 110, unit: 'mgdl', poisoningType: 'acute' });
  assert.match(r.recommendation, /recommended/i);
  assert.match(r.criteriaText, /over 100 mg\/dL/);
  assert.equal(r.levelMgDl, 110);
});

// spec-v2026: the EXTRIP abstract (PMID 25986310) grades pH 7.20 or below as SUGGESTED (2D); the old expectation said recommended.
test('arterial pH 7.20 or below -> suggested regardless of level', () => {
  const r = salicylateToxicity({ pH: 7.18 });
  assert.match(r.recommendation, /Hemodialysis suggested/);
  assert.match(r.criteriaText, /pH/);
});

test('altered mental status alone -> recommended (number not required)', () => {
  const r = salicylateToxicity({ alteredMentalStatus: true });
  assert.match(r.recommendation, /recommended/i);
  assert.match(r.criteriaText, /altered mental status/);
});

test('impaired kidney + level over 90 -> recommended', () => {
  const r = salicylateToxicity({ level: 95, unit: 'mgdl', impairedKidney: true, poisoningType: 'acute' });
  assert.match(r.recommendation, /recommended/i);
  assert.match(r.criteriaText, /90 mg\/dL with impaired kidney/);
});

// spec-v2026: the EXTRIP abstract recommends ECTR "for those in whom standard therapy is deemed to be failing (1D)";
// the old expectation said suggested.
test('standard therapy failing only -> recommended', () => {
  const r = salicylateToxicity({ standardTherapyFailing: true });
  assert.match(r.recommendation, /Hemodialysis recommended/);
});

test('low level, no clinical criteria -> no listed criterion met', () => {
  const r = salicylateToxicity({ level: 25, unit: 'mgdl', poisoningType: 'acute' });
  assert.match(r.recommendation, /No listed EXTRIP/i);
  assert.equal(r.criteriaText, null);
});

test('unit conversion: mmol/L is converted to mg/dL', () => {
  const r = salicylateToxicity({ level: 8, unit: 'mmoll', poisoningType: 'acute' });
  // 8 mmol/L * 13.81 = ~110.5 mg/dL -> over 100, recommended
  assert.ok(r.levelMgDl > 100 && r.levelMgDl < 115);
  assert.match(r.recommendation, /recommended/i);
});

test('the Done nomogram is named only to say it is NOT used', () => {
  const r = salicylateToxicity({ level: 110, unit: 'mgdl', poisoningType: 'acute' });
  assert.doesNotMatch(r.recommendation, /Done nomogram/i);
  assert.match(r.note, /Done nomogram is not used/i);
});

test('spec-v1136: the recommendation names the level and the unit it was read in', () => {
  // `unit === 'mmoll' ? x * 13.81 : x` read every other value -- an unstated unit
  // included -- as mg/dL. A level of 45 was either "no listed EXTRIP criterion
  // met" or "hemodialysis recommended", and the recommendation named neither the
  // unit nor the level. The quiet direction is the dangerous one: a mmol/L level
  // read as mg/dL under-states by 13.81.
  const assumed = salicylateToxicity({ level: 45 });
  assert.match(assumed.recommendation, /Read against a salicylate of 45 mg\/dL/);
  assert.match(assumed.recommendation, /no unit given; mg\/dL assumed/);
  assert.match(assumed.recommendation, /13\.81 times this/);

  const stated = salicylateToxicity({ level: 45, unit: 'mgdl' });
  assert.match(stated.recommendation, /Read against a salicylate of 45 mg\/dL\./);
  assert.doesNotMatch(stated.recommendation, /no unit given/);

  // The conversion itself is unchanged, and the converted value is shown.
  const mmol = salicylateToxicity({ level: 45, unit: 'mmoll' });
  assert.equal(mmol.levelMgDl, 621.5);
  assert.match(mmol.recommendation, /Hemodialysis recommended \(EXTRIP\)/);
  assert.match(mmol.recommendation, /621\.5 mg\/dL \(45 mmol\/L entered\)/);
});

test('spec-v1136: with no level there is nothing to disclose', () => {
  const r = salicylateToxicity({ alteredMentalStatus: true });
  assert.match(r.recommendation, /Hemodialysis recommended/);
  assert.doesNotMatch(r.recommendation, /Read against a salicylate/);
});

test('spec-v1740: a negative salicylate level is refused, not read as no level', () => {
  const ex = { level: 110, unit: 'mgdl', poisoningType: 'acute' };
  const neg = salicylateToxicity({ ...ex, level: -110 });
  assert.equal(neg.valid, false);
  assert.match(neg.band, /salicylate level/);
  assert.doesNotMatch(neg.recommendation, /No listed EXTRIP/);
  assert.notEqual(salicylateToxicity({ ...ex, level: 0 }).valid, false);
  assert.match(salicylateToxicity(ex).recommendation, /Hemodialysis recommended/);
});

test('spec-v2026: the level thresholds are not limited to acute poisoning', () => {
  // EXTRIP: "High salicylate concentrations warrant extracorporeal treatment regardless of signs and symptoms".
  const r = salicylateToxicity({ level: 120, unit: 'mgdl', poisoningType: 'chronic' });
  assert.match(r.recommendation, /Hemodialysis recommended/);
  assert.match(r.criteriaText, /over 100 mg\/dL/);
  assert.match(r.recommendation, /apply to chronic poisoning as well as acute/);
});

test('spec-v2026: the suggested level thresholds (over 90; over 80 with impaired kidneys)', () => {
  const s90 = salicylateToxicity({ level: 95, unit: 'mgdl', poisoningType: 'acute' });
  assert.match(s90.recommendation, /Hemodialysis suggested/);
  assert.match(s90.criteriaText, /over 90 mg\/dL/);
  const at90 = salicylateToxicity({ level: 90, unit: 'mgdl', poisoningType: 'acute' });
  assert.match(at90.recommendation, /No listed EXTRIP/);
  const s80 = salicylateToxicity({ level: 85, unit: 'mgdl', impairedKidney: true });
  assert.match(s80.recommendation, /Hemodialysis suggested/);
  assert.match(s80.criteriaText, /over 80 mg\/dL with impaired kidney/);
  const at80 = salicylateToxicity({ level: 80, unit: 'mgdl', impairedKidney: true });
  assert.match(at80.recommendation, /No listed EXTRIP/);
});
