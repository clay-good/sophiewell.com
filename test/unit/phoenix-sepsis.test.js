// spec-v278: worked examples for the Phoenix Sepsis Score (2024 SCCM/JAMA
// international consensus). Point tables spec-v97 cross-verified against the
// open-access `phoenix` R-package vignette (CRAN) and an independent Phoenix
// logic reference: respiratory 0-3, cardiovascular 0-6, coagulation 0-2,
// neurologic 0-2; total 0-13. Phoenix >= 2 with suspected infection = sepsis;
// cardiovascular >= 1 = septic shock.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { phoenixSepsis } from '../../lib/peds-sepsis-v278.js';

// spec-v1104: a complete panel, so "below the threshold" is a reading someone
// earned rather than one four blank fields produced. `support: 'none'` is room
// air, a real answer, so the respiratory ratio is not owed.
const ALL_NINE = {
  support: 'none', vasoactives: 0, lactate: 3, map: 60,
  platelets: 80, inr: 1, ddimer: 0.5, fibrinogen: 300, gcs: 15,
};

test('phoenix-sepsis: below the sepsis threshold (score 1)', () => {
  // 60-mo child: MAP 60 (band 60-<144 -> >=49 = 0), lactate 3 (<5 = 0),
  // platelets 80 (<100 = coag 1), GCS 15 (0). Total 1 -> no sepsis.
  const r = phoenixSepsis({ ageMonths: 60, ...ALL_NINE });
  assert.equal(r.valid, true);
  assert.equal(r.score, 1);
  assert.equal(r.cardio, 0);
  assert.equal(r.coag, 1);
  assert.equal(r.sepsis, false);
  assert.equal(r.shock, false);
  assert.deepEqual(r.missing, []);
  assert.match(r.bandLabel, /^Phoenix 1 . below sepsis threshold$/);
  assert.ok(r.band.includes('below the Phoenix >= 2 organ-dysfunction threshold'));
});

test('spec-v1104: a partial panel does not rule sepsis out', () => {
  // One normal platelet count used to answer "Phoenix 0/13, below the Phoenix
  // >= 2 organ-dysfunction threshold for sepsis" about a child.
  const r = phoenixSepsis({ ageMonths: 60, platelets: 250 });
  assert.equal(r.valid, true);
  assert.equal(r.score, 0);
  assert.equal(r.sepsis, false);
  assert.equal(r.missing.length, 7);
  // Rule 14: the headline, not only the detail.
  assert.match(r.bandLabel, /so far/);
  assert.doesNotMatch(r.bandLabel, /^Phoenix 0 . below sepsis threshold$/);
  assert.match(r.band, /scored from 2 of 9 organ-system values/);
  assert.match(r.band, /can only raise it/);
  assert.match(r.band, /does not rule sepsis out/);
  assert.match(r.detail, /Not entered: .*a lactate/);
});

test('spec-v1104: sepsis rules in without footing, but "not shock" does not', () => {
  // Phoenix >= 2 is a floor the missing values cannot lower (rule 13), so the
  // sepsis verdict stands as it is. Shock is a SECOND threshold, on the
  // cardiovascular limb alone, and calling it absent is a rule-out of its own.
  const r = phoenixSepsis({
    ageMonths: 60, support: 'imv', ratioType: 'pf', ratio: 150, platelets: 80, inr: 1.5, gcs: 9,
  });
  assert.equal(r.sepsis, true);
  assert.equal(r.shock, false);
  assert.match(r.bandLabel, /^Phoenix 5 . sepsis threshold$/);
  assert.match(r.band, /meets the consensus definition of SEPSIS/);
  assert.match(r.band, /Septic shock is not ruled out/);
  for (const owed of ['a vasoactive-medication count', 'a lactate', 'a mean arterial pressure']) {
    assert.ok(r.band.includes(owed), `the caveat should name ${owed}`);
  }

  // The same child with a measured MAP of 30 is septic SHOCK, which is what the
  // caveat was holding the door open for.
  const withMap = phoenixSepsis({
    ageMonths: 60, support: 'imv', ratioType: 'pf', ratio: 150, platelets: 80, inr: 1.5, gcs: 9,
    map: 30, lactate: 1, vasoactives: 0,
  });
  assert.equal(withMap.shock, true);
  assert.doesNotMatch(withMap.band, /not ruled out/);
});

test('spec-v1104: a cardiovascular limb that WAS measured earns its rule-out', () => {
  const r = phoenixSepsis({
    ageMonths: 120, platelets: 80, inr: 1.5, gcs: 10, map: 70, lactate: 2, vasoactives: 0,
  });
  assert.equal(r.sepsis, true);
  assert.equal(r.shock, false);
  assert.doesNotMatch(r.band, /Septic shock is not ruled out/);
});

