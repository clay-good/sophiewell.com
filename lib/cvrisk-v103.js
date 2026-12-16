// spec-v103 (Wave 1 of the spec-v100 MDCalc Parity Completion program): six
// deterministic cardiovascular-risk and atherogenic-lipid engines that fill
// confirmed gaps beside the existing ascvd (Pooled Cohort) and prevent tiles.
// None duplicates a live tile; each complements, never replaces, ascvd/prevent.
//
//   score2          - SCORE2 (ESC 2021, age 40-69) -> region-calibrated 10-yr CVD risk %
//   score2Op        - SCORE2-OP (ESC 2021, age >= 70) -> region-calibrated 10-yr CVD risk %
//   mesaChd         - MESA 10-year CHD risk with/without coronary-artery calcium
//   framinghamCvd   - Framingham general CVD risk (D'Agostino 2008) + vascular age
//   reynoldsRisk    - Reynolds Risk Score (hsCRP + family history)
//   nonHdlRemnant   - non-HDL & remnant cholesterol (arithmetic identity)
//
// Pure functions only (spec-v29 §3 one-line test). Citations live inline in
// lib/meta.js; renderers in views/group-v28.js wire these to the home grid.
//
// COEFFICIENTS RE-FETCHED, NEVER RECALLED (spec-v97 lesson; spec-v103 §4): the
// SCORE2 / SCORE2-OP sex-specific betas, baseline survivals, and the four-region
// scale1/scale2 recalibration pairs are transcribed from the published EHJ 2021
// supplementary material (cross-checked against the CRAN RiskScorescvd source and
// the two ESC worked examples, which this set reproduces exactly: a 50yo smoker,
// SBP 140, TC 5.5, HDL 1.3 mmol/L gives low-region 5.9% / very-high 14.0% for men
// and 4.2% / 13.7% for women). The MESA betas + baseline survivals (0.99963 no-CAC,
// 0.99833 with-CAC) and the ln(CAC+1) coefficient 0.2743 are from McClelland 2015
// (cross-checked against the CVrisk R package). The Framingham 2008 betas, baseline
// survivals, and centering constants and the Reynolds women's/men's coefficients are
// from the primary papers (cross-checked against open implementations).
//
// Robustness (spec-v103 §3): every logistic/Cox exponent is clamped to an
// overflow-safe range so an extreme fuzzed predictor returns a probability in
// [0, 1] rather than Infinity; every ln() of a continuous predictor guards a
// positive domain and returns a surfaced valid:false on a non-positive or blank
// input; the SCORE2 region selector keys the compiled coefficient block and
// returns a surfaced fallback on an unrecognized region rather than reading
// undefined coefficients. None authors a statin-start or lipid-target order in
// Sophie's voice (spec-v11 §5.3).

import { r1, r2, orderFault, gradeFault, edgePct } from './num.js';
// spec-v1737: a cholesterol fraction above the total it is part of (lib/num.js orderFault).
const hdlFault = (tc, h) => orderFault([['HDL cholesterol', h, 'total cholesterol', tc, 'HDL is part of the total cholesterol, so it cannot be higher.']]);
import { boundsAdvisory, BOUNDS } from './bounds.js';
import { dpSafe } from './cut-display.js';

const fin = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const pos = (v) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null);
const onFlag = (v) => v === true || v === 'yes' || v === 'on' || v === 1 || v === '1';
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// spec-v1224: the clamp above is the opposite of a guard.
//
// Every engine in this file centers its systolic BP with `clamp(s, 60, 250)` or
// `clamp(s, 60, 300)`, which is right for the model -- the published betas are
// fitted on a range and an SBP of 260 is honestly centered at its edge. It is
// not a plausibility check, and it was doing duty as one: a systolic BP of 3000
// mmHg was clamped to the top of the fitted range and reported as an ordinary
// answer. SCORE2 said "10-year CVD risk 49.2% -- very-high category" and
// Reynolds said 89.8%, each a number a reader would act on, each computed from a
// pressure ten times the highest ever recorded.
//
// The envelope and the sentence are `BOUNDS.sbp` / `boundsAdvisory` in
// lib/bounds.js (20-300 mmHg, "values outside 20-300 are not survivable"). No
// clinical number is decided here. It runs AFTER each function's own
// missing-value branch, so a reader who left the field blank is still asked for
// it rather than told the value they did not enter is out of range
// (spec-v1207).
function sbpFault(s) {
  return boundsAdvisory('sbp', s);
}
// spec-v1406: the same for the ageYears envelope; an age the clamps pinned to the fitted range computed.
function ageFault(a) {
  return boundsAdvisory('ageYears', a);
}

// spec-v1408: the envelope is the physiologic one; a model also has the age range it was FITTED
// on, and outside it these engines clamped and answered anyway -- SCORE2 read "10-year CVD risk
// 7.6%" for a 95-year-old, from the coefficients of a 69-year-old. Only the two ranges this file
// already states from its sources are enforced: SCORE2's 40-69 and Framingham's 30-74, both named
// in their own notes. The page publishes the same two ranges on its age fields.
export const SCORE2_AGES = { min: 40, max: 69 };
export const FRAMINGHAM_AGES = { min: 30, max: 74 };
// spec-v1409: the same for three more, each range read from a source rather than from the field
// someone drew. MESA's own calculator says it is "most appropriate for patients in the 45-85 year
// age range" (mesa-nhlbi.org; derivation cohort 45-84, McClelland 2015). SCORE2-OP was derived in
// people over 65 and is "intended for use in people aged over 70" (Eur Heart J 2021;42:2455-2467),
// which the 2021 ESC prevention guideline repeats; no upper bound is stated, so none is enforced.
// Reynolds is two models on two cohorts: women 45 and older (Women's Health Study, JAMA
// 2007;297:611-619) and men 50 and older (Physicians' Health Study II, Circulation
// 2008;118:2243-2251). The sources disagree about whether the men's cohort was capped at 80, so
// only the floor each paper states is enforced.
export const MESA_AGES = { min: 45, max: 85 };
export const SCORE2OP_AGES = { min: 70, max: Infinity };
// spec-v1410: the men's paper does state a ceiling -- "men eligible for the current analysis were
// those younger than 80 at baseline" -- so the male range is 50 up to but not including 80. The
// women's paper states a floor only.
export const REYNOLDS_AGES = { female: { min: 45, max: Infinity }, male: { min: 50, below: 80 } };
export function fittedAgeFault(a, range, model) {
  const max = range.below === undefined ? range.max : Infinity;
  if (a == null || (a >= range.min && a <= max && (range.below === undefined || a < range.below))) return null;
  const span = range.below !== undefined ? `ages ${range.min} to under ${range.below}`
    : range.max === Infinity ? `ages ${range.min} and over` : `ages ${range.min} to ${range.max}`;
  return `${model} was fitted on ${span}; ${a} is outside that range, and the model is not extrapolated.`;
}

// Survival/exponent helper shared by the Cox/logistic engines: clamp the linear
// predictor before exp() so an extreme fuzzed input can never overflow to
// Infinity, then clamp the resulting probability to (0, 1).
function survRisk(s0, lp) {
  const e = Math.exp(clamp(lp, -50, 50));
  const risk = 1 - Math.pow(s0, e);
  return clamp(risk, 0, 1);
}

// ---- SCORE2 / SCORE2-OP shared region recalibration (cloglog link) -----------
// calibrated = 1 - exp(-exp(scale1 + scale2 * ln(-ln(1 - uncalibrated)))).
// Guard the double-log by clamping the uncalibrated risk away from {0, 1}.
function recalibrate(uncal, scale1, scale2) {
  const u = clamp(uncal, 1e-12, 1 - 1e-12);
  const inner = scale1 + scale2 * Math.log(-Math.log(1 - u));
  const cal = 1 - Math.exp(-Math.exp(clamp(inner, -50, 50)));
  return clamp(cal, 0, 1);
}

// ESC age-banded risk category (2021 guideline). < 50: low < 2.5, high >= 7.5;
// 50-69: low < 5, high >= 10; >= 70: low < 7.5, high >= 15 (% 10-yr CVD).
// spec-v2036: graded on the unrounded percentage. It used to grade the one-decimal print, so a raw
// 4.96% at age 55 printed "5%" and read "high" where 4.96 is under the 5% line. The print keeps the
// side of the line the raw value is on (lib/cut-display.js dpSafe).
const escCuts = (age) => (age < 50 ? [2.5, 7.5] : age < 70 ? [5, 10] : [7.5, 15]);
function escCategory(age, riskPct) {
  const lowHi = escCuts(age);
  if (riskPct < lowHi[0]) return 'low-to-moderate';
  if (riskPct < lowHi[1]) return 'high';
  return 'very-high';
}

