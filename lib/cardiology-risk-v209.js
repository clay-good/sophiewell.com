// spec-v209: advanced cardiology risk-equation & prognosis instruments (Advanced
// Prognostic & Risk-Equation Instruments program, spec-v209 §1.1). Every id was
// verified absent by a direct scan of app.js first (spec-v85 §6.2). None
// duplicates a live tile; v209 runs no AI and makes no runtime network call.
// These estimate risk/prognosis — they are NOT an ICD referral, device order,
// transplant listing, or anticoagulation order (spec-v11 §5.3). Shipped one tile
// at a time per an active /goal.
//
//   hcmRiskScd - HCM Risk-SCD (5-year sudden-cardiac-death risk)
//   chargeAf   - CHARGE-AF (5-year incident atrial fibrillation risk)
//   arvcRisk   - ARVC 5-year ventricular-arrhythmia model (2022 republication)
//
// The proposed `mecki` tile is NOT built here: it is already live (shipped by
// spec-v202, lib/cvrisk-engines-v202.js) — the spec-v85 §6.2 collision re-check
// found it, so v209 does not duplicate it. The proposed `seattle-hf` tile is
// deferred (its full coefficient / baseline-survival / device-modifier set is not
// reproducible from >= 2 open sources, spec-v97 — the same deferral taken at
// spec-v202).
//
// COEFFICIENTS / BASELINE-SURVIVAL TERMS RE-FETCHED, NEVER RECALLED (spec-v97),
// each cross-verified across >= 2 independent open sources at implementation:
//   - HCM Risk-SCD (O'Mahony C, Jichi F, Pavlou M, et al, Eur Heart J
//     2014;35(30):2010-2020): 5-year SCD probability = 1 − 0.998^exp(PI), with
//     the prognostic index PI = 0.15939858·MWT − 0.00294271·MWT² + 0.0259082·LA
//     + 0.00446131·maxLVOT + 0.4583082·FHxSCD + 0.82639195·NSVT + 0.71650361·
//     syncope − 0.01799934·age. Coefficients and the 0.998 baseline reproduced
//     identically across the ESC/Medscape/QxMD calculators. ESC bands: < 4% low,
//     4–6% intermediate, ≥ 6% high 5-year risk. Validated domain: age ≥ 16, no
//     prior cardiac arrest / sustained VT, no maximal wall thickness ≥ 35 mm, no
//     prior ICD.
//   - ARVC 5-year VA model (Cadrin-Tourigny J, Bosman LP, Nozza A, et al, Eur
//     Heart J 2022;43(32):e1-e9, doi:10.1093/eurheartj/ehac180): 5-year
//     sustained-VA probability = 1 − 0.8396^exp(LP), with
//     LP = 0.488·male − 0.022·age + 0.657·recentSyncope + 0.811·NSVT
//     + 0.170·ln(24 h PVC count) + 0.113·(anterior + inferior leads with TWI)
//     − 0.025·RVEF.
//     READ THE RETRACTION FIRST (spec-v1914). The 2019 original this spec cited
//     (Eur Heart J 2019;40(23):1850-1858, doi:10.1093/eurheartj/ehz103) is
//     RETRACTED AND REPUBLISHED; PubMed carries it under that exact title. The
//     coefficients above are the 2022 republication's, NOT the retracted paper's.
//     Cross-verified three ways: the republication's own formula (PMC9392651),
//     an independent external-validation paper that restates it verbatim
//     (PMC9392650, Eur Heart J 2022), and the republication's own hazard-ratio
//     table -- every coefficient is the log of its published HR (male 1.63 →
//     0.488, syncope 1.93 → 0.657, NSVT 2.25 → 0.811, PVC(ln) 1.19 → 0.170,
//     TWI 1.12 → 0.113), which is an arithmetic check on the transcription.
//     Only the 5-year S0 is in the main text; the 1-4 year terms are in
//     supplementary Table S7, which is not readable here, so ONLY 5-year risk
//     is offered. The source endorses NO ICD threshold -- it evaluates a range
//     of them (Figure 3) -- so this tile asserts no cutoff.

