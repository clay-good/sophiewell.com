// Unit tests for lib/clinical-v5.js and lib/coding-v5.js.
// Worked examples track docs/clinical-citations.md and the citation
// numerics named in spec-v5 §4.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as V5 from '../../lib/clinical-v5.js';
import * as Code from '../../lib/coding-v5.js';

const close = (a, b, eps = 0.1) => Math.abs(a - b) <= eps;

// --- T1: Sodium correction (Adrogue-Madias) ------------------------------
test('sodiumCorrection: 70kg male, Na 110, 3% saline, 8 mEq/L/24h target', () => {
  const r = V5.sodiumCorrection({
    weightKg: 70, sex: 'M', age: 50,
    currentNa: 110, infusate: '3pct-saline',
    targetChangePer24h: 8,
  });
  // TBW = 70 * 0.6 = 42 L. Change/L = (513-110)/(42+1) = 9.37 mEq/L.
  // Volume to raise 8 mEq/L = 8/9.37 = 0.854 L -> ~35.6 mL/h over 24 h.
  assert.equal(r.tbwLiters, 42);
  assert.ok(close(r.changePerLiterInfusate, 9.37, 0.05));
  assert.ok(close(r.volumeLiters, 0.85, 0.05));
  assert.ok(close(r.rateMlPerHour, 35.6, 1));
  assert.equal(r.direction, 'hyponatremia');
  assert.equal(r.overCap, false);
});
test('sodiumCorrection: hyponatremia overcap flag at 12 mEq/L/24h', () => {
  const r = V5.sodiumCorrection({
    weightKg: 70, sex: 'M', currentNa: 110,
    infusate: '3pct-saline', targetChangePer24h: 12,
  });
  assert.equal(r.overCap, true);
  assert.equal(r.safetyCap, 8);
});
// spec-v62 §2 A3 / §5: an over-ceiling target also returns the ceiling-capped
// max-safe rate, and the reverse-solve never silently exceeds the ceiling.
test('sodiumCorrection: over-cap target returns the ceiling-capped max-safe rate', () => {
  const over = V5.sodiumCorrection({
    weightKg: 70, sex: 'M', currentNa: 110, infusate: '3pct-saline', targetChangePer24h: 12,
  });
  const atCeiling = V5.sodiumCorrection({
    weightKg: 70, sex: 'M', currentNa: 110, infusate: '3pct-saline', targetChangePer24h: 8,
  });
  assert.equal(over.overCap, true);
  assert.ok(over.cappedRateMlPerHour != null);
  // the capped rate is the rate that hits exactly the 8 mEq/L/24h ceiling...
  assert.ok(close(over.cappedRateMlPerHour, atCeiling.rateMlPerHour, 0.2));
  // ...and is strictly slower than the (over-cap) rate the raw target implies.
  assert.ok(over.cappedRateMlPerHour < over.rateMlPerHour);
});
test('sodiumCorrection: a within-ceiling target has no capped rate (null)', () => {
  const r = V5.sodiumCorrection({
    weightKg: 70, sex: 'M', currentNa: 110, infusate: '3pct-saline', targetChangePer24h: 8,
  });
  assert.equal(r.overCap, false);
  assert.equal(r.cappedRateMlPerHour, null);
});
test('sodiumCorrection: acute acuity raises ceiling to 10 mEq/L/24h', () => {
  const r = V5.sodiumCorrection({
    weightKg: 70, sex: 'M', currentNa: 110,
    infusate: '3pct-saline', targetChangePer24h: 9, acuity: 'acute',
  });
  assert.equal(r.acuity, 'acute');
  assert.equal(r.safetyCap, 10);
  assert.equal(r.overCap, false);
});
test('sodiumCorrection: flags directionMismatch when D5W chosen for hyponatremia', () => {
  const r = V5.sodiumCorrection({
    weightKg: 70, sex: 'M', currentNa: 110,
    infusate: 'd5w', targetChangePer24h: 8,
  });
  assert.equal(r.directionMismatch, true);
  assert.equal(r.volumeLiters, null);
  assert.match(r.directionNote, /will not move Na/);
});
test('sodiumCorrection: hypernatremia + D5W lowers Na (no mismatch)', () => {
  const r = V5.sodiumCorrection({
    weightKg: 70, sex: 'M', currentNa: 160,
    infusate: 'd5w', targetChangePer24h: 8,
  });
  assert.equal(r.direction, 'hypernatremia');
  assert.equal(r.directionMismatch, false);
  assert.ok(r.volumeLiters > 0);
});
test('sodiumCorrection: rejects unknown infusate', () => {
  assert.throws(() => V5.sodiumCorrection({
    weightKg: 70, sex: 'M', currentNa: 110, infusate: 'unknown', targetChangePer24h: 8,
  }));
});