const SCORE2_REGIONS = ['low', 'moderate', 'high', 'very-high'];
const REGION_LABEL = { low: 'low', moderate: 'moderate', high: 'high', 'very-high': 'very high' };

// --- 2.1 score2 - SCORE2 (ESC 2021, age 40-69) --------------------------------
// Cholesterol in mmol/L (European model convention). diabetes is 0 for the
// non-diabetic SCORE2 target population (a separate SCORE2-Diabetes model exists).
const SCORE2_BETA = {
  male: { age: 0.3742, smoke: 0.6012, sbp: 0.2777, chol: 0.1458, hdl: -0.2698, ageSmoke: -0.0755, ageSbp: -0.0255, ageChol: -0.0281, ageHdl: 0.0426, s0: 0.9605 },
  female: { age: 0.4648, smoke: 0.7744, sbp: 0.3131, chol: 0.1002, hdl: -0.2606, ageSmoke: -0.1088, ageSbp: -0.0277, ageChol: -0.0226, ageHdl: 0.0613, s0: 0.9776 },
};
// scale1/scale2 by region and sex (age < 70).
const SCORE2_SCALE = {
  male: { low: [-0.5699, 0.7476], moderate: [-0.1565, 0.8009], high: [0.3207, 0.9360], 'very-high': [0.5836, 0.8294] },
  female: { low: [-0.7380, 0.7019], moderate: [-0.3143, 0.7701], high: [0.5710, 0.9369], 'very-high': [0.9412, 0.8329] },
};
const SCORE2_NOTE = 'SCORE2 (SCORE2 working group & ESC Cardiovascular Risk Collaboration, Eur Heart J 2021; ages 40-69, apparently healthy, no prior CVD or diabetes): 10-year risk of fatal AND non-fatal cardiovascular disease, calibrated to one of four European risk regions. Cholesterol is entered in mmol/L (divide mg/dL by 38.67). The region-calibrated transform (1 - S0^exp of the sex-specific linear predictor, then the published cloglog recalibration) is reported with the ESC age-banded category. SCORE2 is EUROPEAN-region calibrated -- it complements, does not replace, the US Pooled-Cohort (ascvd) / PREVENT engines. A risk estimate, not a statin-start order.';

export function score2({ age, male, smoker, sbp, totalChol, hdl, region } = {}) {
  const a = fin(age), s = fin(sbp), tc = fin(totalChol), h = fin(hdl);
  const reg = String(region);
  const sex = onFlag(male) ? 'male' : 'female';
  if (a == null || s == null || tc == null || h == null) {
    return { valid: false, band: '(enter age, systolic BP, total & HDL cholesterol in mmol/L, and region)', note: SCORE2_NOTE };
  }
  if (!SCORE2_REGIONS.includes(reg)) {
    return { valid: false, band: '(select a risk region: low / moderate / high / very-high)', note: SCORE2_NOTE };
  }
  // spec-v1740: a negative HDL was clamped to the model's 0.2 mmol/L floor and read as a very low HDL; refused now.
  const sFault = fittedAgeFault(a, SCORE2_AGES, 'SCORE2') || sbpFault(s) || ageFault(a) || hdlFault(tc, h)
    || gradeFault([['the HDL cholesterol in mmol/L', h, 0, 5]]);
  if (sFault) return { valid: false, band: sFault, message: sFault, note: SCORE2_NOTE };
  const b = SCORE2_BETA[sex];
  const cage = (clamp(a, 40, 69) - 60) / 5;
  const csbp = (clamp(s, 60, 250) - 120) / 20;
  const cchol = clamp(tc, 1, 20) - 6;
  const chdl = (clamp(h, 0.2, 5) - 1.3) / 0.5;
  const sm = onFlag(smoker) ? 1 : 0;
  const lp = b.age * cage + b.smoke * sm + b.sbp * csbp + b.chol * cchol + b.hdl * chdl
    + b.ageSmoke * cage * sm + b.ageSbp * cage * csbp + b.ageChol * cage * cchol + b.ageHdl * cage * chdl;
  const uncal = survRisk(b.s0, lp);
  const [s1, s2] = SCORE2_SCALE[sex][reg];
  const rawPct = recalibrate(uncal, s1, s2) * 100;
  const riskPct = dpSafe(rawPct, escCuts(a), 1);
  const cat = escCategory(a, rawPct);
  return {
    valid: true,
    risk: riskPct,
    category: cat,
    region: reg,
    sex,
    band: `SCORE2 (${REGION_LABEL[reg]}-risk region): 10-year CVD risk ${riskPct}% -- ${cat} category.`,
    note: SCORE2_NOTE,
  };
}

// --- 2.2 score2-op - SCORE2-OP (ESC 2021, age >= 70) --------------------------
const SCORE2OP_BETA = {
  male: { age: 0.0634, dm: 0.4245, smoke: 0.3524, sbp: 0.0094, chol: 0.0850, hdl: -0.3564, ageDm: -0.0174, ageSmoke: -0.0247, ageSbp: -0.0005, ageChol: 0.0073, ageHdl: 0.0091, s0: 0.7576, meanLp: 0.0929 },
  female: { age: 0.0789, dm: 0.6010, smoke: 0.4921, sbp: 0.0102, chol: 0.0605, hdl: -0.3040, ageDm: -0.0107, ageSmoke: -0.0255, ageSbp: -0.0004, ageChol: -0.0009, ageHdl: 0.0154, s0: 0.8082, meanLp: 0.229 },
};
const SCORE2OP_SCALE = {
  male: { low: [-0.34, 1.19], moderate: [0.01, 1.25], high: [0.08, 1.15], 'very-high': [0.05, 0.70] },
  female: { low: [-0.52, 1.01], moderate: [-0.10, 1.10], high: [0.38, 1.09], 'very-high': [0.38, 0.69] },
};
const SCORE2OP_NOTE = 'SCORE2-OP (SCORE2-OP working group & ESC Cardiovascular Risk Collaboration, Eur Heart J 2021; ages >= 70): the older-persons companion to SCORE2 for 10-year fatal AND non-fatal cardiovascular risk, region-calibrated to the same four European regions. Adds diabetes as a predictor. Cholesterol in mmol/L (divide mg/dL by 38.67). Centered at age 73, SBP 150, TC 6, HDL 1.4; uncalibrated risk 1 - S0^exp(LP - mean), then the published cloglog recalibration. Cross-links score2. A risk estimate, not a therapy order.';

export function score2Op({ age, male, smoker, sbp, totalChol, hdl, diabetes, region } = {}) {
  const a = fin(age), s = fin(sbp), tc = fin(totalChol), h = fin(hdl);
  const reg = String(region);
  const sex = onFlag(male) ? 'male' : 'female';
  if (a == null || s == null || tc == null || h == null) {
    return { valid: false, band: '(enter age >= 70, systolic BP, total & HDL cholesterol in mmol/L, and region)', note: SCORE2OP_NOTE };
  }
  if (!SCORE2_REGIONS.includes(reg)) {
    return { valid: false, band: '(select a risk region: low / moderate / high / very-high)', note: SCORE2OP_NOTE };
  }
  // spec-v1740: a negative HDL was clamped to the model's 0.2 mmol/L floor and read as a very low HDL; refused now.
  const sFault = fittedAgeFault(a, SCORE2OP_AGES, 'SCORE2-OP') || sbpFault(s) || ageFault(a) || hdlFault(tc, h)
    || gradeFault([['the HDL cholesterol in mmol/L', h, 0, 5]]);
  if (sFault) return { valid: false, band: sFault, message: sFault, note: SCORE2OP_NOTE };
  const b = SCORE2OP_BETA[sex];
  const cage = clamp(a, 70, 100) - 73;
  const csbp = clamp(s, 60, 250) - 150;
  const cchol = clamp(tc, 1, 20) - 6;
  const chdl = clamp(h, 0.2, 5) - 1.4;
  const sm = onFlag(smoker) ? 1 : 0;
  const dm = onFlag(diabetes) ? 1 : 0;
  const lp = b.age * cage + b.dm * dm + b.smoke * sm + b.sbp * csbp + b.chol * cchol + b.hdl * chdl
    + b.ageDm * cage * dm + b.ageSmoke * cage * sm + b.ageSbp * cage * csbp + b.ageChol * cage * cchol + b.ageHdl * cage * chdl;
  const uncal = survRisk(b.s0, lp - b.meanLp);
  const [s1, s2] = SCORE2OP_SCALE[sex][reg];
  const rawPct = recalibrate(uncal, s1, s2) * 100;
  const riskPct = dpSafe(rawPct, escCuts(a), 1);
  const cat = escCategory(a, rawPct);
  return {
    valid: true,
    risk: riskPct,
    category: cat,
    region: reg,
    sex,
    band: `SCORE2-OP (${REGION_LABEL[reg]}-risk region): 10-year CVD risk ${riskPct}% -- ${cat} category.`,
    note: SCORE2OP_NOTE,
  };
}

