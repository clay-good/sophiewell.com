// spec-v2037: a cut-off graded on a number already rounded for display.
//
// Each index below rounded its value to one or two decimals and then compared the ROUNDED value with the
// source's cut-off, so a value just past the cut-off printed as the cut-off and read as the other side
// (FEUA 11.04% "within normal"; CCCR 0.00996 "gray zone" instead of FHH). They now grade the raw value and print
// it with dpSafe (lib/cut-display.js), so the printed number and the words beside it agree.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { whtr } from '../../lib/anthro-v272.js';
import { calciumPhosphateProduct } from '../../lib/endo-metab-v161.js';
import { rpr } from '../../lib/fibrosis-v275.js';
import { guci } from '../../lib/gisurg-v239.js';
import { aec, nlr } from '../../lib/hematology-v229.js';
import { ldt } from '../../lib/heme-prognostic-v216.js';
import { shineLal, greenKing, percentPlateletRecovery } from '../../lib/hemederm-v245.js';
import { kingScore } from '../../lib/hep-fibrosis-portal-v212.js';
import { fips, amap, fibroq } from '../../lib/hepatology-prognosis-v220.js';
import { astAltRatio, ggtPlatelet } from '../../lib/metabolic-hepatic-v219.js';
import { cccr, urineCalcium } from '../../lib/nephro-fluids-v204.js';

test('WHtR 0.498 is the healthy range, not 0.5 "increased"', () => {
  const r = whtr({ waist: 49.8, height: 100 });
  assert.equal(r.abnormal, false);
  assert.match(r.band, /healthy range/);
  assert.equal(r.score, 0.498);
});

test('Ca x PO4 55.04 is above 55', () => {
  const r = calciumPhosphateProduct({ calcium: 10.008, phosphate: 5.5, unit: 'mg-dl' });
  assert.equal(r.abnormal, true);
  assert.match(r.band, /above the historical 55/);
});

test('RPR 0.0998 is below the 0.1 cutoff', () => {
  const r = rpr({ rdw: 14.97, platelets: 150 });
  assert.equal(r.abnormal, false);
  assert.equal(r.score, 0.0998);
});

test('GUCI 1.004 is above the 1.0 threshold', () => {
  const r = guci({ ast: 40.16, astUln: 40, inr: 1, platelet: 100 });
  assert.equal(r.abnormal, true);
  assert.match(r.band, /above the ~1.0/);
});

test('AEC 1499.6 is mild, not printed 1500 and called moderate', () => {
  const r = aec({ wbc: 10, eosPct: 14.996 });
  assert.match(r.band, /mild eosinophilia/);
  assert.doesNotMatch(r.detail, /hypereosinophilia/);
  assert.notEqual(r.score, 1500);
});

test('NLR 3.004 is elevated', () => {
  const r = nlr({ anc: 3.004, alc: 1 });
  assert.equal(r.abnormal, true);
  assert.equal(r.score, 3.004);
});

test('LDT 12.04 months is more favorable, not 12.0 "<= 12"', () => {
  const r = ldt({ alc1: 10, alc2: 20, intervalMonths: 12.04 });
  assert.equal(r.abnormal, false);
  assert.equal(r.months, 12.04);
});

test('Shine & Lal 1530.04 favors iron deficiency, not "at the cutoff"', () => {
  const r = shineLal({ mcv: 70, mch: 153004 / 4900 });
  assert.match(r.band, /iron-deficiency/);
});

test('Green & King 65.04 favors iron deficiency, not "at the cutoff"', () => {
  const r = greenKing({ mcv: 80, rdw: 10.1625, hb: 10 });
  assert.match(r.band, /iron-deficiency/);
});

test('Percent platelet recovery 19.96% is a low increment', () => {
  const r = percentPlateletRecovery({ pre: 10, post: 29.96, bloodVolume: 5, transfused: 5 });
  assert.equal(r.abnormal, true);
  assert.equal(r.score, 19.96);
});

test('King score 16.66 is the indeterminate band, not 16.7 "cirrhosis likely"', () => {
  const r = kingScore({ age: 50, ast: 33.32, inr: 1, platelets: 100 });
  assert.match(r.band, /indeterminate for cirrhosis/);
  assert.equal(r.score, 16.66);
});