// --- T2: Free water deficit ----------------------------------------------
test('freeWaterDeficit: 70 kg male, Na 160 -> ~3.0 L deficit', () => {
  const r = V5.freeWaterDeficit({ weightKg: 70, sex: 'M', currentNa: 160 });
  // TBW = 42; deficit = 42 * (160/145 - 1) = 42 * 0.1034 = 4.34 L
  assert.ok(close(r.deficitLiters, 4.34, 0.1));
  assert.equal(r.tbwLiters, 42);
});
test('freeWaterDeficit: rejects currentNa <= targetNa (non-hypernatremic)', () => {
  assert.throws(() => V5.freeWaterDeficit({ weightKg: 70, sex: 'M', currentNa: 145 }));
  assert.throws(() => V5.freeWaterDeficit({ weightKg: 70, sex: 'M', currentNa: 140 }));
});
test('freeWaterDeficit: flags implied Na drop > 10 mEq/L/24h', () => {
  // Na 165 -> 145 over 24 h implies 20 mEq/L/24h drop.
  const r = V5.freeWaterDeficit({ weightKg: 70, sex: 'M', currentNa: 165, replaceOverHours: 24 });
  assert.ok(r.impliedNaDropPer24h > 10);
  assert.match(r.safetyNote, /exceeds/);
});
// spec-v62 §2 A3 / §5: an over-ceiling drop also returns the ceiling-capped
// max-safe replacement rate (the rate that drops Na at exactly 10 mEq/L/24h).
test('freeWaterDeficit: over-ceiling drop returns the capped max-safe rate', () => {
  const r = V5.freeWaterDeficit({ weightKg: 70, sex: 'M', currentNa: 165, replaceOverHours: 24 });
  assert.ok(r.cappedReplacementRateMlPerHour != null);
  // capped rate = replacement rate scaled by 10 / impliedDrop (Na-drop is linear in rate)
  assert.ok(close(r.cappedReplacementRateMlPerHour, (r.replacementRateMlPerHour * 10) / r.impliedNaDropPer24h, 0.2));
  // and is strictly slower than the over-ceiling rate
  assert.ok(r.cappedReplacementRateMlPerHour < r.replacementRateMlPerHour);
});
test('freeWaterDeficit: within-ceiling drop has no capped rate (null)', () => {
  // Na 160 -> 145 over 48 h implies 7.5 mEq/L/24h, within the ceiling.
  const r = V5.freeWaterDeficit({ weightKg: 70, sex: 'M', currentNa: 160, replaceOverHours: 48 });
  assert.ok(r.impliedNaDropPer24h <= 10);
  assert.equal(r.cappedReplacementRateMlPerHour, null);
});

// --- T3: Iron deficit (Ganzoni) ------------------------------------------
test('ironDeficitGanzoni: 70 kg, Hb 9, target 15 -> 1508 mg', () => {
  const r = V5.ironDeficitGanzoni({ weightKg: 70, currentHb: 9, targetHb: 15 });
  // 70*(15-9)*2.4 + 500 = 1008 + 500 = 1508
  assert.equal(r.totalDeficitMg, 1508);
  assert.equal(r.ironStoresMg, 500);
});
test('ironDeficitGanzoni: pediatric 20 kg uses weight-based stores', () => {
  const r = V5.ironDeficitGanzoni({ weightKg: 20, currentHb: 9, targetHb: 12 });
  // 20*(12-9)*2.4 + 15*20 = 144 + 300 = 444
  assert.equal(r.ironStoresMg, 300);
  assert.equal(r.totalDeficitMg, 444);
});