// --- 2.2b score2-diabetes - SCORE2-Diabetes (ESC 2023, type 2 diabetes, 40-69) ---
// spec-v1988. SCORE2-Diabetes working group and ESC Cardiovascular Risk Collaboration, Eur Heart J
// 2023;44(28):2544-2556 (open access, PMC10361012). The coefficients are the exact component
// effects of the authors' own calculator spreadsheet (the paper's supplementary appendix 2), which
// the CRAN package RiskScorescvd reproduces term for term; the paper's Table 2 prints only rounded,
// combined hazard ratios, which do not reproduce its own worked examples (spec-v1923). Centering:
// age 60 (per 5 y), diabetes diagnosis age 50 (per 5 y), SBP 120 (per 20), TC 6, HDL 1.3 (per 0.5),
// HbA1c 31 mmol/mol (per 9.34), ln eGFR 4.5 (per 0.15), with a squared eGFR term. The baseline
// survival and the four region recalibrations are SCORE2's, as the paper states.
export const SCORE2DM_AGES = { min: 40, max: 69 };
const SCORE2DM_BETA = {
  male: { dm: 0.6457, dmAge: -0.0983, age: 0.5368, smoke: 0.4774, smokeAge: -0.0672, sbp: 0.1322, sbpAge: -0.0268, chol: 0.1102, cholAge: -0.0181, hdl: -0.1087, hdlAge: 0.0095, dx: -0.0998, a1c: 0.0955, a1cAge: -0.0134, egfr: -0.0591, egfrAge: 0.0115, egfr2: 0.0058, s0: 0.9605 },
  female: { dm: 0.8096, dmAge: -0.1272, age: 0.6624, smoke: 0.6139, smokeAge: -0.1122, sbp: 0.1421, sbpAge: -0.0167, chol: 0.1127, cholAge: -0.0200, hdl: -0.1568, hdlAge: 0.0186, dx: -0.1180, a1c: 0.1173, a1cAge: -0.0196, egfr: -0.0640, egfrAge: 0.0169, egfr2: 0.0062, s0: 0.9776 },
};
const SCORE2DM_NOTE = 'SCORE2-Diabetes (SCORE2-Diabetes working group & ESC Cardiovascular Risk Collaboration, Eur Heart J 2023): 10-year risk of fatal and non-fatal cardiovascular disease in people aged 40 to 69 with type 2 diabetes and no prior cardiovascular disease, calibrated to one of four European risk regions. It extends SCORE2 with the age at diabetes diagnosis, HbA1c (mmol/mol, IFCC), and eGFR (CKD-EPI). Cholesterol is entered in mmol/L (divide mg/dL by 38.67). The paper states no risk categories, so none is printed here. A risk estimate, not a statin-start order.';

export function score2Diabetes({ age, male, smoker, sbp, totalChol, hdl, hba1c, egfr, ageAtDiagnosis, region } = {}) {
  const a = fin(age), s = fin(sbp), tc = fin(totalChol), h = fin(hdl), g = fin(hba1c), e = fin(egfr), dx = fin(ageAtDiagnosis);
  const reg = String(region);
  const sex = onFlag(male) ? 'male' : 'female';
  if (a == null || s == null || tc == null || h == null || g == null || e == null || dx == null) {
    return { valid: false, band: '(enter age, age at diabetes diagnosis, systolic BP, total & HDL cholesterol in mmol/L, HbA1c in mmol/mol, eGFR, and region)', note: SCORE2DM_NOTE };
  }
  if (!SCORE2_REGIONS.includes(reg)) {
    return { valid: false, band: '(select a risk region: low / moderate / high / very-high)', note: SCORE2DM_NOTE };
  }
  // An HbA1c typed as a percentage (7.5) reads as 7.5 mmol/mol, an NGSP value of 2.8%, and the
  // model would answer from it; 20 mmol/mol is 4.0% NGSP, below any diagnosed diabetes.
  const a1cFault = g > 0 && g < 20
    ? `An HbA1c of ${g} mmol/mol is ${r1(g / 10.929 + 2.15)}% in NGSP units, below what type 2 diabetes allows. This model takes HbA1c in mmol/mol (IFCC); to convert a percentage, subtract 2.15 and multiply by 10.929.`
    : null;
  const sFault = fittedAgeFault(a, SCORE2DM_AGES, 'SCORE2-Diabetes') || sbpFault(s) || ageFault(a) || hdlFault(tc, h)
    || boundsAdvisory('eGFR', e)
    || gradeFault([['the HDL cholesterol in mmol/L', h, 0, 5], ['the total cholesterol in mmol/L', tc, null, 20],
      ['the HbA1c in mmol/mol', g, null, 200], ['the eGFR', e, null, 200], ['the age at diabetes diagnosis', dx, 0, 130]])
    || a1cFault
    || orderFault([['age at diabetes diagnosis', dx, 'current age', a, 'diabetes cannot be diagnosed at an age not yet reached.']]);
  if (sFault) return { valid: false, band: sFault, message: sFault, note: SCORE2DM_NOTE };
  const b = SCORE2DM_BETA[sex];
  const cage = (a - 60) / 5;
  const cdx = (dx - 50) / 5;
  const csbp = (s - 120) / 20;
  const cchol = tc - 6;
  const chdl = (h - 1.3) / 0.5;
  const ca1c = (g - 31) / 9.34;
  const cegfr = (Math.log(e) - 4.5) / 0.15;
  const sm = onFlag(smoker) ? 1 : 0;
  const lp = b.dm + b.dmAge * cage + b.age * cage + sm * (b.smoke + b.smokeAge * cage)
    + b.sbp * csbp + b.sbpAge * cage * csbp + b.chol * cchol + b.cholAge * cage * cchol
    + b.hdl * chdl + b.hdlAge * cage * chdl + b.dx * cdx + b.a1c * ca1c + b.a1cAge * cage * ca1c
    + b.egfr * cegfr + b.egfrAge * cage * cegfr + b.egfr2 * cegfr * cegfr;
  const uncal = survRisk(b.s0, lp);
  const [s1, s2] = SCORE2_SCALE[sex][reg];
  const fraction = recalibrate(uncal, s1, s2);
  const riskPct = r1(fraction * 100);
  return {
    valid: true,
    risk: riskPct,
    fraction,
    region: reg,
    sex,
    band: `SCORE2-Diabetes (${REGION_LABEL[reg]}-risk region): 10-year CVD risk ${edgePct(riskPct, fraction)}%.`,
    note: SCORE2DM_NOTE,
  };
}

// --- 2.3 mesa-chd - MESA 10-Year CHD Risk (with/without coronary calcium) -----
// Penalized Cox; raw (uncentered) inputs in mg/dL. White is the reference race.
// Risk = 1 - S0^exp(sum(beta*x)); with-CAC adds 0.2743*ln(CAC+1).
const MESA_NOCAC = { age: 0.0455, male: 0.7496, chinese: -0.5055, black: -0.2111, hispanic: -0.1900, diabetes: 0.5168, smoker: 0.4732, chol: 0.0053, hdl: -0.0140, lipidMed: 0.2473, sbp: 0.0085, bpMed: 0.3381, familyHx: 0.4522, s0: 0.99963 };
const MESA_CAC = { age: 0.0172, male: 0.4079, chinese: -0.3475, black: 0.0353, hispanic: -0.0222, diabetes: 0.3892, smoker: 0.3717, chol: 0.0043, hdl: -0.0114, lipidMed: 0.1206, sbp: 0.0066, bpMed: 0.2278, familyHx: 0.3239, cac: 0.2743, s0: 0.99833 };
const MESA_RACES = ['white', 'chinese', 'black', 'hispanic'];
const MESA_NOTE = 'MESA 10-year CHD risk (McClelland RL et al, J Am Coll Cardiol 2015; Multi-Ethnic Study of Atherosclerosis): coronary-heart-disease (MI, resuscitated cardiac arrest, CHD death, or revascularization with angina) risk from traditional factors AND, when entered, the Agatston coronary-artery-calcium score. Cholesterol in mg/dL; race is white (reference) / Chinese-American / African-American / Hispanic. The CAC term enters as 0.2743 x ln(CAC + 1). Reported with and without CAC so the calcium refinement is visible. A risk estimate, not a statin or CT-angiography order.';

