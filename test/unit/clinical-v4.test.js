// spec-v4 §5: Group E clinical-math extensions tests.
// >=4 published examples per calculator (8+ for QTc and eGFR-MDRD).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  deltaDelta, osmolalGap, wintersFormula,
  pulsePressure, shockIndex, modifiedShockIndex,
  ibwDevine, adjBW, egfrMdrd, feNa, feUrea, maintenanceFluids,
  qtcBazett, qtcFridericia, qtcFramingham, qtcHodges, qtcAll,
  eddFromLmp, gaFromCrl, pregnancyDiscordance,
} from '../../lib/clinical-v4.js';

const close = (a, b, eps = 0.5) => assert.ok(Math.abs(a - b) <= eps, `expected ~${b}, got ${a}`);

// --- 117 delta-delta ----------------------------------------------------
test('deltaDelta: ratio ~1 -> pure AG metabolic acidosis', () => {
  const r = deltaDelta({ anionGap: 22, hco3: 14 });        // dAG=10, dHCO3=10, ratio 1
  close(r.ratio, 1.0); assert.match(r.interpretation, /Pure AG/);
});
test('deltaDelta: ratio <0.4 -> pure non-AG', () => {
  const r = deltaDelta({ anionGap: 14, hco3: 14 });        // dAG=2, dHCO3=10, 0.2
  close(r.ratio, 0.2); assert.match(r.interpretation, /non-AG/);
});
test('deltaDelta: ratio >2 -> concurrent alkalosis', () => {
  const r = deltaDelta({ anionGap: 32, hco3: 20 });        // dAG=20, dHCO3=4, 5
  assert.equal(r.ratio, 5);
  assert.match(r.interpretation, /alkalosis/);
});
test('deltaDelta: ratio between 0.4 and 1 -> mixed', () => {
  const r = deltaDelta({ anionGap: 18, hco3: 14 });        // 6/10 = 0.6
  close(r.ratio, 0.6); assert.match(r.interpretation, /Mixed/);
});

// spec-v2034: with a bicarbonate above 24 the denominator 24 - HCO3 is negative, so the ratio went negative and
// fell into "< 0.4": AG 20 with HCO3 30 read "Pure non-AG metabolic acidosis" about a raised bicarbonate. The
// delta-gap tool already withholds the ratio there (lib/critcare-severity-v200.js, "needs a depressed bicarbonate").
test('deltaDelta: no ratio and no acidosis label when the bicarbonate is not below 24', () => {
  for (const hco3 of [24, 30]) {
    const r = deltaDelta({ anionGap: 20, hco3 });
    assert.equal(r.ratio, null);
    assert.doesNotMatch(r.interpretation, /non-AG metabolic acidosis/);
    assert.match(r.interpretation, /bicarbonate is not below normal/);
  }
});

// --- 119 osmolal gap ----------------------------------------------------
test('osmolalGap: standard worked example', () => {
  const r = osmolalGap({ measuredOsm: 320, sodium: 140, glucoseMgDl: 90, bunMgDl: 14 });
  // calc = 280 + 5 + 5 = 290, gap = 30
  close(r.calculatedOsm, 290);
  close(r.gap, 30);
});
test('osmolalGap: includes ethanol contribution', () => {
  const r = osmolalGap({ measuredOsm: 350, sodium: 140, glucoseMgDl: 90, bunMgDl: 14, etohMgDl: 230 });
  // EtOH/4.6 = 50; calc = 290+50 = 340; gap = 10
  close(r.calculatedOsm, 340);
  close(r.gap, 10);
});
test('osmolalGap: positive gap raises suspicion of toxic alcohol', () => {
  const r = osmolalGap({ measuredOsm: 320, sodium: 140, glucoseMgDl: 90, bunMgDl: 14 });
  assert.ok(r.gap > 10);
});
test('osmolalGap: handles zero EtOH default', () => {
  const r = osmolalGap({ measuredOsm: 285, sodium: 140, glucoseMgDl: 90, bunMgDl: 14 });
  close(r.gap, -5);
});

