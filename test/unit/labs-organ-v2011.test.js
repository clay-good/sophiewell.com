// spec-v2011: labs and organ-function audit. Each test failed before its fix.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { egfrCkdEpi2021 } from '../../lib/clinical.js';
import { ckdEpiCystatin } from '../../lib/nephro-v92.js';
import { meld30 } from '../../lib/scoring-v4.js';
import { dkaHhs } from '../../lib/metabolic-onc-v88.js';
import { fib4 } from '../../lib/clinical-v4.js';
import { nafldFibrosis } from '../../lib/hepgi-v93.js';
import { computeCalculator, describeCalculator } from '../../mcp/tools.js';

// Inker 2021 (NEJM 385:1737), Methods: "All the participants were 18 years of age or older."
test('CKD-EPI 2021 refuses a child and points to the bedside Schwartz eGFR', () => {
  assert.throws(() => egfrCkdEpi2021({ scr: 0.5, age: 6, sex: 'M' }), /adults 18 and older; 6 is under 18.*bedside Schwartz/);
  assert.throws(() => egfrCkdEpi2021({ scr: 0.5, age: 17.9, sex: 'F' }), /under 18/);
  assert.equal(egfrCkdEpi2021({ scr: 0.5, age: 18, sex: 'M' }), 151.6);
  assert.equal(egfrCkdEpi2021({ scr: 1.0, age: 60, sex: 'F' }), 64.5);
});

test('the eGFR suite no longer prints adult equations (or an infinite MDRD) for a child', () => {
  const kid = computeCalculator({ id: 'egfr-suite', inputs: { 'es-scr': 0.5, 'es-age': 10, 'es-sex': 'M', 'es-w': 30 } });
  assert.equal(kid.valid, false);
  assert.match(kid.message, /under 18/);
  const baby = computeCalculator({ id: 'egfr-suite', inputs: { 'es-scr': 0.5, 'es-age': 0, 'es-sex': 'M' } });
  assert.match(baby.message, /under 18/);
});

test('CKD-EPI cystatin C refuses a child', () => {
  const r = ckdEpiCystatin({ cystatinC: 0.7, age: 8, sex: 'male' });
  assert.equal(r.valid, false);
  assert.match(r.band, /cystatin C equation was developed in adults 18 and older; 8 is under 18/);
  assert.equal(ckdEpiCystatin({ cystatinC: 0.7, age: 18, sex: 'male' }).valid, true);
});

// The library reads PaO2 against 60 mmHg; the agent schema called the field kPa, so a normal 12 kPa
// scored a point and any kPa value under 8 was refused.
test('modified Glasgow (Imrie) PaO2 is declared in mmHg, the unit its criterion reads', () => {
  assert.equal(describeCalculator({ id: 'glasgow-imrie' }).inputSchema.properties['gi-pao2'].description, 'PaO2 (mmHg)');
});

// OPTN Policy 9.1.D (MELD/PELD policy notice, June 2022): "The minimum MELD score is 6. The maximum MELD score is 40."
test('MELD 3.0 in the MELD/Child-Pugh tool is bounded to 6-40, as the meld3 tool already was', () => {
  assert.equal(meld30({ bilirubin: 30, inr: 4, creatinine: 5, sodium: 120, albumin: 1, sex: 'F' }).score, 40);
  assert.equal(meld30({ bilirubin: 8, inr: 2.5, creatinine: 3.5, sodium: 122, albumin: 1.2, sex: 'F' }).score, 40);
  assert.equal(meld30({ bilirubin: 2, inr: 1.5, creatinine: 1.3, sodium: 135, albumin: 3.0, sex: 'M' }).score, 18);
  assert.ok(meld30({ bilirubin: 0.5, inr: 0.9, creatinine: 0.6, sodium: 140, albumin: 4.2, sex: 'M' }).score >= 6);
});

// 2024 ADA/EASD consensus (Diabetologia 2024;67:1455, Section 3 and Table 2): glucose >= 200 mg/dL, and
// acidosis read as pH < 7.30 OR bicarbonate under 18.
test('DKA uses the 2024 consensus glucose and acidosis criteria', () => {
  const sglt2 = dkaHhs({ glucose: 230, ph: 7.10, bicarbonate: 8, betaHydroxybutyrate: 5, mental: 'alert', sodium: 138, chloride: 100 });
  assert.equal(sglt2.classification, 'DKA');
  assert.equal(sglt2.grade, 'severe');
  const bicarbOnly = dkaHhs({ glucose: 300, ph: 7.31, bicarbonate: 14, betaHydroxybutyrate: 4, mental: 'alert' });
  assert.equal(bicarbOnly.classification, 'DKA');
  assert.equal(bicarbOnly.grade, 'moderate');
  const euglycemic = dkaHhs({ glucose: 150, ph: 7.15, bicarbonate: 10, betaHydroxybutyrate: 5, mental: 'alert' });
  assert.equal(euglycemic.classification, 'none');
  assert.match(euglycemic.band, /under 200 mg\/dL.*known diabetes this is DKA/);
  const none = dkaHhs({ glucose: 300, ph: 7.38, bicarbonate: 22, betaHydroxybutyrate: 0.5, mental: 'alert' });
  assert.equal(none.classification, 'none');
  assert.match(none.band, /not met/);
});

// McPherson 2017 (Am J Gastroenterol 112:740, abstract): FIB-4 and NFS performed poorly at 35 or under;
// specificity fell at 65 or older, where 2.0 (FIB-4) and 0.12 (NFS) were validated.
test('FIB-4 and NFS do not rule out advanced fibrosis at 35 or under, and flag 65 or older', () => {
  const young = fib4({ ageYears: 30, ast: 25, alt: 25, plateletsK: 250 });
  assert.doesNotMatch(young.band, /rules out advanced/);
  assert.match(young.band, /does not rule it out/);
  assert.match(fib4({ ageYears: 70, ast: 40, alt: 30, plateletsK: 200 }).band, /cutoff of 2\.0/);
  assert.match(fib4({ ageYears: 50, ast: 25, alt: 25, plateletsK: 250 }).band, /^FIB-4 <1\.45: rules out/);
  const nfsYoung = nafldFibrosis({ age: 30, bmi: 25, ifgDm: false, ast: 20, alt: 30, platelets: 300, albumin: 4.5 });
  assert.equal(nfsYoung.bandKey, 'low');
  assert.match(nfsYoung.band, /does not exclude it/);
  assert.match(nafldFibrosis({ age: 70, bmi: 30, ifgDm: true, ast: 40, alt: 30, platelets: 180, albumin: 3.8 }).band, /cutoff of 0\.12/);
});

// Labs report ionized calcium and magnesium in mmol/L; the Stewart fields take mEq/L (twice that, both divalent).
test('the Stewart SID fields say an ionized calcium or magnesium in mmol/L doubles', () => {
  const props = describeCalculator({ id: 'stewart-sid-sig' }).inputSchema.properties;
  assert.match(props['ss-ca'].description, /mmol\/L doubles/);
  assert.match(props['ss-mg'].description, /mmol\/L doubles/);
});

// OPTN MELD/PELD policy notice (June 2022), Policy 9.1.E: PELD-Cr replaced the original PELD.
test('the PELD note says OPTN now allocates on PELD-Cr', async () => {
  const { peldScore } = await import('../../lib/hep-v125.js');
  assert.match(peldScore({ albumin: 3, bilirubin: 4, inr: 1.5, ageUnder1: true }).note, /replaced it for allocation with PELD-Cr/);
});