export function mesaChd({ age, male, race, diabetes, smoker, totalChol, hdl, lipidMed, sbp, bpMed, familyHx, cac } = {}) {
  const a = fin(age), tc = fin(totalChol), h = fin(hdl), s = fin(sbp);
  const c = fin(cac);
  const rc = String(race);
  if (a == null || tc == null || h == null || s == null) {
    return { valid: false, band: '(enter age, total & HDL cholesterol in mg/dL, and systolic BP)', note: MESA_NOTE };
  }
  // spec-v1740: a negative HDL (clamped to 5 mg/dL) or a negative CAC (clamped to 0, a real and reassuring score) was read as
  // that floor; refused now. CAC 0 stays valid, and a CAC above 10000 still clamps as before.
  // spec-v1823: and the total-cholesterol envelope, which lib/bounds.js did not have until now.
  const sFault = boundsAdvisory('cholesterol', tc)
    || fittedAgeFault(a, MESA_AGES, 'The MESA risk score') || sbpFault(s) || ageFault(a) || hdlFault(tc, h)
    || gradeFault([['the HDL cholesterol in mg/dL', h, 0, 200], ['the coronary artery calcium score', c, 0, Infinity]]);
  if (sFault) return { valid: false, band: sFault, message: sFault, note: MESA_NOTE };
  const raceKey = MESA_RACES.includes(rc) ? rc : 'white';
  const flags = {
    male: onFlag(male) ? 1 : 0, diabetes: onFlag(diabetes) ? 1 : 0, smoker: onFlag(smoker) ? 1 : 0,
    lipidMed: onFlag(lipidMed) ? 1 : 0, bpMed: onFlag(bpMed) ? 1 : 0, familyHx: onFlag(familyHx) ? 1 : 0,
  };
  const aC = clamp(a, 18, 120), tcC = clamp(tc, 50, 600), hC = clamp(h, 5, 200), sC = clamp(s, 60, 300);
  const raceTerm = (k) => (raceKey === 'chinese' ? k.chinese : raceKey === 'black' ? k.black : raceKey === 'hispanic' ? k.hispanic : 0);
  const linNoCac = (k) => k.age * aC + k.male * flags.male + raceTerm(k) + k.diabetes * flags.diabetes
    + k.smoker * flags.smoker + k.chol * tcC + k.hdl * hC + k.lipidMed * flags.lipidMed
    + k.sbp * sC + k.bpMed * flags.bpMed + k.familyHx * flags.familyHx;
  const riskNoCac = r2(survRisk(MESA_NOCAC.s0, linNoCac(MESA_NOCAC)) * 100);
  let riskWithCac = null;
  if (c != null) {
    const cacC = clamp(c, 0, 10000);
    const lin = linNoCac(MESA_CAC) + MESA_CAC.cac * Math.log(cacC + 1);
    riskWithCac = r2(survRisk(MESA_CAC.s0, lin) * 100);
  }
  const band = riskWithCac != null
    ? `MESA 10-year CHD risk: ${riskWithCac}% with CAC ${Math.round(clamp(c, 0, 10000))}, ${riskNoCac}% without CAC.`
    : `MESA 10-year CHD risk: ${riskNoCac}% (without CAC; enter an Agatston score to refine).`;
  return { valid: true, riskNoCac, riskWithCac, race: raceKey, band, note: MESA_NOTE };
}

// --- 2.4 framingham-cvd - Framingham General CVD Risk (D'Agostino 2008) -------
// Sex-specific Cox on ln-transformed predictors (mg/dL chol, mmHg SBP). Vascular
// age = the age at which the reference profile (TC 180, HDL 45, SBP 125 untreated,
// non-smoker, non-diabetic) yields the same 10-year risk.
const FRAM = {
  male: { lnAge: 3.06117, lnChol: 1.12370, lnHdl: -0.93263, lnSbpUntreated: 1.93303, lnSbpTreated: 1.99881, smoker: 0.65451, diabetes: 0.57367, center: 23.9802, s0: 0.88936 },
  female: { lnAge: 2.32888, lnChol: 1.20904, lnHdl: -0.70833, lnSbpUntreated: 2.76157, lnSbpTreated: 2.82263, smoker: 0.52873, diabetes: 0.69154, center: 26.1931, s0: 0.95012 },
};
const FRAM_NOTE = 'Framingham general cardiovascular risk (D\'Agostino RB Sr et al, Circulation 2008; primary-care general-CVD profile): 10-year risk of coronary disease, stroke, peripheral artery disease, or heart failure from the sex-specific Cox model. Cholesterol in mg/dL, SBP in mmHg; the treated-BP coefficient is used when on antihypertensives. Validated for ages 30-74. "Vascular age" is the age at which an otherwise-normal-risk person (TC 180, HDL 45, SBP 125 untreated, non-smoker, non-diabetic) carries the same 10-year risk. A risk estimate, not a therapy order.';

function framLp(b, lnAge, lnChol, lnHdl, sbp, treated, sm, dm) {
  const bSbp = treated ? b.lnSbpTreated : b.lnSbpUntreated;
  return b.lnAge * lnAge + b.lnChol * lnChol + b.lnHdl * lnHdl + bSbp * Math.log(sbp) + b.smoker * sm + b.diabetes * dm;
}

export function framinghamCvd({ age, male, totalChol, hdl, sbp, bpTreated, smoker, diabetes } = {}) {
  const a = pos(age), tc = pos(totalChol), h = pos(hdl), s = pos(sbp);
  const sex = onFlag(male) ? 'male' : 'female';
  if (a == null || tc == null || h == null || s == null) {
    return { valid: false, band: '(enter age, total & HDL cholesterol in mg/dL, and systolic BP)', note: FRAM_NOTE };
  }
  // spec-v1823: the total-cholesterol envelope lib/bounds.js did not have until now. A total cholesterol
  // of 999999 was clamped to 600 by framLp's own clamp and scored as the top of the fitted range.
  const sFault = boundsAdvisory('cholesterol', tc)
    || fittedAgeFault(a, FRAMINGHAM_AGES, 'The Framingham general-CVD model') || sbpFault(s) || ageFault(a) || hdlFault(tc, h);
  if (sFault) return { valid: false, band: sFault, message: sFault, note: FRAM_NOTE };
  const b = FRAM[sex];
  const treated = onFlag(bpTreated);
  const sm = onFlag(smoker) ? 1 : 0;
  const dm = onFlag(diabetes) ? 1 : 0;
  const lp = framLp(b, Math.log(clamp(a, 20, 100)), Math.log(clamp(tc, 50, 600)), Math.log(clamp(h, 5, 200)), clamp(s, 60, 300), treated, sm, dm);
  const risk = survRisk(b.s0, lp - b.center);
  const riskPct = r1(risk * 100);
  // Vascular age: solve risk = 1 - S0^exp(lnAge*ln(A) + refConst - center) for A.
  const refConst = b.lnChol * Math.log(180) + b.lnHdl * Math.log(45) + b.lnSbpUntreated * Math.log(125);
  let vascAge = null;
  const u = clamp(risk, 1e-9, 1 - 1e-9);
  const target = Math.log(1 - u) / Math.log(b.s0); // = exp(lp_ref - center) > 0
  if (target > 0) {
    const lnA = (Math.log(target) - refConst + b.center) / b.lnAge;
    vascAge = r1(clamp(Math.exp(lnA), 20, 120));
  }
  return {
    valid: true,
    risk: riskPct,
    vascularAge: vascAge,
    sex,
    band: `Framingham 10-year general-CVD risk ${riskPct}%${vascAge != null ? ` (vascular age ${vascAge}).` : '.'}`,
    note: FRAM_NOTE,
  };
}

// --- 2.5 reynolds-risk - Reynolds Risk Score (Ridker 2007/2008) ---------------
// Women: linear age, HbA1c term if diabetic. Men: ln(age), no HbA1c (the men's
// derivation cohort excluded diabetics). Cholesterol mg/dL, hsCRP mg/L.
const REYNOLDS_NOTE = 'Reynolds Risk Score (Ridker PM et al, JAMA 2007 [women] / Circulation 2008 [men]): 10-year risk of MI, stroke, coronary revascularization, or cardiovascular death, adding high-sensitivity CRP and parental history of premature MI to the traditional factors. Cholesterol in mg/dL, hsCRP in mg/L. The women\'s model includes an HbA1c term for diabetics; the men\'s model was derived in non-diabetics (no HbA1c term, flag a diabetic man). A risk estimate, not a therapy order.';