test('phoenix-sepsis: meets sepsis but not shock (cardiovascular 0)', () => {
  // Score >= 2 driven by coagulation + neurologic, cardiovascular sub-score 0,
  // so it is sepsis but NOT septic shock. platelets 80 (+1), INR 1.5 (+1) ->
  // coag 2; GCS 10 (<=10 -> neuro 1). Total 3, CV 0.
  const r = phoenixSepsis({ ageMonths: 120, platelets: 80, inr: 1.5, gcs: 10, map: 70, lactate: 2, vasoactives: 0 });
  assert.equal(r.score, 3);
  assert.equal(r.cardio, 0);
  assert.equal(r.coag, 2);
  assert.equal(r.neuro, 1);
  assert.equal(r.sepsis, true);
  assert.equal(r.shock, false); // CV sub-score is 0, so shock does NOT fire
  assert.ok(r.band.includes('SEPSIS'));
});

test('phoenix-sepsis: septic shock (sepsis + cardiovascular >= 1)', () => {
  // 24-mo child: vasoactives 1 (+1), lactate 6 (5 to <11 -> +1), MAP 30
  // (band 24-<60: <32 -> +2) -> cardiovascular 4. Total >= 2 and CV >= 1.
  const r = phoenixSepsis({ ageMonths: 24, map: 30, lactate: 6, vasoactives: 1, gcs: 15 });
  assert.equal(r.cardio, 4);
  assert.equal(r.score, 4);
  assert.equal(r.sepsis, true);
  assert.equal(r.shock, true);
  assert.ok(r.band.includes('SEPTIC SHOCK'));
});

test('phoenix-sepsis: respiratory gradient (support vs IMV) is faithful', () => {
  // PaO2/FiO2 90 + IMV -> 3; 150 + IMV -> 2; 350 on any support -> 1; no support -> 0.
  assert.equal(phoenixSepsis({ ageMonths: 60, ratioType: 'pf', ratio: 90, support: 'imv' }).resp, 3);
  assert.equal(phoenixSepsis({ ageMonths: 60, ratioType: 'pf', ratio: 150, support: 'imv' }).resp, 2);
  assert.equal(phoenixSepsis({ ageMonths: 60, ratioType: 'pf', ratio: 350, support: 'support' }).resp, 1);
  assert.equal(phoenixSepsis({ ageMonths: 60, ratioType: 'pf', ratio: 90, support: 'none' }).resp, 0);
  // SpO2/FiO2 gradient: 140 + IMV -> 3; 200 + IMV -> 2; 280 on support -> 1.
  assert.equal(phoenixSepsis({ ageMonths: 60, ratioType: 'sf', ratio: 140, support: 'imv' }).resp, 3);
  assert.equal(phoenixSepsis({ ageMonths: 60, ratioType: 'sf', ratio: 200, support: 'imv' }).resp, 2);
  assert.equal(phoenixSepsis({ ageMonths: 60, ratioType: 'sf', ratio: 280, support: 'support' }).resp, 1);
});

test('phoenix-sepsis: age-banded MAP thresholds and caps', () => {
  // Neonate (<1 mo): MAP 16 -> 2 points; 25 -> 1 point; 35 -> 0.
  assert.equal(phoenixSepsis({ ageMonths: 0, map: 16 }).cardio, 2);
  assert.equal(phoenixSepsis({ ageMonths: 0, map: 25 }).cardio, 1);
  assert.equal(phoenixSepsis({ ageMonths: 0, map: 35 }).cardio, 0);
  // Cardiovascular caps at 6: 2 vasoactives (+2) + lactate 12 (+2) + MAP 10 (+2) = 6.
  assert.equal(phoenixSepsis({ ageMonths: 0, vasoactives: 3, lactate: 12, map: 10 }).cardio, 6);
  // Coagulation caps at 2 even with all four abnormal.
  assert.equal(phoenixSepsis({ ageMonths: 60, platelets: 50, inr: 2, ddimer: 5, fibrinogen: 50 }).coag, 2);
  // Fixed pupils -> neurologic 2.
  assert.equal(phoenixSepsis({ ageMonths: 60, pupilsFixed: true }).neuro, 2);
});

test('phoenix-sepsis: example matches META (score 8, septic shock)', () => {
  const r = phoenixSepsis({ ageMonths: 24, ratioType: 'pf', ratio: 150, support: 'imv', vasoactives: 1, lactate: 6, map: 30, platelets: 80, gcs: 10 });
  assert.equal(r.score, 8);
  assert.equal(r.shock, true);
  assert.ok(r.band.includes('Phoenix Sepsis Score 8/13'));
});

