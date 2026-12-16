// spec-v263: worked examples for the respiratory & maternal acute-risk instruments.
// Weights/bands spec-v97 verified against the primary papers and independent sources:
// MuLBSTA (Guo, Front Microbiol 2019, PMC6901688; max 20, cutoff >= 12), Ottawa COPD
// (Stiell, CMAJ 2014, 2014 derivation weighting; max 16), SOS (Albright, AJOG 2014
// Table 2, reproduced in Int J Clin Obstet Gynaecol 2024;9(3); 0-28, cutoff >= 6,
// grid triangulated by the 0-28 maximum).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mulbsta, ottawaCopd, sepsisObstetricsScore, sosCoefficients } from '../../lib/respiratory-maternal-v263.js';

// --- MuLBSTA ---
test('mulbsta: no items positive is a zero low-risk score', () => {
  const r = mulbsta({ smoking: 'never' });
  assert.equal(r.valid, true);
  assert.equal(r.score, 0);
  assert.equal(r.abnormal, false);
  assert.ok(r.band.includes('MuLBSTA 0 of 20'));
  assert.ok(r.band.includes('low risk'));
});
test('mulbsta: crosses the >= 12 cutoff with a CURRENT smoker term', () => {
  const r = mulbsta({ multilobar: true, lymphopenia: true, smoking: 'current' });
  // multilobar (+5) + lymphopenia (+4) + current smoker (+3) = 12.
  assert.equal(r.score, 12);
  assert.equal(r.abnormal, true);
  assert.ok(r.band.includes('MuLBSTA 12 of 20'));
  assert.ok(r.band.includes('high risk'));
  assert.ok(r.detail.includes('current smoker (+3)'));
});
test('mulbsta: the same items with a FORMER smoker stay below the cutoff', () => {
  const r = mulbsta({ multilobar: true, lymphopenia: true, smoking: 'former' });
  // 5 + 4 + 2 = 11 -> below 12.
  assert.equal(r.score, 11);
  assert.equal(r.abnormal, false);
  assert.ok(r.detail.includes('former smoker (+2)'));
});
test('mulbsta: all items with a current smoker reach the 20-point maximum', () => {
  const r = mulbsta({ multilobar: true, lymphopenia: true, bacterial: true, smoking: 'current', hypertension: true, ageOver60: true });
  assert.equal(r.score, 20);
  assert.ok(r.band.includes('high risk'));
});

// --- Ottawa COPD ---
test('ottawa-copd: no criteria is a zero low-risk score', () => {
  const r = ottawaCopd({});
  assert.equal(r.valid, true);
  assert.equal(r.score, 0);
  assert.equal(r.abnormal, false);
  assert.ok(r.band.includes('Ottawa COPD 0 of 16'));
  assert.ok(r.band.includes('low'));
});
test('ottawa-copd: a mid-gradient case is high risk', () => {
  const r = ottawaCopd({ hbLow: true, hr110: true });
  // Hb < 10 (+3) + HR >= 110 (+2) = 5.
  assert.equal(r.score, 5);
  assert.equal(r.abnormal, true);
  assert.ok(r.band.includes('Ottawa COPD 5 of 16'));
  assert.ok(r.band.includes('high'));
});
test('ottawa-copd: all ten criteria reach the 16-point maximum', () => {
  const r = ottawaCopd({ cabg: true, pvd: true, priorIntubation: true, hr110: true, walkTestFail: true, ischemicEcg: true, pulmCongestion: true, hbLow: true, ureaHigh: true, bicarbHigh: true });
  assert.equal(r.score, 16);
  assert.ok(r.band.includes('very high'));
});

// --- Sepsis in Obstetrics Score ---
// spec-v1109: every variable measured and normal, with the ones under test
// overridden. This assertion used to pass NOTHING and read the eight blanks as
// eight normal observations, which is the defect that wave fixed.
const sosNormal = (o = {}) => ({
  temp: 'normal', sbp: 'normal', hr: 'normal', rr: 'normal',
  spo2: 'normal', wbc: 'normal', immature: 'normal', lactic: 'normal', ...o,
});

test('sos: all variables normal is a zero low-risk score', () => {
  const r = sepsisObstetricsScore(sosNormal());
  assert.equal(r.valid, true);
  assert.equal(r.score, 0);
  assert.equal(r.abnormal, false);
  assert.deepEqual(r.unmeasured, []);
  assert.ok(r.band.includes('SOS 0 of 28'));
  assert.ok(r.band.includes('low risk'));
});

test('spec-v1109: an unrecorded observation set is not a low-risk score', () => {
  const r = sepsisObstetricsScore({});
  assert.equal(r.valid, true);
  assert.equal(r.score, 0);
  assert.equal(r.unmeasured.length, 8);
  assert.equal(r.floorOnly, true);
  assert.match(r.band, /SOS at least 0 of 28 on what was measured/);
  assert.match(r.band, /can only raise the score/);
  assert.doesNotMatch(r.band, /low risk of critical-care admission/);
  // The detail used to say it in words.
  assert.doesNotMatch(r.detail, /all variables normal/);
  assert.match(r.detail, /Not recorded: /);
});