export function reynoldsRisk({ age, male, sbp, smoker, totalChol, hdl, hsCrp, familyHx, diabetic, hba1c } = {}) {
  const a = pos(age), s = pos(sbp), tc = pos(totalChol), h = pos(hdl), crp = pos(hsCrp);
  if (a == null || s == null || tc == null || h == null || crp == null) {
    return { valid: false, band: '(enter age, systolic BP, total & HDL cholesterol in mg/dL, and hsCRP in mg/L)', note: REYNOLDS_NOTE };
  }
  const rsex = onFlag(male) ? 'male' : 'female';
  // spec-v1823: the total-cholesterol and CRP envelopes, both clamped away before this (tc to 600, the
  // hsCRP to 100 mg/L), so an impossible value scored as the top of the fitted range.
  const sFault = boundsAdvisory('cholesterol', tc) || boundsAdvisory('crp', crp)
    || fittedAgeFault(a, REYNOLDS_AGES[rsex], `The Reynolds Risk Score for ${rsex === 'male' ? 'men' : 'women'}`) || sbpFault(s) || ageFault(a) || hdlFault(tc, h);
  if (sFault) return { valid: false, band: sFault, message: sFault, note: REYNOLDS_NOTE };
  // spec-v2028: the women's model scores diabetes only through 0.134 x HbA1c, so a diabetic woman with the
  // HbA1c left blank was scored as if she had no diabetes (18.9% where an HbA1c of 7% gives 41.4%).
  // The range check sits above the branch, so an impossible HbA1c is refused whichever model reads it.
  const a1cFault = gradeFault([['the HbA1c in %', hba1c, 0, 25]]);
  if (a1cFault) return { valid: false, band: a1cFault, message: a1cFault, note: REYNOLDS_NOTE };
  if (!onFlag(male) && onFlag(diabetic)) {
    if (fin(hba1c) == null) {
      const m = 'Enter the HbA1c (%): the Reynolds model for women scores diabetes through the HbA1c, so without it she is scored as if she had no diabetes.';
      return { valid: false, band: m, message: m, note: REYNOLDS_NOTE };
    }
  }
  const aC = clamp(a, 20, 100), sC = clamp(s, 60, 300), tcC = clamp(tc, 50, 600), hC = clamp(h, 5, 200), crpC = clamp(crp, 0.01, 100);
  const sm = onFlag(smoker) ? 1 : 0;
  const fh = onFlag(familyHx) ? 1 : 0;
  let lp, s0, center;
  let diabeticManNote = null;
  if (onFlag(male)) {
    s0 = 0.8990; center = 33.097;
    lp = 4.385 * Math.log(aC) + 2.607 * Math.log(sC) + 0.963 * Math.log(tcC) - 0.772 * Math.log(hC) + 0.102 * Math.log(crpC) + 0.405 * sm + 0.541 * fh;
    if (onFlag(diabetic)) diabeticManNote = 'The men\'s Reynolds model was derived in non-diabetics; for a diabetic man it is outside its derivation population.';
  } else {
    s0 = 0.98634; center = 22.325;
    const dm = onFlag(diabetic);
    const a1c = dm ? fin(hba1c) : 0;
    lp = 0.0799 * aC + 3.137 * Math.log(sC) + 0.180 * Math.log(crpC) + 1.382 * Math.log(tcC) - 1.172 * Math.log(hC) + (dm ? 0.134 * a1c : 0) + 0.818 * sm + 0.438 * fh;
  }
  const risk = clamp(1 - Math.pow(s0, Math.exp(clamp(lp - center, -50, 50))), 0, 1);
  const riskPct = r1(risk * 100);
  return {
    valid: true,
    risk: riskPct,
    sex: onFlag(male) ? 'male' : 'female',
    band: `Reynolds 10-year cardiovascular risk ${riskPct}%.`,
    diabeticManNote,
    note: REYNOLDS_NOTE,
  };
}

// --- 2.6 non-hdl-remnant - Non-HDL & Remnant Cholesterol ----------------------
// non-HDL = TC - HDL; remnant = TC - HDL - LDL. Unit preserved (mg/dL or mmol/L).
const NONHDL_NOTE = 'Non-HDL and remnant cholesterol (Varbo A et al, J Am Coll Cardiol 2013): non-HDL = total cholesterol - HDL (all atherogenic, apoB-containing lipoproteins); remnant = total cholesterol - HDL - LDL (the cholesterol carried by triglyceride-rich remnant particles). The unit you enter (mg/dL or mmol/L) is preserved. Guideline non-HDL targets run ~30 mg/dL above the matching LDL goal (e.g. non-HDL < 130 mg/dL for an LDL < 100 goal). An arithmetic identity, not a risk model or therapy order.';

export function nonHdlRemnant({ totalChol, hdl, ldl, unit } = {}) {
  const tc = fin(totalChol), h = fin(hdl), l = fin(ldl);
  const u = unit === 'mmol' ? 'mmol/L' : 'mg/dL';
  const target = u === 'mmol/L' ? 3.4 : 130;
  if (tc == null || h == null) {
    return { valid: false, band: '(enter total and HDL cholesterol)', note: NONHDL_NOTE };
  }
  // spec-v2028: an HDL of -1 added to the non-HDL (TC 200, HDL -1 read 201) and a negative LDL inflated the
  // remnant; neither is a measurement.
  { const f = gradeFault([['the HDL cholesterol', hdl, 0, Infinity], ['the LDL cholesterol', ldl, 0, Infinity]]); if (f) return { valid: false, band: f, message: f, note: NONHDL_NOTE }; }
  { const f = orderFault([['HDL cholesterol', h, 'total cholesterol', tc, 'HDL is part of the total cholesterol, so it cannot be higher.'], ['LDL cholesterol', l, 'total cholesterol', tc, 'LDL is part of the total cholesterol, so it cannot be higher.']]); if (f) return { valid: false, band: f, message: f, note: NONHDL_NOTE }; }
  // spec-v1823: the total-cholesterol envelope, applied in the unit the envelope is stated in. This tile's
  // own select rescales all three lipids, so the agent surface cannot carry a static declaration for the
  // field (the category probe-undeclared-cap counts apart) -- but the LIBRARY knows which unit was chosen,
  // and 38.67 mg/dL to the mmol/L is the conversion for cholesterol specifically.
  { const f = boundsAdvisory('cholesterol', u === 'mmol/L' ? tc * 38.67 : tc); if (f) return { valid: false, band: f, message: f, note: NONHDL_NOTE }; }
  const nonHdl = r2(tc - h);
  let remnant = null;
  let implausible = false;
  if (l != null) {
    remnant = r2(tc - h - l);
    if (remnant < 0) implausible = true;
  }
  const targetTxt = nonHdl < target ? `below the ${target} ${u} guideline target` : `at or above the ${target} ${u} guideline target`;
  let band;
  if (remnant == null) {
    band = `Non-HDL cholesterol ${nonHdl} ${u} (${targetTxt}). Enter LDL to compute remnant cholesterol.`;
  } else if (implausible) {
    band = `Non-HDL cholesterol ${nonHdl} ${u}. Remnant is negative (LDL + HDL exceeds total) -- recheck the entered values.`;
  } else {
    band = `Non-HDL ${nonHdl} ${u} (${targetTxt}); remnant cholesterol ${remnant} ${u}.`;
  }
  return { valid: true, nonHdl, remnant, unit: u, target, implausible, band, note: NONHDL_NOTE };
}