// --- T4: PBW + ARDSnet tidal volume --------------------------------------
test('pbwArdsnet: male 175 cm -> ~71.5 kg PBW, Vt 6 mL/kg = 429 mL', () => {
  const r = V5.pbwArdsnet({ heightCm: 175, sex: 'M', mlPerKg: 6 });
  // height_in = 175/2.54 = 68.898, PBW = 50 + 2.3*(68.898-60) = 50 + 20.46 = 70.46
  assert.ok(close(r.pbwKg, 70.5, 0.5));
  assert.ok(Math.abs(r.vtTargetMl - 423) <= 5);
  assert.ok(r.vtRangeMl.low < r.vtTargetMl);
  assert.ok(r.vtRangeMl.high > r.vtTargetMl);
});
test('pbwArdsnet: female 160 cm -> ~52.4 kg PBW', () => {
  const r = V5.pbwArdsnet({ heightCm: 160, sex: 'F', mlPerKg: 6 });
  // 160/2.54 = 62.99, PBW = 45.5 + 2.3*(62.99-60) = 45.5 + 6.88 = 52.38
  assert.ok(close(r.pbwKg, 52.4, 0.5));
});

// --- T5: RSBI ------------------------------------------------------------
test('rsbi: RR 24, Vt 350 -> ~68.6, weaning likely', () => {
  const r = V5.rsbi({ respiratoryRate: 24, tidalVolumeMl: 350 });
  assert.ok(close(r.rsbi, 68.6, 0.5));
  assert.match(r.interpretation, /tolerate weaning/);
});
test('rsbi: high index flags failure', () => {
  const r = V5.rsbi({ respiratoryRate: 30, tidalVolumeMl: 250 });
  assert.ok(r.rsbi >= 105);
  assert.match(r.interpretation, /fail weaning/);
});

// --- T7: Mentzer index ---------------------------------------------------
test('mentzerIndex: MCV 65, RBC 6.0 -> 10.8 favors thalassemia', () => {
  const r = V5.mentzerIndex({ mcvFl: 65, rbcMillionsPerUl: 6.0 });
  assert.ok(close(r.index, 10.8, 0.1));
  assert.match(r.interpretation, /thalassemia/);
});
test('mentzerIndex: MCV 70, RBC 4.0 -> 17.5 favors iron deficiency', () => {
  const r = V5.mentzerIndex({ mcvFl: 70, rbcMillionsPerUl: 4.0 });
  assert.equal(r.index, 17.5);
  assert.match(r.interpretation, /iron-deficiency/);
});

// --- T8: SAAG ------------------------------------------------------------
test('saag: 3.5 - 1.5 = 2.0 portal HTN', () => {
  const r = V5.saag({ serumAlbumin: 3.5, ascitesAlbumin: 1.5 });
  assert.equal(r.saag, 2.0);
  assert.equal(r.classification, 'Portal hypertension');
});
test('saag: 3.0 - 2.5 = 0.5 non-portal', () => {
  const r = V5.saag({ serumAlbumin: 3.0, ascitesAlbumin: 2.5 });
  assert.equal(r.classification, 'Non-portal etiology');
});

// --- T9: R-factor --------------------------------------------------------
test('rFactorLiver: ALT 500 (ULN 40), ALP 100 (ULN 120) -> hepatocellular', () => {
  const r = V5.rFactorLiver({ alt: 500, altUln: 40, alp: 100, alpUln: 120 });
  // (500/40)/(100/120) = 12.5/0.833 = 15.0
  assert.equal(r.pattern, 'Hepatocellular');
});
test('rFactorLiver: ALT 60 (ULN 40), ALP 600 (ULN 120) -> cholestatic', () => {
  const r = V5.rFactorLiver({ alt: 60, altUln: 40, alp: 600, alpUln: 120 });
  // (60/40)/(600/120) = 1.5/5 = 0.3
  assert.equal(r.pattern, 'Cholestatic');
});

