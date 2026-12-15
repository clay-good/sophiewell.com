// spec-v248: worked examples for the wound-care + infectious-disease scores. Point
// systems spec-v97 verified (Tobiasen 1982; Ince 2008; Miller 2013; Gutierrez-
// Gutierrez 2017).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { absiBurn, sinbadScore, atlasCdi, incrementCpe } from '../../lib/woundid-v248.js';

test('absi: severe threat band', () => {
  const r = absiBurn({ sex: 'female', age: 50, inhalation: true, fullThickness: true, tbsa: 35 });
  assert.equal(r.score, 10);
  assert.equal(r.abnormal, true);
});
test('absi: low score very low threat', () => {
  const r = absiBurn({ sex: 'male', age: 30, tbsa: 5 }); // 0 + 2 + 1 = 3
  assert.equal(r.score, 3);
  assert.equal(r.abnormal, false);
});

test('sinbad: >= 3 higher risk', () => {
  const r = sinbadScore({ site: true, ischemia: true, neuropathy: true });
  assert.equal(r.score, 3);
  assert.equal(r.abnormal, true);
});

test('atlas: predicted cure', () => {
  const r = atlasCdi({ age: 1, antibiotics: 2, leukocyte: 1, albumin: 1, creatinine: 1 });
  assert.equal(r.score, 6);
  assert.match(r.band, /69\.5%/);
});

test('increment-cpe: >= 8 high risk', () => {
  const r = incrementCpe({ shock: true, pitt: true }); // 5 + 4 = 9
  assert.equal(r.score, 9);
  assert.equal(r.abnormal, true);
});
test('increment-cpe: low risk', () => {
  const r = incrementCpe({ charlson: true }); // 3
  assert.equal(r.score, 3);
  assert.equal(r.abnormal, false);
});

// spec-v1755: an ordinal item or a count has no value between its steps; a half-step is refused.
test('spec-v1755: atlas-cdi refuses a half-step item; whole points and the worked example answer', () => {
  const ex = { age: 1, antibiotics: 2, leukocyte: 1, albumin: 1, creatinine: 1 };
  const r = atlasCdi({ ...ex, leukocyte: 1.5 });
  assert.equal(r.valid, false);
  assert.match(r.message, /leukocyte points must be a whole number/i);
  assert.equal(atlasCdi({ ...ex, leukocyte: 2 }).score, 7);
  assert.equal(atlasCdi(ex).score, 6);
});

// spec-v2019: Miller 2013 (BMC Infect Dis 13:148), Table 1: antibiotics scores 0 or 2 only, and a
// blank item is not a 0 -- an empty form answered "predicted CDI cure ~100%".
test('ATLAS refuses a blank item and a 1-point antibiotics answer', () => {
  assert.equal(atlasCdi({}).valid, false);
  assert.match(atlasCdi({ age: 0, antibiotics: 0, leukocyte: 0, albumin: 0 }).message, /serum creatinine/);
  assert.equal(atlasCdi({ age: 0, antibiotics: 1, leukocyte: 0, albumin: 0, creatinine: 0 }).valid, false);
  assert.equal(atlasCdi({ age: 0, antibiotics: 0, leukocyte: 0, albumin: 0, creatinine: 0 }).score, 0);
});

test('INCREMENT-CPE says which strata and which item it leaves out', () => {
  const r = incrementCpe({ charlson: true });
  assert.match(r.note, /Lancet Infect Dis 2017/);
  assert.match(r.note, /inappropriate empirical and early targeted therapy/);
});

// spec-v2023: Tobiasen 1982's threat-to-life words, reprinted as Table 2 of PMC9302604 (2022):
// 4-5 moderate (98%), 6-7 moderately severe (80-90%). 6-7 had printed "moderate".
test('absi: 6-7 is "moderately severe" and 4-5 "moderate", with the source survival', () => {
  // male, age 50 (3), TBSA 25 (3) = 6
  const r6 = absiBurn({ sex: 'male', age: 50, tbsa: 25 });
  assert.equal(r6.score, 6);
  assert.match(r6.band, /moderately severe threat to life \(6-7\), survival 80-90%/);
  const r4 = absiBurn({ sex: 'male', age: 30, tbsa: 15 });
  assert.equal(r4.score, 4);
  assert.match(r4.band, /ABSI 4 \S moderate threat to life \(4-5\), survival about 98%/);
});