test('phoenix-sepsis: total clamps to [0, 13] at maximum derangement', () => {
  const r = phoenixSepsis({ ageMonths: 0, ratioType: 'pf', ratio: 50, support: 'imv', vasoactives: 3, lactate: 15, map: 5, platelets: 10, inr: 3, ddimer: 10, fibrinogen: 20, gcs: 3, pupilsFixed: true });
  assert.equal(r.resp, 3);
  assert.equal(r.cardio, 6);
  assert.equal(r.coag, 2);
  assert.equal(r.neuro, 2);
  assert.equal(r.score, 13);
});

test('phoenix-sepsis: missing age or empty input is invalid (no NaN)', () => {
  assert.equal(phoenixSepsis({ map: 30 }).valid, false); // no age
  assert.equal(phoenixSepsis({ ageMonths: 60 }).valid, false); // age only, nothing else
  assert.equal(phoenixSepsis({}).valid, false);
  assert.equal(phoenixSepsis().valid, false);
});

// spec-v1743: a GCS outside 3-15 was read as not entered and the score answered without it.
test('a GCS outside 3-15 is refused by name; a blank is still not entered', () => {
  const r = phoenixSepsis({ ageMonths: 24, gcs: 150, platelets: 50 });
  assert.equal(r.valid, false);
  assert.match(r.message, /Glasgow Coma Scale must be between 3 and 15/);
  assert.equal(phoenixSepsis({ ageMonths: 24, gcs: 10, platelets: 50 }).valid, true);
  assert.equal(phoenixSepsis({ ageMonths: 24, gcs: '', platelets: 50 }).valid, true);
});

// spec-v1744: the adapter declared 0 or more; pos() read a negative ratio, count or MAP as not entered.
test('spec-v1744: a negative oxygenation ratio, vasoactive count or MAP is refused', () => {
  const ex = { ageMonths: '24', ratioType: 'pf', ratio: '150', support: 'imv', vasoactives: '1', lactate: '6', map: '30', platelets: '80', gcs: '10' };
  assert.equal(phoenixSepsis(ex).valid, true);
  for (const k of ['ratio', 'vasoactives', 'map']) {
    assert.equal(phoenixSepsis({ ...ex, [k]: '-10' }).valid, false, k);
    assert.match(phoenixSepsis({ ...ex, [k]: '-10' }).message, /must be at least 0/);
    assert.equal(phoenixSepsis({ ...ex, [k]: '0' }).valid, true, k);
  }
});

// spec-v1746: an entered value outside the range read as blank and was asked for again.
test('spec-v1746: phoenix-sepsis names the range of an impossible age and still asks for a blank one', () => {
  const ex = { ageMonths: 24, ratioType: 'pf', ratio: 150, support: 'imv', vasoactives: 1, lactate: 6, map: 30, platelets: 80, gcs: 10 };
  assert.equal(phoenixSepsis(ex).valid, true);
  const r = phoenixSepsis({ ...ex, ageMonths: 999999 });
  assert.equal(r.valid, false);
  assert.match(r.message, /age in months must be between 0 and 300/);
  assert.match(phoenixSepsis({ ...ex, ageMonths: '' }).message, /^Enter the patient age \(in months\)/);
});

// spec-v1773: the vasoactive medication count is whole. A count of 1.5 fell in the band for one and
// scored it.
test('a half-step vasoactive count is refused', () => {
  const r = phoenixSepsis({ ageMonths: 60, vasoactives: 1.5, lactate: 2, platelets: 150, inr: 1.1, dDimer: 1, fibrinogen: 200, gcs: 15, pupils: 'reactive', ratio: 300, respSupport: 'none' });
  assert.equal(r.valid, false);
  assert.match(String(r.message || r.band), /whole number/);
});

// spec-v2040: the Phoenix criteria are for children younger than 18 years (Schlapbach LJ, et al. JAMA
// 2024;331(8):665-674, abstract). An age of 240 months was scored on the 12-17-year MAP row.
test('phoenix refuses an age of 18 years (216 months) or more', () => {
  const base = { ratioType: 'pf', ratio: 150, support: 'imv', vasoactives: 1, lactate: 6, map: 30, platelets: 80, gcs: 10 };
  const adult = phoenixSepsis({ ...base, ageMonths: 240 });
  assert.equal(adult.valid, false);
  assert.match(adult.message, /^Enter an age less than 216 months/);
  assert.equal(phoenixSepsis({ ...base, ageMonths: 216 }).valid, false);
  assert.equal(phoenixSepsis({ ...base, ageMonths: 215 }).valid, true);
});