// --- T10: KDIGO AKI ------------------------------------------------------
test('kdigoAki: SCr 1.0 -> 1.6 (1.6×) is Stage 1', () => {
  const r = V5.kdigoAki({ baselineCr: 1.0, currentCr: 1.6 });
  assert.equal(r.creatinineStage, 1);
  assert.equal(r.stage, 1);
});
test('kdigoAki: 3.5× baseline is Stage 3', () => {
  const r = V5.kdigoAki({ baselineCr: 1.0, currentCr: 3.5 });
  assert.equal(r.stage, 3);
});
test('kdigoAki: UO < 0.3 mL/kg/h x 24 h is Stage 3 by UO alone', () => {
  const r = V5.kdigoAki({
    baselineCr: 1.0, currentCr: 1.0,
    uoMlPerKgPerHour: 0.2, uoDurationHours: 24,
  });
  assert.equal(r.stage, 3);
  assert.equal(r.urineOutputStage, 3);
});
test('kdigoAki: RRT initiation forces Stage 3', () => {
  const r = V5.kdigoAki({ baselineCr: 1.0, currentCr: 1.5, rrtInitiated: true });
  assert.equal(r.stage, 3);
});

// --- T11: Modified Sgarbossa ---------------------------------------------
test('modifiedSgarbossa: any single criterion positive -> positive', () => {
  assert.equal(V5.modifiedSgarbossa({ concordantElevation: true }).positive, true);
  assert.equal(V5.modifiedSgarbossa({ concordantDepressionV1V3: true }).positive, true);
  assert.equal(V5.modifiedSgarbossa({ stToSRatioBelowMinus025: true }).positive, true);
});
test('modifiedSgarbossa: all negative -> negative', () => {
  assert.equal(V5.modifiedSgarbossa({}).positive, false);
});

// --- T12: RCRI -----------------------------------------------------------
test('rcri: 0 factors -> 0.4%', () => {
  assert.equal(V5.rcri({}).majorCardiacEventRiskPct, 0.4);
});
test('rcri: 2 factors -> 6.6% (Lee 1999 Class III)', () => {
  const r = V5.rcri({ ischemicHeartDisease: true, congestiveHeartFailure: true });
  assert.equal(r.count, 2);
  assert.equal(r.majorCardiacEventRiskPct, 6.6);
});
test('rcri: 3+ factors -> >=11% (Lee 1999 Class IV)', () => {
  const r = V5.rcri({
    highRiskSurgery: true, ischemicHeartDisease: true,
    congestiveHeartFailure: true, insulinDependentDm: true,
  });
  assert.equal(r.count, 4);
  assert.equal(r.majorCardiacEventRiskPct, 11.0);
  assert.match(r.riskBand, /Class IV/);
});

// --- T13: PEWS -----------------------------------------------------------
test('pews: 0/0/0 = 0 low concern', () => {
  const r = V5.pews({ behaviorScore: 0, cardiovascularScore: 0, respiratoryScore: 0 });
  assert.equal(r.total, 0);
  assert.match(r.band, /Low concern/);
});
test('pews: 2/2/1 = 5 escalate', () => {
  const r = V5.pews({ behaviorScore: 2, cardiovascularScore: 2, respiratoryScore: 1 });
  assert.equal(r.total, 5);
  assert.match(r.band, /Escalate/);
});
test('pews: 3/3/3 = 9 high concern', () => {
  const r = V5.pews({ behaviorScore: 3, cardiovascularScore: 3, respiratoryScore: 3 });
  assert.equal(r.total, 9);
  assert.match(r.band, /High concern/);
});
test('pews: rejects non-integer', () => {
  assert.throws(() => V5.pews({ behaviorScore: 1.5, cardiovascularScore: 0, respiratoryScore: 0 }));
});