// --- spec-v2000 hisayama-ascvd - Hisayama ASCVD score (Honda 2022) ------------------------
// Honda T, Chen S, Hata J, et al. Development and validation of a risk prediction model for
// atherosclerotic cardiovascular disease in Japanese adults: the Hisayama Study. J Atheroscler
// Thromb. 2022;29(3):345-361 (open access, PMC8894117). 2,454 adults aged 40-84 without CVD,
// followed 24 years. The simplified score (Fig. 1, Supplemental Table 3) and its formula
// P = 1 - 0.9696^exp((total score + age points) x 0.144 - 2.4767), the baseline survival
// already corrected for the competing risk of death. The non-HDL alternative (Fig. 1 footnote)
// swaps the LDL points for non-HDL points. The same points and formula are restated in the
// CRAN package Jcvrisk 0.1.3 (hisayama()), which this was checked against.
export const HISAYAMA_AGES = { min: 40, max: 84 };
const HISAYAMA_YN = ['no', 'yes'];
export const HISAYAMA_LIPID_TYPES = ['ldl', 'non-hdl'];
const HISAYAMA_NOTE = 'Hisayama ASCVD score (Honda T, et al. J Atheroscler Thromb 2022;29:345-361; the Hisayama Study, Japan): 10-year risk of a first coronary heart disease or atherothrombotic brain infarction, for Japanese adults aged 40-84 without cardiovascular disease, from the point score and its published formula. Bands as the paper colors them: low under 2%, middle 2% to under 10%, high 10% or more. Fitted on a Japanese cohort; it is not calibrated to other populations. A risk estimate, not a treatment order.';
const band = (v, cuts) => cuts.filter((c) => v >= c).length;
export function hisayamaAscvd({ age, male, sbp, diabetes, hdl, lipidType, chol, proteinuria, smoker, exercise } = {}) {
  const a = fin(age), s = fin(sbp), h = fin(hdl), c = fin(chol);
  const fail = (t) => ({ valid: false, band: t, message: t, note: HISAYAMA_NOTE });
  const asks = [];
  if (a == null) asks.push('age');
  if (male === undefined || male === null || male === '') asks.push('sex');
  if (s == null) asks.push('systolic blood pressure');
  if (h == null) asks.push('HDL cholesterol');
  if (!HISAYAMA_LIPID_TYPES.includes(lipidType)) asks.push('which cholesterol is entered (LDL or non-HDL)');
  if (c == null) asks.push('the LDL or non-HDL cholesterol value');
  const yn = { diabetes, proteinuria, smoker, exercise };
  const ynName = { diabetes: 'diabetes', proteinuria: 'proteinuria', smoker: 'current smoking', exercise: 'regular exercise' };
  for (const k of Object.keys(yn)) if (!HISAYAMA_YN.includes(yn[k])) asks.push(ynName[k]);
  if (asks.length) return fail(`Enter ${asks.join(', ')}.`);
  const fault = fittedAgeFault(a, HISAYAMA_AGES, 'The Hisayama score') || ageFault(a) || sbpFault(s)
    || boundsAdvisory('cholesterol', c)
    || gradeFault([['the HDL cholesterol in mg/dL', h, 0, 200]]);
  if (fault) return fail(fault);
  const isMale = onFlag(male);
  const parts = [
    ['sex', isMale ? 7 : 0],
    ['systolic BP', band(s, [120, 130, 140, 160])],
    ['diabetes', diabetes === 'yes' ? 3 : 0],
    ['HDL', h >= 60 ? 0 : h >= 40 ? 1 : 2],
    [lipidType === 'ldl' ? 'LDL' : 'non-HDL', band(c, lipidType === 'ldl' ? [120, 140, 160] : [150, 170, 190])],
    ['proteinuria', proteinuria === 'yes' ? 4 : 0],
    ['smoking', smoker === 'yes' ? 2 : 0],
    ['no regular exercise', exercise === 'yes' ? 0 : 2],
  ];
  const score = parts.reduce((t, [, p]) => t + p, 0);
  const agePts = a < 50 ? 0 : a < 60 ? 5 : a < 70 ? 11 : a < 80 ? 16 : 20;
  const total = score + agePts;
  const risk = r1(survRisk(0.9696, total * 0.144 - 2.4767) * 100);
  const cat = risk < 2 ? 'low' : risk < 10 ? 'middle' : 'high';
  const drivers = parts.filter(([, p]) => p > 0).map(([n, p]) => `${n} ${p}`).join(', ');
  return {
    valid: true, score, agePoints: agePts, total, risk, category: cat, abnormal: cat === 'high',
    band: `Hisayama 10-year ASCVD risk ${risk}% (${cat} risk): ${score} points plus ${agePts} for age = ${total}.`,
    detail: drivers ? `Points: ${drivers}.` : 'No points from the risk factors.',
    note: HISAYAMA_NOTE,
  };
}

// --- spec-v2001 who-cvd-risk - WHO 2019 CVD risk, laboratory-based (Kaptoge 2019) ------------
// Constants and their provenance: lib/who-cvd-data.js. Uncalibrated risk 1 - S0^exp(LP) for MI/CHD
// death and for stroke from the derivation model (age centered at 60, SBP at 120 mmHg, total
// cholesterol at 6 mmol/L, each with its age interaction), each recalibrated on the cloglog scale
// to the region's 2017 incidence, then combined assuming independence. Derived on ages 40-80
// without known CVD; WHO prints the charts for 40-74.
import { WHO_LAB_COEF, WHO_LAB_CAL_2017 } from './who-cvd-data.js';
export const WHO_CVD_AGES = { min: 40, max: 80 };
export const WHO_CVD_REGIONS = Object.keys(WHO_LAB_CAL_2017);
const WHO_CVD_NOTE = 'WHO cardiovascular disease risk, laboratory-based model (Kaptoge S, et al. Lancet Glob Health 2019;7:e1332-e1345; the 2020 HEARTS charts): 10-year risk of fatal or non-fatal myocardial infarction or stroke, recalibrated to one of 21 world regions (2017 incidence). For adults aged 40-80 without known cardiovascular disease; WHO prints the charts for 40-74. Total cholesterol in mmol/L (divide mg/dL by 38.67). Risk levels as the charts color them: under 5%, 5% to under 10%, 10% to under 20%, 20% to under 30%, 30% or more. A risk estimate, not a treatment order.';
export function whoCvdRisk({ age, male, sbp, totalChol, smoker, diabetes, region } = {}) {
  const a = fin(age), s = fin(sbp), tc = fin(totalChol);
  const fail = (t) => ({ valid: false, band: t, message: t, note: WHO_CVD_NOTE });
  const asks = [];
  if (a == null) asks.push('age');
  if (male === undefined || male === null || male === '') asks.push('sex');
  if (s == null) asks.push('systolic blood pressure');
  if (tc == null) asks.push('total cholesterol');
  if (!['no', 'yes'].includes(smoker)) asks.push('current smoking');
  if (!['no', 'yes'].includes(diabetes)) asks.push('diabetes');
  if (!WHO_CVD_REGIONS.includes(region)) asks.push('the world region');
  if (asks.length) return fail(`Enter ${asks.join(', ')}.`);
  const fault = fittedAgeFault(a, WHO_CVD_AGES, 'The WHO model') || ageFault(a) || sbpFault(s)
    || (tc <= 0 || tc > 130 ? 'Total cholesterol must be greater than 0 and at most 130 mmol/L (mg/dL divided by 38.67). Check the value entered.' : null);
  if (fault) return fail(fault);
  const sex = onFlag(male) ? 'male' : 'female';
  const ac = a - 60, sc = s - 120, cc = tc - 6, smk = smoker === 'yes' ? 1 : 0, dm = diabetes === 'yes' ? 1 : 0;
  const unc = (b) => survRisk(b.s0, b.age * ac + b.chol * cc + b.sbp * sc + b.smoking * smk + b.diabetes * dm
    + b.cholAge * cc * ac + b.sbpAge * sc * ac + b.smokingAge * smk * ac + b.diabetesAge * dm * ac);
  const [c1, s1, c2, s2] = WHO_LAB_CAL_2017[region][sex];
  const chd = recalibrate(unc(WHO_LAB_COEF.chd[sex]), c1, s1);
  const stroke = recalibrate(unc(WHO_LAB_COEF.stroke[sex]), c2, s2);
  const exact = (1 - (1 - chd) * (1 - stroke)) * 100;
  const risk = r1(exact);
  const level = exact < 5 ? 'under 5%' : exact < 10 ? '5% to under 10%' : exact < 20 ? '10% to under 20%' : exact < 30 ? '20% to under 30%' : '30% or more';
  return {
    valid: true, risk, chartPercent: Math.round(exact), level, abnormal: exact >= 20,
    band: `WHO 10-year cardiovascular disease risk ${risk}% (risk level ${level}).`,
    note: WHO_CVD_NOTE,
  };
}

// --- spec-v2002 who-cvd-risk-nonlab - WHO 2019 CVD risk, non-laboratory-based -------------------
// The same construction as whoCvdRisk with body-mass index (centered at 25 kg/m2, with its age
// interaction) in place of total cholesterol and diabetes; constants in lib/who-cvd-data.js.
import { WHO_NONLAB_COEF, WHO_NONLAB_CAL_2017 } from './who-cvd-data.js';
const WHO_CVD_NONLAB_NOTE = 'WHO cardiovascular disease risk, non-laboratory-based model (Kaptoge S, et al. Lancet Glob Health 2019;7:e1332-e1345; the 2020 HEARTS charts): 10-year risk of fatal or non-fatal myocardial infarction or stroke from age, sex, systolic BP, smoking and body-mass index, recalibrated to one of 21 world regions (2017 incidence), for settings without a cholesterol test. WHO advises the laboratory-based chart where cholesterol can be measured, and the non-laboratory chart does not take diabetes into account. For adults aged 40-80 without known cardiovascular disease; WHO prints the charts for 40-74. Risk levels as the charts color them: under 5%, 5% to under 10%, 10% to under 20%, 20% to under 30%, 30% or more. A risk estimate, not a treatment order.';
export function whoCvdRiskNonLab({ age, male, sbp, bmi, smoker, region } = {}) {
  const a = fin(age), s = fin(sbp), b = fin(bmi);
  const fail = (t) => ({ valid: false, band: t, message: t, note: WHO_CVD_NONLAB_NOTE });
  const asks = [];
  if (a == null) asks.push('age');
  if (male === undefined || male === null || male === '') asks.push('sex');
  if (s == null) asks.push('systolic blood pressure');
  if (b == null) asks.push('body-mass index');
  if (!['no', 'yes'].includes(smoker)) asks.push('current smoking');
  if (!WHO_CVD_REGIONS.includes(region)) asks.push('the world region');
  if (asks.length) return fail(`Enter ${asks.join(', ')}.`);
  const fault = fittedAgeFault(a, WHO_CVD_AGES, 'The WHO model') || ageFault(a) || sbpFault(s) || boundsAdvisory('bmi', b);
  if (fault) return fail(fault);
  const sex = onFlag(male) ? 'male' : 'female';
  const ac = a - 60, sc = s - 120, bc = b - 25, smk = smoker === 'yes' ? 1 : 0;
  const unc = (k) => survRisk(k.s0, k.age * ac + k.bmi * bc + k.sbp * sc + k.smoking * smk
    + k.bmiAge * bc * ac + k.sbpAge * sc * ac + k.smokingAge * smk * ac);
  const [c1, s1, c2, s2] = WHO_NONLAB_CAL_2017[region][sex];
  const exact = (1 - (1 - recalibrate(unc(WHO_NONLAB_COEF.chd[sex]), c1, s1)) * (1 - recalibrate(unc(WHO_NONLAB_COEF.stroke[sex]), c2, s2))) * 100;
  const risk = r1(exact);
  const level = exact < 5 ? 'under 5%' : exact < 10 ? '5% to under 10%' : exact < 20 ? '10% to under 20%' : exact < 30 ? '20% to under 30%' : '30% or more';
  return {
    valid: true, risk, chartPercent: Math.round(exact), level, abnormal: exact >= 20,
    band: `WHO 10-year cardiovascular disease risk ${risk}% (risk level ${level}), non-laboratory chart.`,
    note: WHO_CVD_NONLAB_NOTE,
  };
}