import { num, r2, gradeFault, orderFault } from './num.js';
import { dpSafe } from './cut-display.js';
import { BOUNDS } from './bounds.js';
import { fittedAgeFault } from './cvrisk-v103.js';

function inRange(v, lo, hi) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < lo || n > hi) return null;
  return n;
}
// spec-v1236: the local reader above returns one `null` for a blank field, a
// non-number AND a value outside its own bounds, and every caller reads `null`
// as absent -- so a reader who typed an impossible number was told to *enter* it,
// retyped it, and got the same sentence. `gradeFault` (lib/num.js, spec-v1209)
// SKIPS a blank, so it goes BEFORE each function's own branch: a blank falls
// through to the caller's message, which still names every empty field at once,
// and only the out-of-range value is called out here.
//
// The bounds are the callers' own. The LABELS come from the field registry each
// tile already publishes to agents, read per CALCULATOR and never merged across
// the catalog -- two tiles can both have an arg called `pre`, and an arg name
// means nothing outside the tile it belongs to.

function bool(v) { return v === true || v === 1 || v === '1' || v === 'true' || v === 'on' || v === 'yes'; }

// --- 2.1 HCM Risk-SCD --------------------------------------------------------
const HCM_NOTE = 'HCM Risk-SCD (O\'Mahony C, Jichi F, Pavlou M, et al, Eur Heart J 2014;35(30):2010-2020): the ESC-endorsed 5-year sudden-cardiac-death risk estimator for hypertrophic cardiomyopathy. 5-year SCD probability = 1 − 0.998^exp(PI) from seven predictors (age, maximal LV wall thickness, left-atrial diameter, maximal LVOT gradient, family history of SCD, NSVT, unexplained syncope). ESC bands: < 4% low, 4–6% intermediate, ≥ 6% high — these inform the ICD discussion. Validated domain: age ≥ 16, no prior cardiac arrest / sustained VT, no wall thickness ≥ 35 mm, no prior ICD. A risk estimate, not an ICD order.';

export function hcmRiskScd(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const age = inRange(o.age, 16, 120);
  const mwt = inRange(o.wallThickness, 5, 35);
  const la = inRange(o.laDiameter, 20, 80);
  const lvot = inRange(o.lvotGradient, 0, 300);
  const fault = gradeFault([
    ['Age (years)', o.age, 16, 120],
    ['Maximal LV wall thickness (mm)', o.wallThickness, 5, 35],
    ['Left-atrial diameter (mm)', o.laDiameter, 20, 80],
    ['Maximal (rest/Valsalva) LVOT gradient (mmHg)', o.lvotGradient, 0, 300],
  ]);
  if (fault) return { valid: false, message: fault };
  if (age === null || mwt === null || la === null || lvot === null) {
    return { valid: false, message: 'Enter age (≥ 16), maximal LV wall thickness (mm, model domain < 35), left-atrial diameter (mm), and maximal LVOT gradient (mmHg); set the three yes/no risk factors.' };
  }
  const pi = 0.15939858 * mwt
    - 0.00294271 * mwt * mwt
    + 0.0259082 * la
    + 0.00446131 * lvot
    + 0.4583082 * (bool(o.fhxScd) ? 1 : 0)
    + 0.82639195 * (bool(o.nsvt) ? 1 : 0)
    + 0.71650361 * (bool(o.syncope) ? 1 : 0)
    - 0.01799934 * age;
  const clamped = Math.max(-40, Math.min(40, pi));
  // spec-v2036: the tier is read from the unrounded risk; it used to read the two-decimal print, so
  // a raw 3.996% printed "4%" and read intermediate. The print keeps the raw value's side of each line.
  const raw = Math.max(0, Math.min(100, (1 - Math.pow(0.998, Math.exp(clamped))) * 100));
  const value = num('HCM Risk-SCD', dpSafe(raw, [4, 6], 2), { min: 0, max: 100 });
  let tier; let abnormal = true;
  if (raw < 4) { tier = 'low 5-year SCD risk (< 4%)'; abnormal = false; }
  else if (raw < 6) tier = 'intermediate 5-year SCD risk (4–6%)';
  else tier = 'high 5-year SCD risk (≥ 6%)';
  const factors = [];
  if (bool(o.fhxScd)) factors.push('family history of SCD');
  if (bool(o.nsvt)) factors.push('NSVT');
  if (bool(o.syncope)) factors.push('unexplained syncope');
  return {
    valid: true,
    score: value,
    abnormal,
    bandLabel: `HCM Risk-SCD ${value}%`,
    band: `HCM Risk-SCD ${value}% — ${tier}.`,
    detail: `PI from age ${age}, wall thickness ${mwt} mm, LA ${la} mm, LVOT ${lvot} mmHg${factors.length ? ', ' + factors.join(', ') : ''}. Validated for age ≥ 16 without prior arrest/sustained VT, wall thickness < 35 mm, or prior ICD.`,
    note: HCM_NOTE,
  };
}