// --- T14: E/M time selector ----------------------------------------------
test('emTimeSelector: AMA 2021 new-patient bands (15/30/45/60)', () => {
  assert.equal(Code.emTimeSelector({ totalMinutes: 15, encounterType: 'new' }).code, '99202');
  assert.equal(Code.emTimeSelector({ totalMinutes: 29, encounterType: 'new' }).code, '99202');
  assert.equal(Code.emTimeSelector({ totalMinutes: 30, encounterType: 'new' }).code, '99203');
  assert.equal(Code.emTimeSelector({ totalMinutes: 45, encounterType: 'new' }).code, '99204');
  assert.equal(Code.emTimeSelector({ totalMinutes: 60, encounterType: 'new' }).code, '99205');
});
test('emTimeSelector: new <15 min -> null (under floor)', () => {
  const r = Code.emTimeSelector({ totalMinutes: 10, encounterType: 'new' });
  assert.equal(r.code, null);
  assert.equal(r.prolongedUnits, 0);
});
test('emTimeSelector: AMA 2021 established-patient bands (10/20/30/40)', () => {
  assert.equal(Code.emTimeSelector({ totalMinutes: 10, encounterType: 'established' }).code, '99212');
  assert.equal(Code.emTimeSelector({ totalMinutes: 20, encounterType: 'established' }).code, '99213');
  assert.equal(Code.emTimeSelector({ totalMinutes: 30, encounterType: 'established' }).code, '99214');
  assert.equal(Code.emTimeSelector({ totalMinutes: 40, encounterType: 'established' }).code, '99215');
});
test('emTimeSelector: established 55 -> 99215 + 1 prolonged unit (99417)', () => {
  const r = Code.emTimeSelector({ totalMinutes: 55, encounterType: 'established' });
  assert.equal(r.code, '99215');
  assert.equal(r.prolongedUnits, 1);
  assert.equal(r.prolongedCode, '99417');
});
test('emTimeSelector: new 75 min -> 99205 + 1 prolonged unit', () => {
  const r = Code.emTimeSelector({ totalMinutes: 75, encounterType: 'new' });
  assert.equal(r.code, '99205');
  assert.equal(r.prolongedUnits, 1);
});
test('emTimeSelector: rejects invalid type', () => {
  assert.throws(() => Code.emTimeSelector({ totalMinutes: 30, encounterType: 'consult' }));
});

// --- T15: NDC converter --------------------------------------------------
test('ndcConvert: 4-4-2 -> billing 11', () => {
  const r = Code.ndcConvert('1234-5678-90');
  assert.equal(r.billing11, '01234-5678-90');
  assert.equal(r.fda10, '1234-5678-90');
  assert.equal(r.source, '4-4-2');
});
test('ndcConvert: 5-3-2 -> billing 11 with leading 0 in product', () => {
  const r = Code.ndcConvert('12345-678-90');
  assert.equal(r.billing11, '12345-0678-90');
  assert.equal(r.source, '5-3-2');
});
test('ndcConvert: 5-4-1 -> billing 11 with leading 0 in package', () => {
  const r = Code.ndcConvert('12345-6789-0');
  assert.equal(r.billing11, '12345-6789-00');
  assert.equal(r.source, '5-4-1');
});
test('ndcConvert: 11-digit bare passes through', () => {
  const r = Code.ndcConvert('12345678901');
  assert.equal(r.billing11, '12345-6789-01');
});
test('ndcConvert: 5-4-2 with leading 0 in labeler enumerates candidate(s)', () => {
  // 01234-5678-90 could have originated from 4-4-2 (1234-5678-90); that
  // is the only segment with a leading zero, so a unique fda10 is returned.
  const r = Code.ndcConvert('01234-5678-90');
  assert.equal(r.source, '5-4-2');
  assert.equal(r.fda10, '1234-5678-90');
  assert.equal(r.fda10Candidates.length, 1);
});
test('ndcConvert: 5-4-2 with no leading zeros returns no fda10 candidates', () => {
  const r = Code.ndcConvert('12345-6789-12');
  assert.equal(r.source, '5-4-2');
  assert.equal(r.fda10, null);
  assert.equal(r.fda10Candidates.length, 0);
});
test('ndcConvert: 5-4-2 with multiple leading zeros enumerates all candidates', () => {
  // 01234-0567-89 has leading 0 in labeler AND product -> 2 candidates.
  const r = Code.ndcConvert('01234-0567-89');
  assert.equal(r.source, '5-4-2');
  assert.equal(r.fda10Candidates.length, 2);
  assert.equal(r.fda10, null); // ambiguous; do not pick one
});
test('ndcConvert: rejects bare 10-digit (ambiguous)', () => {
  assert.throws(() => Code.ndcConvert('1234567890'));
});
test('ndcConvert: rejects bad lengths', () => {
  assert.throws(() => Code.ndcConvert('123'));
});

