// spec-v4 §7 step v4.8 (waves 3-4): >=5 cases per score covering each band.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  centor, mcisaac, caprini, bishop, alvarado, pediatricAppendicitis,
  miniCog,
  PHQ9_CONFIG, GAD7_CONFIG, AUDITC_CONFIG, CAGE_CONFIG, EPDS_CONFIG,
} from '../../lib/scoring-v4.js';
import { scoreScreener, bandFor } from '../../lib/screener.js';

// --- 146 Centor / McIsaac ---------------------------------------------
test('centor: 0 -> Low', () => assert.match(centor({}).band, /Low/));
test('centor: 2 -> Moderate', () => {
  const r = centor({ tonsillarExudate: true, feverHistory: true });
  assert.equal(r.score, 2); assert.match(r.band, /Moderate/);
});
test('centor: 4 -> High', () => {
  const r = centor({ tonsillarExudate: true, tenderAnteriorAdenopathy: true,
    feverHistory: true, absenceOfCough: true });
  assert.equal(r.score, 4); assert.match(r.band, /High/);
});
test('mcisaac: child age 5 adds +1 (3 -> 4)', () => {
  const r = mcisaac({ tonsillarExudate: true, tenderAnteriorAdenopathy: true,
    feverHistory: true, absenceOfCough: false, ageYears: 5 });
  assert.equal(r.ageModifier, 1); assert.equal(r.score, 4);
});
test('mcisaac: age 60 subtracts -1 (3 -> 2)', () => {
  const r = mcisaac({ tonsillarExudate: true, tenderAnteriorAdenopathy: true,
    feverHistory: true, absenceOfCough: false, ageYears: 60 });
  assert.equal(r.ageModifier, -1); assert.equal(r.score, 2);
});
test('mcisaac: age 30 modifier 0', () => {
  const r = mcisaac({ tonsillarExudate: true, ageYears: 30 });
  assert.equal(r.ageModifier, 0);
});

// --- 147 Caprini -------------------------------------------------------
test('caprini: empty -> Very low', () => assert.match(caprini({ items: [] }).band, /Very low/));
test('caprini: 2 pts -> Low', () => assert.match(caprini({ items: [{ points: 1 }, { points: 1 }] }).band, /Low/));
test('caprini: 4 pts -> Moderate', () => assert.match(caprini({ items: [{ points: 2 }, { points: 2 }] }).band, /Moderate/));
test('caprini: 6 pts -> High', () => assert.match(caprini({ items: [{ points: 5 }, { points: 1 }] }).band, /High/));
test('caprini: throws on non-array', () => assert.throws(() => caprini({ items: null })));

// --- 148 Bishop --------------------------------------------------------
test('bishop: closed unfavorable cervix -> Unfavorable', () => {
  const r = bishop({ dilation: 0, effacement: 0, station: -3, consistency: 'firm', position: 'posterior' });
  assert.equal(r.score, 0); assert.match(r.band, /Unfavorable/);
});
test('bishop: midpoint values -> Intermediate', () => {
  const r = bishop({ dilation: 3, effacement: 60, station: 0, consistency: 'medium', position: 'mid' });
  // 2+2+2+1+1 = 8
  assert.equal(r.score, 8); assert.match(r.band, /Intermediate/);
});
test('bishop: max values -> Favorable', () => {
  const r = bishop({ dilation: 6, effacement: 80, station: 2, consistency: 'soft', position: 'anterior' });
  // 3+3+3+2+2 = 13
  assert.equal(r.score, 13); assert.match(r.band, /Favorable/);
});
// spec-v2010: was effacement 30, which Bishop's table scores 0 (0-30%), not 1; 40% is the 1-point row.
test('bishop: just over Unfavorable boundary', () => {
  const r = bishop({ dilation: 1, effacement: 40, station: -2, consistency: 'medium', position: 'mid' });
  assert.ok(r.score >= 5);
});
test('bishop: 9 -> Favorable', () => {
  const r = bishop({ dilation: 4, effacement: 70, station: 0, consistency: 'medium', position: 'mid' });
  // 2+2+2+1+1 = 8 -> Intermediate; bump effacement
  const r2 = bishop({ dilation: 4, effacement: 80, station: 0, consistency: 'medium', position: 'mid' });
  assert.equal(r2.score, 9); assert.match(r2.band, /Favorable/);
});