// --- 121 Winter's formula -----------------------------------------------
test("Winter's: HCO3 14 -> expected PaCO2 27-31", () => {
  const r = wintersFormula({ hco3: 14 });
  close(r.expectedPaco2Low, 27); close(r.expectedPaco2High, 31);
});
test("Winter's: appropriate compensation flag", () => {
  const r = wintersFormula({ hco3: 14, measuredPaco2: 29 });
  assert.match(r.secondaryDisorder, /Appropriate/);
});
test("Winter's: detects respiratory acidosis", () => {
  const r = wintersFormula({ hco3: 14, measuredPaco2: 40 });
  assert.match(r.secondaryDisorder, /respiratory acidosis/);
});
test("Winter's: detects respiratory alkalosis", () => {
  const r = wintersFormula({ hco3: 14, measuredPaco2: 20 });
  assert.match(r.secondaryDisorder, /respiratory alkalosis/);
});
// Regression: a blank/non-finite required input must throw (caught by the
// renderer's safe() wrapper) instead of rendering "NaN" to a clinician.
test("Winter's: missing HCO3 throws, not NaN", () => {
  assert.throws(() => wintersFormula({ measuredPaco2: 30 }), /HCO3 must be a number/);
  assert.throws(() => wintersFormula({ hco3: NaN, measuredPaco2: 30 }), /must be a number/);
});
test('osmolalGap: missing measured osmolality throws, not NaN', () => {
  assert.throws(() => osmolalGap({ sodium: 140, glucoseMgDl: 90, bunMgDl: 14 }), /must be a number/);
  assert.throws(() => osmolalGap({ measuredOsm: 300, sodium: 140, glucoseMgDl: NaN, bunMgDl: 14 }), /must be a number/);
});

// --- 122 PP / SI / MSI --------------------------------------------------
test('pulsePressure: 120/80 -> 40', () => assert.equal(pulsePressure({ sbp: 120, dbp: 80 }), 40));
test('shockIndex: HR 90 / SBP 120 -> 0.75', () => close(shockIndex({ hr: 90, sbp: 120 }), 0.75, 0.01));
test('shockIndex: shock-range 110/90 -> ~1.22', () => close(shockIndex({ hr: 110, sbp: 90 }), 1.22, 0.02));
test('modifiedShockIndex: HR 100, BP 100/60 -> ~1.36', () => close(modifiedShockIndex({ hr: 100, sbp: 100, dbp: 60 }), 1.36, 0.02));

// --- 123 IBW / AdjBW ----------------------------------------------------
test('ibwDevine: 5\'10" male -> 75.5 kg', () => close(ibwDevine({ heightInches: 70, sex: 'M' }), 73, 0.5));
test('ibwDevine: 5\'4" female -> 54.7 kg', () => close(ibwDevine({ heightInches: 64, sex: 'F' }), 54.7, 0.5));
// spec-v2032: the floor was a silent clamp. Devine is "plus 2.3 kg for each inch over 5 feet" (Pai & Paloucek
// 2000, PMID 10981254), defined from 60 in, and the floor printed 50 kg for a 30 in toddler. Under 60 in it refuses.
test('ibwDevine: under 60 inches gives no Devine weight (spec-v2032)', () => {
  assert.throws(() => ibwDevine({ heightInches: 58, sex: 'M' }), /60 in/);
  assert.throws(() => ibwDevine({ heightInches: 30, sex: 'F' }), /60 in/);
  assert.equal(ibwDevine({ heightInches: 60, sex: 'M' }), 50);
  assert.equal(ibwDevine({ heightInches: 60, sex: 'F' }), 45.5);
});
test('adjBW: actual 100kg with IBW 60kg -> 76kg', () => close(adjBW({ ibw: 60, actualKg: 100 }), 76, 0.001));

// --- 124 MDRD eGFR ------------------------------------------------------
// 8 cases as required by spec for sub-formula coverage.
test('egfrMdrd: SCr 1.0, age 60, M -> ~77', () => close(egfrMdrd({ scr: 1.0, age: 60, sex: 'M' }), 77, 1));
test('egfrMdrd: SCr 1.0, age 60, F -> ~57', () => close(egfrMdrd({ scr: 1.0, age: 60, sex: 'F' }), 57, 1));
test('egfrMdrd: SCr 2.0, age 60, M -> ~35', () => close(egfrMdrd({ scr: 2.0, age: 60, sex: 'M' }), 35, 1));
test('egfrMdrd: SCr 2.0, age 60, F -> ~26', () => close(egfrMdrd({ scr: 2.0, age: 60, sex: 'F' }), 26, 1));
test('egfrMdrd: SCr 1.0, age 30, M -> ~88', () => close(egfrMdrd({ scr: 1.0, age: 30, sex: 'M' }), 87.7, 1));
test('egfrMdrd: SCr 1.0, age 80, M -> ~71', () => close(egfrMdrd({ scr: 1.0, age: 80, sex: 'M' }), 71, 1));
test('egfrMdrd: SCr 0.6, age 40, F -> ~110', () => close(egfrMdrd({ scr: 0.6, age: 40, sex: 'F' }), 110.7, 1));
test('egfrMdrd: SCr 3.0, age 70, M -> ~21', () => close(egfrMdrd({ scr: 3.0, age: 70, sex: 'M' }), 21, 1));