// --- T16: AVPU <-> GCS ---------------------------------------------------
test('avpuToGcs: A -> 15', () => {
  const r = V5.avpuToGcs('A');
  assert.equal(r.typical, 15);
});
test('avpuToGcs: V -> 13', () => {
  assert.equal(V5.avpuToGcs('V').typical, 13);
});
test('avpuToGcs: P -> 8', () => {
  assert.equal(V5.avpuToGcs('P').typical, 8);
});
test('avpuToGcs: U -> 3', () => {
  assert.equal(V5.avpuToGcs('U').typical, 3);
});
test('avpuToGcs: lowercase normalized', () => {
  assert.equal(V5.avpuToGcs('a').level, 'A');
});
test('avpuToGcs: rejects invalid', () => {
  assert.throws(() => V5.avpuToGcs('X'));
});

// --- T17: Albumin-corrected anion gap (Figge) ----------------------------
test('correctedAnionGap: normal albumin -> measured == corrected', () => {
  const r = V5.correctedAnionGap({ na: 140, cl: 104, hco3: 24, albuminGdl: 4.0 });
  assert.equal(r.measuredAg, 12);
  assert.equal(r.correctedAg, 12);
  assert.match(r.band, /Within reference/);
});
test('correctedAnionGap: hypoalbuminemia unmasks high AG', () => {
  // Measured AG 10 looks normal, but with albumin 2.0 the corrected AG = 15.
  const r = V5.correctedAnionGap({ na: 140, cl: 106, hco3: 24, albuminGdl: 2.0 });
  assert.equal(r.measuredAg, 10);
  assert.equal(r.correctedAg, 15);
  assert.match(r.band, /Elevated/);
});
test('correctedAnionGap: K-included variant uses 12-16 reference', () => {
  const r = V5.correctedAnionGap({ na: 140, k: 4, cl: 104, hco3: 24, albuminGdl: 4.0, includePotassium: true });
  assert.equal(r.measuredAg, 16);
  assert.equal(r.referenceLow, 12);
  assert.equal(r.referenceHigh, 16);
});
test('correctedAnionGap: rejects out-of-range inputs', () => {
  assert.throws(() => V5.correctedAnionGap({ na: 140, cl: 104, hco3: 24, albuminGdl: 0 }));
  // spec-v1068: this had `na` twice and the later one won, so the assertion was
  // always about a non-numeric sodium. Written as it actually behaves.
  assert.throws(() => V5.correctedAnionGap({ na: 'high', cl: 104, hco3: 24, albuminGdl: 4.0, k: 4, includePotassium: true }));
});
test('correctedAnionGap: requires K when includePotassium=true', () => {
  assert.throws(() => V5.correctedAnionGap({ na: 140, cl: 104, hco3: 24, albuminGdl: 4.0, includePotassium: true }), /k required/);
});

// --- T20: ABCD-squared TIA risk score ------------------------------------
test('abcd2: 70yo with weakness, BP 150/90, 90 min, diabetic -> 7 (High)', () => {
  const r = V5.abcd2({ age: 70, sbp: 150, dbp: 90, clinicalFeatures: 'weakness', durationMinutes: 90, diabetes: true });
  assert.equal(r.total, 7);
  assert.equal(r.band, 'High risk');
  assert.match(r.interpretation, /High risk/);
});
test('abcd2: 50yo with speech, BP 120/80, 5 min, no diabetes -> 1 (Low)', () => {
  const r = V5.abcd2({ age: 50, sbp: 120, dbp: 80, clinicalFeatures: 'speech', durationMinutes: 5, diabetes: false });
  assert.equal(r.total, 1);
  assert.equal(r.band, 'Low risk');
});
test('abcd2: borderline 4 -> Moderate', () => {
  const r = V5.abcd2({ age: 65, sbp: 140, dbp: 80, clinicalFeatures: 'speech', durationMinutes: 30, diabetes: false });
  // age >= 60 (1) + sbp >= 140 (1) + speech (1) + 10-59 min (1) = 4
  assert.equal(r.total, 4);
  assert.equal(r.band, 'Moderate risk');
});
test('abcd2: rejects bad clinicalFeatures', () => {
  assert.throws(() => V5.abcd2({ age: 60, sbp: 120, dbp: 80, clinicalFeatures: 'foo', durationMinutes: 30, diabetes: false }));
});
test('abcd2: cites Johnston 2007', () => {
  const r = V5.abcd2({ age: 60, sbp: 120, dbp: 80, clinicalFeatures: 'other', durationMinutes: 5, diabetes: false });
  assert.match(r.citation, /Johnston/);
});