// --- 149 Alvarado -----------------------------------------------------
test('alvarado: 0 -> Low', () => assert.match(alvarado({}).band, /Low/));
test('alvarado: 4 -> Low boundary', () => {
  const r = alvarado({ migration: true, anorexia: true, nausea: true, reboundTenderness: true });
  assert.equal(r.score, 4); assert.match(r.band, /Low/);
});
test('alvarado: 6 -> Equivocal (RLQ + lab)', () => {
  const r = alvarado({ rlqTenderness: true, leukocytosis: true, migration: true, anorexia: true });
  assert.equal(r.score, 6); assert.match(r.band, /Equivocal/);
});
test('alvarado: 9 -> High', () => {
  const r = alvarado({ migration: true, anorexia: true, nausea: true,
    rlqTenderness: true, reboundTenderness: true, elevatedTemp: true,
    leukocytosis: true, leftShift: true });
  assert.equal(r.score, 10); assert.match(r.band, /High/);
});
test('pediatricAppendicitis: 0 -> Low', () => assert.match(pediatricAppendicitis({}).band, /Low/));
test('pediatricAppendicitis: cough+RLQ alone -> Equivocal', () => {
  const r = pediatricAppendicitis({ coughHopTenderness: true, rlqTenderness: true });
  assert.equal(r.score, 4); assert.match(r.band, /Equivocal/);
});
test('pediatricAppendicitis: max -> High', () => {
  const r = pediatricAppendicitis({ coughHopTenderness: true, rlqTenderness: true,
    migration: true, anorexia: true, fever: true, nausea: true, leukocytosis: true, leftShift: true });
  assert.equal(r.score, 10); assert.match(r.band, /High/);
});

// 150 mRS reference removed in spec-v29 wave 29-2 (Group G non-scores).

// --- 151 PHQ-9 --------------------------------------------------------
test('PHQ-9: all 0 -> Minimal', () => {
  const score = scoreScreener(PHQ9_CONFIG.items, new Array(9).fill(0));
  assert.equal(score, 0);
  assert.match(bandFor(PHQ9_CONFIG.severityBands, score).label, /Minimal/);
});
test('PHQ-9: score 7 -> Mild (5-9)', () => {
  assert.match(bandFor(PHQ9_CONFIG.severityBands, 7).label, /Mild/);
});
test('PHQ-9: score 12 -> Moderate', () => {
  assert.match(bandFor(PHQ9_CONFIG.severityBands, 12).label, /^Moderate/);
});
test('PHQ-9: score 18 -> Moderately severe', () => {
  assert.match(bandFor(PHQ9_CONFIG.severityBands, 18).label, /Moderately severe/);
});
test('PHQ-9: score 25 -> Severe (max 27)', () => {
  assert.match(bandFor(PHQ9_CONFIG.severityBands, 25).label, /Severe/);
});

// --- 152 GAD-7 --------------------------------------------------------
test('GAD-7: 0 -> Minimal', () => assert.match(bandFor(GAD7_CONFIG.severityBands, 0).label, /Minimal/));
test('GAD-7: 7 -> Mild', () => assert.match(bandFor(GAD7_CONFIG.severityBands, 7).label, /Mild/));
test('GAD-7: 12 -> Moderate', () => assert.match(bandFor(GAD7_CONFIG.severityBands, 12).label, /Moderate/));
test('GAD-7: 18 -> Severe', () => assert.match(bandFor(GAD7_CONFIG.severityBands, 18).label, /Severe/));
test('GAD-7: max 21 -> Severe', () => assert.match(bandFor(GAD7_CONFIG.severityBands, 21).label, /Severe/));

// --- 153 AUDIT-C ------------------------------------------------------
test('AUDIT-C: 0 -> Negative', () => assert.match(bandFor(AUDITC_CONFIG.severityBands, 0).label, /Negative/));
test('AUDIT-C: 4 -> risky drinking', () => assert.match(bandFor(AUDITC_CONFIG.severityBands, 4).label, /risky/));
test('AUDIT-C: 3 -> positive for women only; 4 and up -> positive for both', () => { assert.match(bandFor(AUDITC_CONFIG.severityBands, 3).label, /Positive for women .* below the cutoff for men/); assert.match(bandFor(AUDITC_CONFIG.severityBands, 4).label, /Positive for men and women/); });
test('AUDIT-C: 12 (max) -> positive', () => assert.match(bandFor(AUDITC_CONFIG.severityBands, 12).label, /Positive for men and women/));

// --- 154 CAGE ---------------------------------------------------------
test('CAGE: 0 -> Negative', () => assert.match(bandFor(CAGE_CONFIG.severityBands, 0).label, /Negative/));
test('CAGE: 1 -> Negative', () => assert.match(bandFor(CAGE_CONFIG.severityBands, 1).label, /Negative/));
test('CAGE: 2 -> Positive', () => assert.match(bandFor(CAGE_CONFIG.severityBands, 2).label, /Positive/));
test('CAGE: 4 (max) -> Positive', () => assert.match(bandFor(CAGE_CONFIG.severityBands, 4).label, /Positive/));