// --- spec-v2003 va-women-cvd - VA women CVD risk score (Jeon-Slaughter 2021) ---------------------
// Race-stratified Cox models from 69,574 women veterans and service members aged 30-79 (JAHA 2021;
// 10:e019217, PMC8174271): Table 3 coefficients, Table 1 means, Table 5 S(10). Treated SBP is an
// interaction of antihypertensive use with ln SBP (the paper's Methods), and only the continuous
// terms are centered, as in the authors' own R package (CRAN vaRiskScore). That reading reproduces
// all 8 White and Hispanic risks the paper prints in Table 5; of its 4 Black risks the formula gives
// 4.5/9.5 against a printed 4.4/9.2 (the 5.7 matches; the printed 11.4 against 11.8): see spec-v2003.
const VA_WOMEN = Object.freeze({
  white: { lnAge: 2.399, lnTc: 0.024, lnHdl: -1.350, lnSbpTreated: -0.208, lnSbp: 1.008, smoker: 0.072, diabetes: 0.425, depression: 0.244, treated: 1.263, mean: [47.27, 198.63, 53.48, 124.69], s10: 0.9438 },
  black: { lnAge: 2.058, lnTc: 0.180, lnHdl: -1.339, lnSbpTreated: 1.246, lnSbp: 0.411, smoker: -0.020, diabetes: 0.276, depression: 0.231, treated: -5.795, mean: [45.49, 192.09, 56.69, 128.02], s10: 0.9442 },
  hispanic: { lnAge: 2.191, lnTc: 0.099, lnHdl: -1.225, lnSbpTreated: -3.714, lnSbp: 0.653, smoker: 0.356, diabetes: 0.315, depression: 0.311, treated: 18.290, mean: [44.64, 195.47, 53.85, 123.39], s10: 0.9542 },
});
export const VA_WOMEN_RACES = Object.keys(VA_WOMEN);
export const VA_WOMEN_AGES = { min: 30, max: 79 };
const VA_WOMEN_NOTE = 'VA women cardiovascular disease risk score (Jeon-Slaughter H, et al. J Am Heart Assoc 2021;10:e019217): 10-year risk of a first non-fatal myocardial infarction, non-fatal stroke or cardiac death, from race-stratified models fitted on 69,574 White, Black and Hispanic women veterans and service members aged 30-79 in VA care. It adds major depression to the pooled-cohort risk factors. Cholesterol in mg/dL. The paper sets no treatment threshold on this score. A risk estimate, not a treatment order.';
export function vaWomenCvd({ race, age, totalChol, hdl, sbp, bpTreated, smoker, diabetes, depression } = {}) {
  const a = fin(age), tc = fin(totalChol), h = fin(hdl), s = fin(sbp);
  const fail = (t) => ({ valid: false, band: t, message: t, note: VA_WOMEN_NOTE });
  const yn = (v) => ['no', 'yes'].includes(v);
  const asks = [];
  if (!VA_WOMEN_RACES.includes(race)) asks.push('race/ethnicity');
  if (a == null) asks.push('age');
  if (tc == null) asks.push('total cholesterol');
  if (h == null) asks.push('HDL cholesterol');
  if (s == null) asks.push('systolic blood pressure');
  if (!yn(bpTreated)) asks.push('blood-pressure treatment');
  if (!yn(smoker)) asks.push('current smoking');
  if (!yn(diabetes)) asks.push('diabetes');
  if (!yn(depression)) asks.push('major depression');
  if (asks.length) return fail(`Enter ${asks.join(', ')}.`);
  const fault = fittedAgeFault(a, VA_WOMEN_AGES, 'The VA women score') || ageFault(a) || sbpFault(s)
    || boundsAdvisory('cholesterol', tc)
    || (h <= 0 || h > 200 ? 'HDL cholesterol must be greater than 0 and at most 200 mg/dL. Check the value entered.' : null)
    || hdlFault(tc, h);
  if (fault) return fail(fault);
  const k = VA_WOMEN[race], l = Math.log, trt = bpTreated === 'yes' ? 1 : 0;
  const lp = k.lnAge * l(a / k.mean[0]) + k.lnTc * l(tc / k.mean[1]) + k.lnHdl * l(h / k.mean[2])
    + k.lnSbp * l(s / k.mean[3]) + k.lnSbpTreated * l(s) * trt + k.treated * trt
    + k.smoker * (smoker === 'yes' ? 1 : 0) + k.diabetes * (diabetes === 'yes' ? 1 : 0) + k.depression * (depression === 'yes' ? 1 : 0);
  const risk = r1(survRisk(k.s10, lp) * 100);
  return {
    valid: true, risk,
    band: `VA women 10-year cardiovascular disease risk ${risk}%.`,
    note: VA_WOMEN_NOTE,
  };
}