test('FIPS 0.9196 is low risk, not 0.92 "high risk"', () => {
  const rest = 1.43 * Math.log10(2) - 1.71 * (1 / 1) - 0.02 * 3.5 + 0.8074;
  const r = fips({ bilirubin: 2, creatinine: 1, albumin: 3.5, age: (0.9196 - rest) / 0.02 });
  assert.equal(r.valid, true);
  assert.equal(r.abnormal, false);
  assert.match(r.band, /low risk/);
});

test('aMAP 49.96 is low risk, not 50.0 "medium"', () => {
  const albi = Math.log10(10) * 0.66 + 40 * -0.085;
  const age = ((49.96 / 100) * 14.77 - 7.4 - 0.48 * albi + 0.01 * 200) / 0.06;
  const r = amap({ age, male: false, bilirubin: 10, albumin: 40, platelets: 200 });
  assert.match(r.band, /low HCC risk/);
});

test('FibroQ 1.604 is significant fibrosis likely', () => {
  const r = fibroq({ age: 50, ast: 32.08, inr: 1, alt: 50, platelets: 200 });
  assert.equal(r.abnormal, true);
});

test('AST/ALT 2.004 is "> 2" and 0.996 is "< 1"', () => {
  assert.match(astAltRatio({ ast: 100.2, alt: 50 }).band, /> 2: classic/);
  const lo = astAltRatio({ ast: 99.6, alt: 100 });
  assert.equal(lo.abnormal, false);
  assert.match(lo.band, /< 1: typical/);
});

test('GPR 0.3196 is below the 0.32 cutoff', () => {
  const r = ggtPlatelet({ ggt: 31.96, ggtUln: 50, platelets: 200 });
  assert.equal(r.abnormal, false);
  assert.match(r.band, /below the 0.32/);
});

test('CCCR 0.00996 suggests FHH, not the gray zone', () => {
  const r = cccr({ urineCa: 0.996, serumCr: 1, serumCa: 10, urineCr: 10 });
  assert.equal(r.abnormal, true);
  assert.match(r.band, /hypocalciuric/);
  assert.equal(r.score, 0.00996);
});

test('urine Ca/Cr 0.2004 (adult) and 4.004 mg/kg/day are hypercalciuria', () => {
  const s = urineCalcium({ mode: 'spot', urineCa: 20.04, urineCr: 100, ageBand: 'adult' });
  assert.equal(s.abnormal, true);
  const d = urineCalcium({ mode: 'day', calcium24h: 200.2, weight: 50, sex: 'female' });
  assert.equal(d.abnormal, true);
  assert.match(d.band ?? '', /4 mg\/kg\/day/);
});

test('thalassemia discriminants just past the cut-off are not printed as the cut-off and read "at the cutoff"', async () => {
  const M = await import('../../lib/mixed-v228.js');
  assert.match(M.englandFraser({ mcv: 70, rbc: 5.06, hb: 12.3 }).band, /iron-deficiency/);
  assert.match(M.sirdah({ mcv: 70, rbc: 6.96, hb: 12 }).band, /iron-deficiency/);
  assert.match(M.rdwi({ mcv: 66.012, rdw: 15, rbc: 4.5 }).band, /iron-deficiency/);
  assert.match(M.srivastava({ mch: 19.02, rbc: 5 }).band, /iron-deficiency/);
  assert.match(M.ehsani({ mcv: 65.04, rbc: 5 }).band, /iron-deficiency/);
});

test('PLR 218.04 is above the reference interval; HSI 29.996 is not printed 30 beside "below 30"', async () => {
  const H = await import('../../lib/hematology-v229.js');
  const p = H.plr({ plt: 218.04, alc: 1 });
  assert.equal(p.abnormal, true);
  assert.match(p.band, /above the healthy/);
  const L = await import('../../lib/hep-v125.js');
  const h = L.hepaticSteatosisIndex({ alt: 20, ast: 20, bmi: 21.996 });
  assert.match(h.band, /below 30/);
  assert.notEqual(h.hsi, 30);
});