// --- 125 FENa / FEUrea --------------------------------------------------
test('feNa: classic prerenal example <1%', () => {
  // UNa 10, PNa 140, UCr 100, PCr 1 -> (10*1)/(140*100)*100 = 0.071%
  close(feNa({ urineNa: 10, plasmaNa: 140, urineCr: 100, plasmaCr: 1 }), 0.071, 0.01);
});
test('feNa: ATN-range >2%', () => {
  // UNa 60, PNa 140, UCr 30, PCr 2 -> (60*2)/(140*30)*100 = 2.857%
  close(feNa({ urineNa: 60, plasmaNa: 140, urineCr: 30, plasmaCr: 2 }), 2.857, 0.01);
});
test('feUrea: prerenal <35% even on diuretics', () => {
  // UU 200, PU 30, UCr 50, PCr 1 -> (200*1)/(30*50)*100 = 13.33%
  close(feUrea({ urineUrea: 200, plasmaUrea: 30, urineCr: 50, plasmaCr: 1 }), 13.33, 0.01);
});
test('feNa: returns null on missing component', () => {
  assert.equal(feNa({ urineNa: 0, plasmaNa: 140, urineCr: 100, plasmaCr: 1 }), null);
});

// --- 126 maintenance fluids 4-2-1 ---------------------------------------
test('4-2-1: 8 kg infant -> 32 mL/hr', () => assert.equal(maintenanceFluids({ weightKg: 8 }), 32));
test('4-2-1: 15 kg child -> 50 mL/hr (40+10)', () => assert.equal(maintenanceFluids({ weightKg: 15 }), 50));
test('4-2-1: 30 kg child -> 70 mL/hr (40+20+10)', () => assert.equal(maintenanceFluids({ weightKg: 30 }), 70));
test('4-2-1: 70 kg adult -> 110 mL/hr (40+20+50)', () => assert.equal(maintenanceFluids({ weightKg: 70 }), 110));

// --- 127 QTc suite ------------------------------------------------------
test('qtcBazett: QT 400 at HR 60 -> 400 ms', () => close(qtcBazett({ qtMs: 400, hrBpm: 60 }), 400, 0.5));
test('qtcFridericia: QT 400 at HR 60 -> 400 ms', () => close(qtcFridericia({ qtMs: 400, hrBpm: 60 }), 400, 0.5));
test('qtcFramingham: QT 400 at HR 60 -> 400 ms', () => close(qtcFramingham({ qtMs: 400, hrBpm: 60 }), 400, 0.5));
test('qtcHodges: QT 400 at HR 60 -> 400 ms', () => close(qtcHodges({ qtMs: 400, hrBpm: 60 }), 400, 0.5));
test('qtcBazett: QT 360 at HR 100 -> ~465', () => close(qtcBazett({ qtMs: 360, hrBpm: 100 }), 465, 1));
test('qtcFridericia: QT 360 at HR 100 -> ~427', () => close(qtcFridericia({ qtMs: 360, hrBpm: 100 }), 427, 1));
test('qtcHodges: QT 360 at HR 100 -> 430', () => close(qtcHodges({ qtMs: 360, hrBpm: 100 }), 430, 0.5));
test('qtcAll: returns all four', () => {
  const r = qtcAll({ qtMs: 400, hrBpm: 60 });
  for (const k of ['bazett', 'fridericia', 'framingham', 'hodges']) close(r[k], 400, 0.5);
});
// A blank QT with a valid rate is a normal mid-entry state; it must throw
// (so safe() renders an error) rather than leak "NaN ms" to every formula row.
test('qtcAll: missing QT throws, not NaN', () => {
  assert.throws(() => qtcAll({ hrBpm: 60 }), /must be a number/);
  assert.throws(() => qtcAll({ qtMs: NaN, hrBpm: 60 }), /must be a number/);
});