// --- 2.4 CHARGE-AF -----------------------------------------------------------
// COEFFICIENTS RE-FETCHED, NEVER RECALLED (spec-v97), cross-verified across the
// open-access CHARGE-AF Consortium paper reproductions (Alonso A, et al, J Am
// Heart Assoc 2013;2(2):e000102) and MDCalc/johnsonfrancis: the linear predictor
//   LP = 0.508·(age/5) + 0.465·[white] + 0.248·(height/10 cm) + 0.115·(weight/15
//        kg) + 0.197·(SBP/20) − 0.101·(DBP/10) + 0.359·smoker + 0.349·antiHTN
//        + 0.237·diabetes + 0.701·heart-failure + 0.496·MI;
// and the 5-year incident-AF risk = 1 − 0.9718412736^exp(LP − 12.5815600). The
// baseline-survival 0.9718412736 and centering 12.5815600 constants are the
// published simple-model values.
export const CHARGE_AF_AGES = { min: 46, max: 94 };
const CHARGE_NOTE = 'CHARGE-AF (Alonso A, Krijthe BP, Aspelund T, et al, J Am Heart Assoc 2013;2(2):e000102): a simple 5-year incident-atrial-fibrillation risk model from routine variables — age, race, height, weight, systolic and diastolic BP, current smoking, antihypertensive use, diabetes, heart failure, and prior MI. 5-year AF risk = 1 − 0.9718412736^exp(LP − 12.5815600). Derived in 18,556 adults aged 46 to 94, and not extrapolated outside that range. Used to select patients for AF screening — a risk estimate, not an anticoagulation or monitoring order.';