// spec-v1158: two defects on kdigoAki's urine-output side, both found by the
// prefilled-default probe flagging `anuria` as a numeric input opening at 0.
test('kdigoAki: anuria for 12 h or more is Stage 3 on its own', () => {
  // The defect, stated: the anuria test sat inside a gate requiring the mL/kg/h
  // figure and its duration, so 14 hours of documented anuria with a normal
  // creatinine read "Does not meet KDIGO AKI criteria".
  const anuric = V5.kdigoAki({ baselineCr: 1.0, currentCr: 1.0, anuriaHours: 14 });
  assert.equal(anuric.urineOutputStage, 3);
  assert.equal(anuric.stage, 3);
  assert.equal(anuric.interpretation, 'KDIGO AKI Stage 3.');
  // The boundary is 12 h, and below it the lower bands still need the figure.
  const twelve = V5.kdigoAki({ baselineCr: 1.0, currentCr: 1.0, anuriaHours: 12 });
  assert.equal(twelve.stage, 3);
  const short = V5.kdigoAki({ baselineCr: 1.0, currentCr: 1.0, anuriaHours: 4 });
  assert.equal(short.urineOutputStage, null);
  assert.equal(short.urineOutputAssessed, false);
  assert.match(short.interpretation, /4 h of anuria is short of the 12 h/);
  assert.match(short.interpretation, /cannot yet rule AKI out/);
});

test('kdigoAki: a urine output nobody measured is not a sub-stage of 0', () => {
  // The defect, stated: with neither urine-output field given, the sub-stage was
  // 0 -- indistinguishable from a normal output -- and the tile ruled AKI out.
  const none = V5.kdigoAki({ baselineCr: 1.0, currentCr: 1.1 });
  assert.equal(none.urineOutputStage, null);
  assert.equal(none.urineOutputAssessed, false);
  assert.notEqual(none.interpretation, 'Does not meet KDIGO AKI criteria.');
  assert.match(none.interpretation, /urine output has not been assessed/);
  assert.match(none.interpretation, /cannot yet rule AKI out/);

  // A creatinine that already rules in keeps its stage and says what is missing.
  const crOnly = V5.kdigoAki({ baselineCr: 1.0, currentCr: 3.5 });
  assert.equal(crOnly.stage, 3);
  assert.match(crOnly.interpretation, /rests on the creatinine alone and can only rise/);

  // A urine output that WAS measured and is normal rules out, as before.
  const measured = V5.kdigoAki({ baselineCr: 1.0, currentCr: 1.0, uoMlPerKgPerHour: 1.2, uoDurationHours: 24 });
  assert.equal(measured.urineOutputStage, 0);
  assert.equal(measured.urineOutputAssessed, true);
  assert.equal(measured.interpretation, 'Does not meet KDIGO AKI criteria.');

  // And the KDIGO urine-output bands are unchanged.
  assert.equal(V5.kdigoAki({ baselineCr: 1, currentCr: 1, uoMlPerKgPerHour: 0.4, uoDurationHours: 7 }).stage, 1);
  assert.equal(V5.kdigoAki({ baselineCr: 1, currentCr: 1, uoMlPerKgPerHour: 0.4, uoDurationHours: 14 }).stage, 2);
  assert.equal(V5.kdigoAki({ baselineCr: 1, currentCr: 1, uoMlPerKgPerHour: 0.2, uoDurationHours: 26 }).stage, 3);
});

// spec-v1753: an envelope lib/bounds.js already declares; the tool refused ten times the ceiling but answered just past it.
test('spec-v1753: rFactorLiver refuses an ALT past the 30,000 U/L envelope', () => {
  assert.throws(() => V5.rFactorLiver({ alt: 45000, altUln: 40, alp: 100, alpUln: 120 }), (e) => e instanceof RangeError && /ALT/.test(e.message));
  assert.equal(V5.rFactorLiver({ alt: 30000, altUln: 40, alp: 100, alpUln: 120 }).pattern, 'Hepatocellular');
  assert.deepEqual(V5.rFactorLiver({ alt: 500, altUln: 40, alp: 100, alpUln: 120 }), { rFactor: 15, pattern: 'Hepatocellular' });
});