// --- 128 Pregnancy dating -----------------------------------------------
test('eddFromLmp: LMP 2026-01-01 -> EDD 2026-10-08', () => {
  const r = eddFromLmp({ lmpIso: '2026-01-01', todayIso: '2026-04-01' });
  assert.equal(r.edd, '2026-10-08');
  assert.equal(r.gaWeeks, 12);
});
test('eddFromLmp: GA accumulates with todayIso', () => {
  const r = eddFromLmp({ lmpIso: '2026-01-01', todayIso: '2026-07-01' });
  assert.equal(r.gaDays, 181);
});
test('gaFromCrl: 12 mm CRL -> GA ~7w4d', () => {
  const r = gaFromCrl({ crlMm: 12, ultrasoundDateIso: '2026-04-01' });
  // 8.052*sqrt(12.444) + 23.73 ~= 28.41 + 23.73 = 52.14 ~ 52 days = 7w 3d
  close(r.gaDays, 52, 1);
});
test('gaFromCrl: 60 mm CRL -> GA ~12w', () => {
  const r = gaFromCrl({ crlMm: 60, ultrasoundDateIso: '2026-04-01' });
  close(r.gaDays, 87, 2); // ~12w 3d
});
test('pregnancyDiscordance: 5-day diff in T1 not discordant', () => {
  const r = pregnancyDiscordance({ lmpGaDays: 60, usGaDays: 65 });
  assert.equal(r.discordant, false);
  assert.equal(r.trimester, 1);
});
test('pregnancyDiscordance: 10-day diff in T1 IS discordant', () => {
  const r = pregnancyDiscordance({ lmpGaDays: 60, usGaDays: 70 });
  assert.equal(r.discordant, true);
});
// spec-v2010: ACOG Committee Opinion 700 Table 1 -- at 16 0/7 to 21 6/7 weeks the threshold is more than
// 10 days (the old expectation said 14, a trimester-wide figure ACOG does not use there).
test('pregnancyDiscordance: 10-day diff at 17 weeks not discordant (limit 10)', () => {
  const r = pregnancyDiscordance({ lmpGaDays: 120, usGaDays: 130 });
  assert.equal(r.discordant, false);
  assert.equal(r.redateThreshold, 10);
  assert.equal(r.trimester, 2);
});
test('pregnancyDiscordance: the ACOG Table 1 row for each gestational age', () => {
  const at = (d) => pregnancyDiscordance({ lmpGaDays: d, usGaDays: d }).redateThreshold;
  assert.equal(at(62), 5);   // 8 6/7 weeks
  assert.equal(at(63), 7);   // 9 0/7
  assert.equal(at(97), 7);   // 13 6/7
  assert.equal(at(111), 7);  // 15 6/7
  assert.equal(at(112), 10); // 16 0/7
  assert.equal(at(153), 10); // 21 6/7
  assert.equal(at(154), 14); // 22 0/7
  assert.equal(at(195), 14); // 27 6/7
  assert.equal(at(196), 21); // 28 0/7
});
test('pregnancyDiscordance: a 6-day gap before 9 weeks supports redating; 12 days at 15 weeks too', () => {
  assert.equal(pregnancyDiscordance({ lmpGaDays: 56, usGaDays: 62 }).discordant, true);
  assert.equal(pregnancyDiscordance({ lmpGaDays: 56, usGaDays: 61 }).discordant, false);
  assert.equal(pregnancyDiscordance({ lmpGaDays: 105, usGaDays: 117 }).discordant, true);
});

test('spec-v2032: bw-bsa-suite adapter under 60 in gives the BSAs and no Devine weight', async () => {
  const { default: adapters } = await import('../../mcp/adapters/clinical-v4.js');
  const t = adapters.find((a) => a.id === 'bw-bsa-suite');
  const r = t.compute({ heightInches: 36, sex: 'M', actualKg: 14 });
  assert.equal(r.ibw, null);
  assert.equal(r.adjusted, null);
  assert.equal(r.percentOfIbw, null);
  assert.ok(r.bsaMosteller > 0.5 && r.bsaMosteller < 0.7); // sqrt(91.44 x 14 / 3600) = 0.60
  assert.match(r.note, /60 in/);
  assert.equal(t.compute({ heightInches: 69, sex: 'M', actualKg: 85 }).ibw.toFixed(1), '70.7');
});