export function chargeAf(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const age = inRange(o.age, 18, 120);
  const height = inRange(o.height, 100, 250);
  const weight = inRange(o.weight, 20, 400);
  // spec-v1766: the envelope, not a narrower copy
  const sbp = inRange(o.sbp, BOUNDS.sbp.min, BOUNDS.sbp.max);
  const dbp = inRange(o.dbp, BOUNDS.dbp.min, BOUNDS.dbp.max);
  const fault = gradeFault([
    ['Age (years)', o.age, 18, 120],
    ['Height (cm)', o.height, 100, 250],
    ['Weight (kg)', o.weight, 20, 400],
    ['Systolic BP (mmHg)', o.sbp, BOUNDS.sbp.min, BOUNDS.sbp.max],
    ['Diastolic BP (mmHg)', o.dbp, BOUNDS.dbp.min, BOUNDS.dbp.max],
  ]) || orderFault([['diastolic pressure', o.dbp, 'systolic pressure', o.sbp, 'the diastolic is the lowest pressure of the cardiac cycle and the systolic the highest, so it cannot be higher.']]);  // spec-v1737: a diastolic above the systolic is not a blood pressure (lib/num.js orderFault).
  if (fault) return { valid: false, message: fault };
  if (age === null || height === null || weight === null || sbp === null || dbp === null) {
    return { valid: false, message: 'Enter age, height (cm), weight (kg), and systolic and diastolic BP (mmHg); set race and the clinical risk factors.' };
  }
  // spec-v1986: the CHARGE-AF cohorts were 18,556 men and women aged 46 to 94 (Alonso 2013, abstract). At 20 it
  // answered "0.03% ... 5-year risk", a figure the model never saw a 20-year-old to make. The other fitted
  // cardiovascular models refuse outside their range in the same words (lib/cvrisk-v103.js).
  { const f = fittedAgeFault(age, CHARGE_AF_AGES, 'CHARGE-AF'); if (f) return { valid: false, band: f, message: f, note: CHARGE_NOTE }; }
  const lp = 0.508 * (age / 5)
    + 0.465 * (bool(o.white) ? 1 : 0)
    + 0.248 * (height / 10)
    + 0.115 * (weight / 15)
    + 0.197 * (sbp / 20)
    - 0.101 * (dbp / 10)
    + 0.359 * (bool(o.smoker) ? 1 : 0)
    + 0.349 * (bool(o.antiHtn) ? 1 : 0)
    + 0.237 * (bool(o.diabetes) ? 1 : 0)
    + 0.701 * (bool(o.heartFailure) ? 1 : 0)
    + 0.496 * (bool(o.mi) ? 1 : 0);
  const expo = Math.max(-40, Math.min(40, lp - 12.5815600));
  // spec-v2036: the 5% screening line is read from the unrounded risk, not the two-decimal print.
  const raw = Math.max(0, Math.min(100, (1 - Math.pow(0.9718412736, Math.exp(expo))) * 100));
  const value = num('CHARGE-AF', dpSafe(raw, [5], 2), { min: 0, max: 100 });
  const abnormal = raw >= 5;
  return {
    valid: true,
    score: value,
    abnormal,
    bandLabel: `CHARGE-AF ${value}%`,
    band: `CHARGE-AF ${value}% — estimated 5-year risk of incident atrial fibrillation${abnormal ? ' (elevated; ≥ 5% is often used to select for AF screening)' : ''}.`,
    detail: `Linear predictor ${r2(lp)}; 5-year AF risk = 1 − 0.9718412736^exp(LP − 12.5816).`,
    note: CHARGE_NOTE,
  };
}

// --- 2.2 ARVC 5-year ventricular-arrhythmia risk -----------------------------
const ARVC_NOTE = 'ARVC risk calculator (Cadrin-Tourigny J, Bosman LP, Nozza A, et al, '
  + 'Eur Heart J 2022;43(32):e1-e9): the 5-year risk of a first sustained ventricular arrhythmia in '
  + 'definite ARVC by 2010 Task Force Criteria with NO prior sustained VA, developed in 528 patients. '
  + 'It estimates risk to inform a primary-prevention ICD discussion; it is not an ICD indication, '
  + 'referral or device order. The coefficients here are the 2022 republication\'s — the 2019 original '
  + 'was retracted and republished. Predictors are taken AT DIAGNOSIS. The paper endorses no risk '
  + 'threshold for implantation: it compares a range of thresholds against the ITFC consensus '
  + 'algorithm, so no cutoff is asserted here.';

// Sex carries a hazard ratio of 1.63 here, and it is the one predictor a
// checkbox CANNOT express: an unticked box would mean both "female" and "not
// answered yet", so a reader who never reached the control would be scored as
// female and told nothing (the silent-default vein, spec-v1684). It is read as
// a three-state value instead -- male, female, or absent -- and absent refuses.
function sexOf(v) {
  if (v === true || v === 1) return 'M';
  const t = String(v === null || v === undefined ? '' : v).trim().toLowerCase();
  if (t === 'm' || t === 'male' || t === '1' || t === 'true') return 'M';
  if (t === 'f' || t === 'female' || t === '0' || t === 'false') return 'F';
  return null;
}