// --- 155 EPDS ---------------------------------------------------------
test('EPDS: 0 -> Low likelihood', () => assert.match(bandFor(EPDS_CONFIG.severityBands, 0).label, /Low/));
test('EPDS: 11 -> Possible depression', () => assert.match(bandFor(EPDS_CONFIG.severityBands, 11).label, /Possible/));
test('EPDS: 13 -> Likely depression', () => assert.match(bandFor(EPDS_CONFIG.severityBands, 13).label, /Likely/));
test('EPDS: 30 (max) -> Likely depression', () => assert.match(bandFor(EPDS_CONFIG.severityBands, 30).label, /Likely/));
test('EPDS: 9 boundary -> Low', () => assert.match(bandFor(EPDS_CONFIG.severityBands, 9).label, /Low/));

// --- 156 Mini-Cog -----------------------------------------------------
test('miniCog: 3-word recall + normal clock = 5 -> Negative', () => {
  assert.match(miniCog({ wordsRecalled: 3, clockNormal: true }).band, /Negative/);
});
test('miniCog: 1 word + abnormal clock = 1 -> Positive', () => {
  assert.match(miniCog({ wordsRecalled: 1, clockNormal: false }).band, /Positive/);
});
test('miniCog: 0 words + normal clock = 2 -> Positive', () => {
  assert.match(miniCog({ wordsRecalled: 0, clockNormal: true }).band, /Positive/);
});
test('miniCog: 1 word + normal clock = 3 -> Negative', () => {
  assert.match(miniCog({ wordsRecalled: 1, clockNormal: true }).band, /Negative/);
});
// spec-v1744: this pinned the clamp; 99 words recalled is now refused.
test('miniCog: an out-of-range wordsRecalled is refused, not clamped', () => {
  assert.throws(() => miniCog({ wordsRecalled: 99, clockNormal: true }), /Words recalled must be between 0 and 3/);
});

test('bishop: a negative effacement is refused, not scored as 0% (spec-v1740)', () => {
  const ex = { dilation: 3, station: -1, consistency: 'medium', position: 'anterior' };
  const neg = bishop({ ...ex, effacement: -60 });
  assert.equal(neg.valid, false);
  assert.equal(neg.score, null);
  assert.match(neg.band, /Effacement \(%\) must be at least 0/);
  assert.equal(typeof bishop({ ...ex, effacement: 0 }).score, 'number');
  assert.equal(bishop({ ...ex, effacement: 60 }).score, 9);
});

test('mini-cog: words recalled outside 0-3 are refused, not clamped (spec-v1744)', () => {
  assert.throws(() => miniCog({ wordsRecalled: 4, clockNormal: true }), RangeError);
  assert.throws(() => miniCog({ wordsRecalled: -1, clockNormal: true }), RangeError);
  assert.throws(() => miniCog({ wordsRecalled: 1.5, clockNormal: true }), /whole number/);
  assert.equal(miniCog({ wordsRecalled: 0, clockNormal: false }).score, 0);
  assert.equal(miniCog({ wordsRecalled: 3, clockNormal: false }).score, 3);
  assert.equal(miniCog({ wordsRecalled: 2, clockNormal: true }).score, 4); // worked example
  assert.equal(miniCog({ wordsRecalled: '', clockNormal: true }).incomplete, true);
});

// spec-v2010: Bishop's table scores 0-30% effacement 0 (reprinted as Table 1 of PMC8200609); 30% scored 1.
test('bishop: 30% effacement scores 0, 40% scores 1', () => {
  const at = (effacement) => bishop({ dilation: 0, effacement, station: -3, consistency: 'firm', position: 'posterior' }).score;
  assert.equal(at(30), 0);
  assert.equal(at(40), 1);
});

// spec-v2023: McIsaac 1998 enrolled ages 3 to 76; a 2-year-old took the adult 0 modifier.
test('mcisaac: under 3 is refused; 3 takes the +1 child modifier', () => {
  const all = { tonsillarExudate: true, tenderAnteriorAdenopathy: true, feverHistory: true, absenceOfCough: true };
  const r = mcisaac({ ...all, ageYears: 2 });
  assert.equal(r.valid, false);
  assert.match(r.message, /aged 3 to 76/);
  assert.equal(mcisaac({ ...all, ageYears: 3 }).score, 5);
});

// spec-v2034: a blank Caprini total read as 0 and answered "Very low" (Number('') is 0), and a negative or
// fractional total fell between the bands and printed "null". Caprini items weigh 1, 2, 3 or 5 points, so a
// total is a whole number of 0 or more (Gould 2012 bands: 0, 1-2, 3-4, >= 5).
test('caprini: a blank total is asked for, not scored as 0', () => {
  for (const p of [null, undefined, '', NaN]) assert.throws(() => caprini({ items: [{ points: p }] }), /^\w*Error: Enter the Caprini total/);
});
test('caprini: a negative or fractional total is refused rather than printed with no band', () => {
  for (const p of [-3, 2.5]) assert.throws(() => caprini({ items: [{ points: p }] }), /whole number/);
});