test('spec-v1109: the high-risk reading rules in without waiting for the rest', () => {
  // Rule 13: an unrecorded variable cannot bring a floor of 6 back under 6.
  const r = sepsisObstetricsScore({ temp: 't30_319', wbc: 'w25_399', lactic: 'ge4' });
  assert.equal(r.score, 7);
  assert.equal(r.abnormal, true);
  assert.equal(r.floorOnly, false);
  assert.match(r.band, /high risk of critical-care admission/);
});

test('spec-v1109: every SOS point value is >= 0, which is what makes it a floor', () => {
  for (const [variable, table] of Object.entries(sosCoefficients)) {
    for (const [level, points] of Object.entries(table)) {
      assert.ok(points >= 0, `${variable}.${level} is ${points}: the floor claim no longer holds`);
    }
  }
});
test('sos: a hypothermic + leukocytotic case crosses the >= 6 cutoff (two-tailed)', () => {
  const r = sepsisObstetricsScore(sosNormal({ temp: 't30_319', wbc: 'w25_399', sbp: 's70_90' }));
  // spec-v2040: temp 30-31.9 (+3, low tail) + WBC 25-39.9 (+2, high tail) + SBP 70-90 (+2) = 7.
  assert.equal(r.score, 7);
  assert.equal(r.abnormal, true);
  assert.ok(r.band.includes('SOS 7 of 28'));
  assert.ok(r.band.includes('high risk'));
});
test('sos: a hyperthermic + leukopenic case also scores the two-tailed way', () => {
  const r = sepsisObstetricsScore({ temp: 'gt409', wbc: 'lt1' });
  // temp > 40.9 (+4, high tail) + WBC < 1 (+4, low tail) = 8.
  assert.equal(r.score, 8);
  assert.ok(r.abnormal);
  assert.ok(r.detail.includes('temperature (+4)'));
  assert.ok(r.detail.includes('WBC (+4)'));
});
test('sos: every variable at its maximum reaches the 28-point total', () => {
  const r = sepsisObstetricsScore({ temp: 'lt30', sbp: 'lt70', hr: 'gt179', rr: 'gt49', spo2: 'lt85', wbc: 'gt399', immature: 'ge10', lactic: 'ge4' });
  // spec-v2040: 4 + 4 + 4 + 4 + 4 + 4 + 2 + 2 = 28.
  assert.equal(r.score, 28);
  assert.ok(r.band.includes('high risk'));
});
test('sos: a single SpO2 < 85 derangement scores +4 and stays below the cutoff', () => {
  const r = sepsisObstetricsScore({ spo2: 'lt85' });
  assert.equal(r.score, 4);
  assert.equal(r.abnormal, false);
});

// --- spec-v1115: the smoking history fell through to "never smoked" ---

test('spec-v1115: an unstated smoking history does not make a low-risk MuLBSTA', () => {
  const r = mulbsta({ multilobar: true });
  assert.equal(r.smokingStated, false);
  assert.equal(r.floorOnly, true);
  assert.match(r.band, /MuLBSTA at least 5 of 20/);
  assert.doesNotMatch(r.band, /low risk/);
  assert.match(r.detail, /The smoking history is not stated/);

  const stated = mulbsta({ multilobar: true, smoking: 'never' });
  assert.equal(stated.floorOnly, false);
  assert.match(stated.band, /low risk/);
});

// spec-v2040: the point grid had nine cells one column off. Albright 2014's table as reprinted by Shah S, et al.
// J Clin Diagn Res 2024;18(12):QC06-QC09 (Table/Fig-2) and the Texas Children's sepsis checklist agree on these.
test('spec-v2040: SOS cells match the reprinted Albright table', () => {
  const c = sosCoefficients;
  assert.equal(c.temp.t385_389, 1);
  assert.equal(c.sbp.s70_90, 2);
  assert.equal(c.sbp.lt70, 4);
  assert.equal(c.rr.r25_34, 1);
  assert.equal(c.spo2.o85_89, 3);
  assert.equal(c.spo2.lt85, 4);
  assert.equal(c.wbc.w17_249, 1);
  assert.equal(c.wbc.w25_399, 2);
  assert.equal(c.immature.ge10, 2);
  assert.equal(c.lactic.ge4, 2);
  // A hypotensive (SBP 70-90) woman with a lactate of 4 and a fever of 38.5-38.9 scored 1 + 4 + 2 = 7 (high risk)
  // on the old grid by way of the lactate alone; on the table it is 2 + 2 + 1 = 5.
  assert.equal(sepsisObstetricsScore({ sbp: 's70_90', lactic: 'ge4', temp: 't385_389', hr: 'normal', rr: 'normal', spo2: 'normal', wbc: 'normal', immature: 'normal' }).score, 5);
});