export function arvcRisk(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const sex = sexOf(o.sex);
  const age = inRange(o.age, 10, 100);
  // The count enters the model as ln(), which is undefined at 0, so 0 is OUTSIDE
  // the published domain rather than a low value -- a patient with no PVCs on the
  // 24-hour recording cannot be scored by this model as published, and the tile
  // says so instead of substituting ln(1) = 0 and answering anyway (spec-v1213).
  // The ceiling is the total beats in 24 h: a PVC count cannot exceed them.
  const pvc = inRange(o.pvc24h, 1, 150000);
  // Anterior (precordial) leads V1-V6 and inferior leads II, III and aVF: the
  // predictor is their SUM, so 9 is the most that can carry T-wave inversion.
  // The paper's own baseline table counts these two groups ("TWI in >= 3
  // precordial leads", "TWI in >= 2 inferior leads").
  const twi = inRange(o.twiLeads, 0, 9);
  const rvef = inRange(o.rvef, 5, 80);
  const fault = gradeFault([
    ['Age at diagnosis (years)', o.age, 10, 100],
    ['24-hour PVC count', o.pvc24h, 1, 150000],
    ['Anterior + inferior leads with T-wave inversion', o.twiLeads, 0, 9],
    ['Right-ventricular ejection fraction (%)', o.rvef, 5, 80],
  ]);
  if (fault) return { valid: false, message: fault };
  if (sex === null || age === null || pvc === null || twi === null || rvef === null) {
    return {
      valid: false,
      message: 'Enter age at diagnosis (years), the 24-hour PVC count (1 or more — the model enters it '
        + 'as a natural log, so zero is outside its domain), the number of anterior and inferior leads with '
        + 'T-wave inversion (0–9), and the right-ventricular ejection fraction (%); choose sex, and set recent '
        + 'cardiac syncope and prior NSVT.',
    };
  }
  const lp = 0.488 * (sex === 'M' ? 1 : 0)
    - 0.022 * age
    + 0.657 * (bool(o.syncope) ? 1 : 0)
    + 0.811 * (bool(o.nsvt) ? 1 : 0)
    + 0.170 * Math.log(pvc)
    + 0.113 * twi
    - 0.025 * rvef;
  const clamped = Math.max(-40, Math.min(40, lp));
  const pct = r2(Math.max(0, Math.min(100, (1 - Math.pow(0.8396, Math.exp(clamped))) * 100)));
  const value = num('ARVC risk', pct, { min: 0, max: 100 });
  const factors = [];
  if (bool(o.syncope)) factors.push('recent cardiac syncope');
  if (bool(o.nsvt)) factors.push('prior NSVT');
  return {
    valid: true,
    score: value,
    // The source publishes NO threshold for implantation, so none is claimed. It
    // is also a definite-ARVC cohort with a 5.6%-per-year sustained-VA rate, so
    // no estimate here is styled as reassuring: the number is read against
    // guideline-directed decision-making, not against a cutoff this tile invented.
    abnormal: true,
    bandLabel: `ARVC 5-year VA risk ${value}%`,
    band: `ARVC 5-year risk of a first sustained ventricular arrhythmia ${value}%. The source endorses no `
      + 'implantation threshold — it weighs a range of them — so none is applied here.',
    detail: `LP ${r2(lp)} from age ${age} at diagnosis, ${sex === 'M' ? 'male' : 'female'} sex, `
      + `${pvc} PVCs in 24 h (ln ${r2(Math.log(pvc))}), ${twi} lead(s) with T-wave inversion, RVEF `
      + `${rvef}%${factors.length ? ', ' + factors.join(' and ') : ''}. 5-year risk = `
      + '1 − 0.8396^exp(LP). Developed in definite ARVC with no prior sustained VA, predictors taken '
      + 'at diagnosis; only the 5-year horizon is published in the paper\'s main text.',
    note: ARVC_NOTE,
  };
}