// --- spec-v2004 smart2 - SMART2 recurrent ASCVD risk (Hageman 2022) ---------------------------------
// Fine-Gray model for non-fatal MI, non-fatal stroke or vascular death in people with established
// ASCVD, recalibrated to a world region (Eur Heart J 2022;43:1715, PMC9312860). Coefficients, the
// 10-year baseline risk, the mean linear predictor and the regional expected/observed ratios are
// Supplementary Table 2; risk = 1 - (1 - base10)^exp(LP - LPmean - ln(E/O ratio)) (Supplementary
// Tables 2 and 3). The supplement prints the SBP coefficient per 10 mmHg (0.018913154); per mmHg it is
// 0.0018913154, which the paper's Table 2 (HR 1.02 per 10 mmHg) and the authors' own worked example
// (github.com/JorisHolt/extended_SMART2: 25% for its example patient) both require. Logs are natural;
// non-HDL cholesterol in mmol/L, hsCRP in mg/L.
const SMART2_B = Object.freeze({
  aaa: 0.330356631, age: -0.03496022, ageSq: 0.000551072, antithrombotic: -0.21072103, cad: 0.294701954,
  egfr: -0.03967521, egfrSq: 0.000218613, lnCrp: 0.151760173, smoker: 0.345583271, cevd: 0.34831786,
  diabetes: 0.318170659, lnNonHdl: 0.540364249, pad: 0.22446658, sbp: 0.0018913154, male: 0.287658743,
  years: 0.047699585, yearsSq: -0.00164973,
});
const SMART2_BASE10 = 0.165822797, SMART2_LP_MEAN = -0.0463729;
const SMART2_EO = Object.freeze({
  europe_low: 0.81590, europe_moderate: 0.6973285, europe_high: 0.5085825, europe_very_high: 0.2285371,
  asia: 0.4043255, australia: 1.0040808, japan: 0.8825678, north_america: 0.4714961, latin_america: 0.5075670,
});
export const SMART2_REGIONS = Object.keys(SMART2_EO);
export const SMART2_AGES = { min: 40, max: 80 };
export const SMART2_CRP_MAX = BOUNDS.crp.max;
const SMART2_NOTE = 'SMART2 (Hageman SHJ, et al. Eur Heart J 2022;43:1715-1727), the recurrent-event model the 2021 ESC prevention guideline uses for people with established atherosclerotic cardiovascular disease: 10-year risk of non-fatal myocardial infarction, non-fatal stroke or vascular death, recalibrated to a world region. For ages 40-80 with coronary, cerebrovascular or peripheral artery disease or an abdominal aortic aneurysm. Non-HDL cholesterol in mmol/L (total minus HDL; mg/dL divided by 38.67), hsCRP in mg/L. eGFR and the years since diagnosis enter squared, so the formula\'s risk is lowest at an eGFR near 91 and highest about 14 years after the first diagnosis, and past about 29 years it falls below that of a new diagnosis: a shape of the fitted curve (derivation cohort eGFR 77 ± 18), not a measured protection. A risk estimate, not a treatment order.';
export function smart2Risk({ region, age, male, smoker, diabetes, sbp, nonHdl, egfr, crp, years, cad, cevd, pad, aaa, antithrombotic } = {}) {
  const a = fin(age), s = fin(sbp), nh = fin(nonHdl), g = fin(egfr), c = fin(crp), y = fin(years);
  const fail = (t) => ({ valid: false, band: t, message: t, note: SMART2_NOTE });
  const yn = (v) => ['no', 'yes'].includes(v);
  const asks = [];
  if (!SMART2_REGIONS.includes(region)) asks.push('the risk region');
  if (a == null) asks.push('age');
  if (male === undefined || male === null || male === '') asks.push('sex');
  if (!yn(smoker)) asks.push('current smoking');
  if (!yn(diabetes)) asks.push('diabetes');
  if (s == null) asks.push('systolic blood pressure');
  if (nh == null) asks.push('non-HDL cholesterol');
  if (g == null) asks.push('eGFR');
  if (c == null) asks.push('hsCRP');
  if (y == null) asks.push('years since the first diagnosis');
  for (const [v, w] of [[cad, 'coronary artery disease'], [cevd, 'cerebrovascular disease'], [pad, 'peripheral artery disease'], [aaa, 'abdominal aortic aneurysm'], [antithrombotic, 'antiplatelet or anticoagulant use']]) if (!yn(v)) asks.push(w);
  if (asks.length) return fail(`Enter ${asks.join(', ')}.`);
  if (![cad, cevd, pad, aaa].includes('yes')) return fail('SMART2 is for people with established atherosclerotic disease: at least one of coronary, cerebrovascular or peripheral artery disease or an abdominal aortic aneurysm. Without one, use a primary-prevention score such as SCORE2.');
  const fault = fittedAgeFault(a, SMART2_AGES, 'SMART2') || ageFault(a) || sbpFault(s)
    || (nh <= 0 || nh > 130 ? 'Non-HDL cholesterol must be greater than 0 and at most 130 mmol/L (mg/dL divided by 38.67). Check the value entered.' : null)
    || (g <= 0 || g > 200 ? 'eGFR must be greater than 0 and at most 200 mL/min/1.73 m². Check the value entered.' : null)
    || (c <= 0 || c > BOUNDS.crp.max ? `hsCRP must be greater than 0 and at most ${BOUNDS.crp.max} mg/L. Check the value entered.` : null)
    || (y < 0 ? 'Years since the first diagnosis cannot be negative. Check the value entered.' : null)
    || orderFault([['number of years since the first diagnosis', y, 'age', a, 'The disease cannot have been diagnosed before birth.']]);
  if (fault) return fail(fault);
  const b = SMART2_B, f = (v) => (v === 'yes' ? 1 : 0);
  const lp = b.age * a + b.ageSq * a * a + b.male * (onFlag(male) ? 1 : 0) + b.smoker * f(smoker) + b.diabetes * f(diabetes)
    + b.sbp * s + b.lnNonHdl * Math.log(nh) + b.egfr * g + b.egfrSq * g * g + b.lnCrp * Math.log(c)
    + b.years * y + b.yearsSq * y * y + b.cad * f(cad) + b.cevd * f(cevd) + b.pad * f(pad) + b.aaa * f(aaa)
    + b.antithrombotic * f(antithrombotic);
  const risk = r1(survRisk(1 - SMART2_BASE10, lp - SMART2_LP_MEAN - Math.log(SMART2_EO[region])) * 100);
  return { valid: true, risk, band: `SMART2 10-year risk of a recurrent cardiovascular event ${risk}%.`, note: SMART2_NOTE };
}

// --- spec-v2005 globorisk - Globorisk national CVD risk, laboratory-based -------------------------
// The authors' formula (R function globorisk(), github.com/boyercb/globorisk): each year t = 0..9, the
// hazard is exp(LP_t) times the country's annual CVD rate for the band of age + t, where LP_t centers
// SBP/10, total cholesterol, diabetes and smoking on the country's means for the person's age band and
// carries age-varying interactions (age + t); risk = 1 - exp(-sum of the hazards). Age is taken in whole
// years, as the authors' code truncates it. The data (lib/globorisk-data.js) is large and is passed in,
// so the page can load it on demand.
import { GLOBORISK_COUNTRIES } from './globorisk-countries.js';
export { GLOBORISK_COUNTRIES };
export const GLOBORISK_ISOS = GLOBORISK_COUNTRIES.map(([iso]) => iso);
export const GLOBORISK_AGES = { min: 40, max: 80 };
const GLOBORISK_NAME = new Map(GLOBORISK_COUNTRIES);
const GLOBORISK_NOTE = 'Globorisk, laboratory-based (Hajifathalian K, Ueda P, et al. Lancet Diabetes Endocrinol 2015;3:339-355; Ueda P, et al. 2017;5:196-213): 10-year risk of fatal or non-fatal cardiovascular disease (heart attack or stroke), recalibrated to the chosen country\'s 2015 risk-factor levels and cardiovascular disease rates, as the published Globorisk country charts are. For adults aged 40-80 without known cardiovascular disease. Total cholesterol in mmol/L (mg/dL divided by 38.67). Chart levels: under 5%, 5-9%, 10-19%, 20-29%, 30-39%, 40-49%, 50% or more. A risk estimate, not a treatment order.';
export function globoriskRisk({ country, age, male, sbp, totalChol, smoker, diabetes } = {}, data) {
  const a = fin(age), s = fin(sbp), tc = fin(totalChol);
  const fail = (t) => ({ valid: false, band: t, message: t, note: GLOBORISK_NOTE });
  const asks = [];
  if (!GLOBORISK_ISOS.includes(country)) asks.push('the country');
  if (a == null) asks.push('age');
  if (male === undefined || male === null || male === '') asks.push('sex');
  if (s == null) asks.push('systolic blood pressure');
  if (tc == null) asks.push('total cholesterol');
  if (!['no', 'yes'].includes(smoker)) asks.push('current smoking');
  if (!['no', 'yes'].includes(diabetes)) asks.push('diabetes');
  if (asks.length) return fail(`Enter ${asks.join(', ')}.`);
  const fault = fittedAgeFault(a, GLOBORISK_AGES, 'Globorisk') || ageFault(a) || sbpFault(s)
    || (tc <= 0 || tc > 130 ? 'Total cholesterol must be greater than 0 and at most 130 mmol/L (mg/dL divided by 38.67). Check the value entered.' : null);
  if (fault) return fail(fault);
  if (!data) return { valid: false, band: 'Loading the country data.', note: GLOBORISK_NOTE };
  const woman = onFlag(male) ? 0 : 1, e = data.data[country][woman ? 'f' : 'm'], b = data.coef;
  const ag = Math.trunc(a), agec = Math.trunc(ag / 5) - 7;
  const [msbp, mtc, mdm, msmk] = e.m[agec - 1];
  const sc = s / 10 - msbp, tcc = tc - mtc, dmc = (diabetes === 'yes' ? 1 : 0) - mdm, smc = (smoker === 'yes' ? 1 : 0) - msmk;
  let hazard = 0;
  for (let t = 0; t < 10; t++) {
    const j = Math.trunc((ag + t) / 5) - 7, band = Math.min(j <= agec ? agec : j, 10);
    const lp = sc * b.main_sbpc + tcc * b.main_tcc + dmc * b.main__Idm_1 + smc * b.main_smok + woman * (dmc * b.main_sexdm + smc * b.main_sexsmok)
      + (ag + t) * (sc * b.tvc_sbpc + tcc * b.tvc_tcc + dmc * b.tvc_dm + smc * b.tvc_smok);
    hazard += Math.exp(lp) * e.r[t][band - 1];
  }
  // The level is read from the figure the sentence prints, so a 4.97% shown as 5% is not called "under 5%".
  const exact = (1 - Math.exp(-hazard)) * 100, risk = r1(exact);
  const level = risk < 5 ? 'under 5%' : risk < 10 ? '5-9%' : risk < 20 ? '10-19%' : risk < 30 ? '20-29%' : risk < 40 ? '30-39%' : risk < 50 ? '40-49%' : '50% or more';
  return {
    valid: true, risk, chartPercent: Math.round(exact), level, abnormal: risk >= 20,
    band: `Globorisk 10-year cardiovascular disease risk ${risk}% (chart level ${level}), ${GLOBORISK_NAME.get(country)}.`,
    note: GLOBORISK_NOTE,
  };
}