// spec-v2013: CMS MLN006764 (May 2026), Table 3: Medicare reports prolonged office time with G2212, from 89 minutes
// after 99205 and 69 after 99215. The selector named only 99417, which Medicare does not take.
test('emTimeSelector: names the Medicare G2212 units beside 99417', () => {
  const est = Code.emTimeSelector({ totalMinutes: 70, encounterType: 'established' });
  assert.equal(est.prolongedUnits, 2);            // 99417 from 55
  assert.equal(est.medicareProlongedUnits, 1);    // G2212 69-83
  assert.equal(Code.emTimeSelector({ totalMinutes: 68, encounterType: 'established' }).medicareProlongedUnits, 0);
  assert.equal(Code.emTimeSelector({ totalMinutes: 104, encounterType: 'new' }).medicareProlongedUnits, 2);
  assert.equal(Code.emTimeSelector({ totalMinutes: 103, encounterType: 'new' }).medicareProlongedUnits, 1);
});

// spec-v2037: each tile graded the unrounded value but printed it at one decimal, so the shown number sat on the
// other side of the cut-off from the words beside it; and SAAG's subtraction noise put an exact 1.1 under the cut.
test('spec-v2037: SAAG exactly 1.1 by subtraction noise is portal hypertension', () => {
  // 2.9 - 1.8 is 1.0999999999999999 in floating point; Runyon 1992 reads >= 1.1 g/dL as high gradient.
  assert.equal(V5.saag({ serumAlbumin: 2.9, ascitesAlbumin: 1.8 }).classification, 'Portal hypertension');
  assert.equal(V5.saag({ serumAlbumin: 4.1, ascitesAlbumin: 3.0 }).classification, 'Portal hypertension');
});
test('spec-v2037: SAAG just under 1.1 does not print 1.1', () => {
  const r = V5.saag({ serumAlbumin: 3.55, ascitesAlbumin: 2.46 });
  assert.equal(r.classification, 'Non-portal etiology');
  assert.equal(r.saag, 1.09);
});
test('spec-v2037: Mentzer 12.96 does not print 13.0 beside "favors thalassemia"', () => {
  const r = V5.mentzerIndex({ mcvFl: 64.8, rbcMillionsPerUl: 5 });
  assert.match(r.interpretation, /thalassemia/);
  assert.equal(r.index, 12.96);
});
test('spec-v2037: R-factor 4.96 does not print 5.0 beside "Mixed"; 2.04 not 2.0 beside "Mixed"', () => {
  const a = V5.rFactorLiver({ alt: 198.4, altUln: 40, alp: 120, alpUln: 120 });
  assert.equal(a.pattern, 'Mixed');
  assert.equal(a.rFactor, 4.96);
  const b = V5.rFactorLiver({ alt: 81.6, altUln: 40, alp: 120, alpUln: 120 });
  assert.equal(b.pattern, 'Mixed');
  assert.equal(b.rFactor, 2.04);
});
test('spec-v2037: an exact R of 5 by floating point is hepatocellular (CIOMS R >= 5)', () => {
  // (112 / 40) / (70 / 125) is 4.999999999999999 in floating point.
  assert.equal(V5.rFactorLiver({ alt: 112, altUln: 40, alp: 70, alpUln: 125 }).pattern, 'Hepatocellular');
});
test('spec-v2037: an exact Mentzer 13 by floating point is indeterminate', () => {
  // 67.6 / 5.2 is 12.999999999999998 and 68.9 / 5.3 is 13.000000000000002.
  assert.equal(V5.mentzerIndex({ mcvFl: 67.6, rbcMillionsPerUl: 5.2 }).interpretation, 'Indeterminate.');
  assert.equal(V5.mentzerIndex({ mcvFl: 68.9, rbcMillionsPerUl: 5.3 }).interpretation, 'Indeterminate.');
});
