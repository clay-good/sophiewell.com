// spec-v204: nephrology, fluid-balance & renal-tubular instruments (Frontline &
// Bedside Decision Instruments program, spec-v204 §1.1). Every id was verified
// absent by a direct scan of app.js first (spec-v85 §6.2). None duplicates a
// live tile; v204 runs no AI and makes no runtime network call. These quantify
// and stratify — they are NOT a fluid, transfusion, dialysis, or surgical-
// referral order (spec-v11 §5.3). Shipped one tile at a time per an active /goal.
//
//   cccr                  - Calcium/Creatinine Clearance Ratio (FHH vs PHPT)
//   urineCalcium          - Urinary-calcium assessment (spot Ca/Cr + 24-h)
//   maxAllowableBloodLoss - Maximum Allowable Blood Loss (ABL)
//   efwClearance          - Electrolyte-Free Water Clearance
//   tmpGfr                - Renal phosphate threshold TmP/GFR
//
// CONSTANTS / THRESHOLDS RE-FETCHED, NEVER RECALLED (spec-v97), each
// cross-verified across >= 2 independent open sources at implementation:
//   - CCCR (Christensen SE, et al, Clin Endocrinol 2008;69(5):713-720): the
//     calcium/creatinine clearance ratio = (urine Ca × serum Cr) / (serum Ca ×
//     urine Cr), dimensionless when the two calcium terms share a unit and the
//     two creatinine terms share a unit. Bands (corroborated across droracle,
//     ClinicFire, and the FHH/PHPT literature): < 0.01 suggests familial
//     hypocalciuric hypercalcemia (FHH); > 0.02 suggests primary
//     hyperparathyroidism (PHPT); 0.01–0.02 is an indeterminate gray zone.

import { num, r1, r2, r3, gradeFault } from './num.js';
import { boundsAdvisory } from './bounds.js';
import { dpSafe } from './cut-display.js';

function positive(v, hi) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0 || n > hi) return null;
  return n;
}
function inRangeNonNeg(v, lo, hi) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < lo || n > hi) return null;
  return n;
}

// --- 2.1 Calcium/Creatinine Clearance Ratio ---------------------------------
const CCCR_NOTE = 'Calcium/Creatinine Clearance Ratio (Christensen SE, et al, Clin Endocrinol 2008;69(5):713-720): CCCR = (urine Ca × serum Cr) / (serum Ca × urine Cr), dimensionless when the calcium terms share a unit and the creatinine terms share a unit. < 0.01 suggests familial hypocalciuric hypercalcemia (FHH); > 0.02 suggests primary hyperparathyroidism (PHPT); 0.01–0.02 is indeterminate. Vitamin-D deficiency, low calcium intake, renal impairment, thiazides, and lithium lower the ratio and can mislabel PHPT as FHH. A screen interpreted alongside PTH, vitamin-D status, and family history — never alone, and never a parathyroidectomy referral.';

export function cccr(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const uCa = positive(o.urineCa, 100000);
  const sCr = positive(o.serumCr, 100000);
  const sCa = positive(o.serumCa, 100000);
  const uCr = positive(o.urineCr, 1000000);
  // spec-v1723: an entered value outside the range read as blank and was asked for again.
  const fault = gradeFault([
    ['the urine calcium', o.urineCa, null, 100000],
    ['the serum creatinine', o.serumCr, null, 100000],
    ['the serum calcium', o.serumCa, null, 100000],
    ['the urine creatinine', o.urineCr, null, 1000000],
  ]);
  if (fault) return { valid: false, message: fault };
  if (uCa === null || sCr === null || sCa === null || uCr === null) {
    return { valid: false, message: 'Enter urine calcium, serum creatinine, serum calcium, and urine creatinine — calcium terms in one shared unit and creatinine terms in one shared unit, all positive.' };
  }
  // spec-v2037: graded on the unrounded value and printed with dpSafe; rounded first, a value just past the cut-off
  // printed as the cut-off and read as the other side.
  const raw = Number(num('CCCR', (uCa * sCr) / (sCa * uCr), { min: 0, max: 100 }).toPrecision(12));
  const value = dpSafe(raw, [0.01, 0.02], 4);
  let interp; let abnormal = false;
  if (raw < 0.01) { interp = 'suggests familial hypocalciuric hypercalcemia (FHH, < 0.01) — a benign CASR condition that must not go to parathyroidectomy'; abnormal = true; }
  else if (raw <= 0.02) interp = 'indeterminate gray zone (0.01–0.02)';
  else interp = 'suggests primary hyperparathyroidism (PHPT, > 0.02)';
  return {
    valid: true,
    score: value,
    abnormal,
    bandLabel: `CCCR ${value}`,
    band: `CCCR ${value} — ${interp}.`,
    detail: `(urine Ca ${uCa} × serum Cr ${sCr}) / (serum Ca ${sCa} × urine Cr ${uCr}) = ${value}. Interpret with PTH, vitamin-D status, and family history — never alone.`,
    note: CCCR_NOTE,
  };
}

// --- 2.3 Maximum Allowable Blood Loss (ABL) ---------------------------------
// CONSTANTS RE-FETCHED, NEVER RECALLED (spec-v97), cross-verified across MDCalc,
// the Iowa Head & Neck protocols, and OpenAnesthesia: estimated blood volume
// EBV = weight × blood-volume factor (mL/kg) — neonate 85, infant 80, child 70,
// adult male 75, adult female 65 — and ABL = EBV × (Hct_initial − Hct_target) /
// Hct_initial (Gross JB, Anesthesiology 1983;58(3):277-280).
//
// spec-v978: TWO SOURCES, NOT ONE, and the reader-facing note used to credit both
// to Gross. Gross 1983 is the dilution correction to the allowable-loss formula;
// it takes EBV as an input and publishes no per-kilogram table. The factors above
// come from the protocol sources named in this comment, and `ebv-mabl` — the same
// instrument, built separately — carries a DIFFERENT conventional table (term
// neonate 90 against 85 here, child 75 against 70). Neither can be shown to be
// the right one without a source that publishes the bands, so the divergence is
// disclosed rather than silently resolved, and neither tile credits Gross with a
// table he did not print. See docs/spec-v978.md. The average-Hct
// (dilution-corrected) variant ABL_avg = EBV × (Hct_i − Hct_f) / ((Hct_i +
// Hct_f)/2) is reported alongside. The ratio is unit-independent, so hematocrit
// (%) or hemoglobin (g/dL) may be entered as long as both use the same measure.
const ABL_NOTE = 'Maximum Allowable Blood Loss: ABL = EBV × (Hct initial − Hct target) / Hct initial (Gross JB, Anesthesiology 1983;58(3):277-280). That paper gives the allowable-loss formula and takes the estimated blood volume as an INPUT; it does not publish a blood-volume table. The per-kilogram factors offered here — neonate 85, infant 80, child 70, adult male 75, adult female 65 mL/kg — are conventional reference values, cross-verified across several protocol sources, and they differ between references: check them against your own institution\'s table before planning on the number. An intraoperative transfusion-planning estimate, not a transfusion order — enter hematocrit or hemoglobin using the same measure for both.';
const ABL_FACTORS = { neonate: 85, infant: 80, child: 70, 'adult-male': 75, 'adult-female': 65 };
const ABL_LABEL = { neonate: 'neonate', infant: 'infant', child: 'child', 'adult-male': 'adult male', 'adult-female': 'adult female' };

export function maxAllowableBloodLoss(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const factor = Object.prototype.hasOwnProperty.call(ABL_FACTORS, o.category) ? ABL_FACTORS[o.category] : null;
  const weight = positive(o.weight, 400);
  const hctI = positive(o.hctInitial, 100);
  const hctF = positive(o.hctTarget, 100);
  // spec-v1404: an out-of-range value parsed to null and was asked for as if blank, so retyping it
  // gave the same sentence. Name the range instead; a blank still falls through to the ask below.
  const rangeMsg = gradeFault([
    ['the weight in kg', o.weight, null, 400],
    ['the initial hematocrit', o.hctInitial, null, 100],
    ['the target hematocrit', o.hctTarget, null, 100],
  ]);
  if (rangeMsg) return { valid: false, message: rangeMsg };
  if (factor === null || weight === null || hctI === null || hctF === null) {
    return { valid: false, message: 'Select the patient category, enter weight (kg), and enter the initial and target hematocrit (or hemoglobin, same measure for both).' };
  }
  if (hctF >= hctI) {
    return { valid: false, message: 'The target hematocrit must be below the initial hematocrit.' };
  }
  const ebv = weight * factor;
  const abl = r1(Math.max(0, ebv * (hctI - hctF) / hctI));
  const ablAvg = r1(Math.max(0, ebv * (hctI - hctF) / ((hctI + hctF) / 2)));
  const ablChecked = num('ABL', abl, { min: 0, max: 100000 });
  return {
    valid: true,
    score: ablChecked,
    ebv: r1(ebv),
    ablAvg,
    abnormal: false,
    bandLabel: `ABL ${ablChecked} mL`,
    band: `ABL ${ablChecked} mL — maximum allowable blood loss before reaching the target hematocrit.`,
    detail: `EBV = ${weight} kg × ${factor} mL/kg (${ABL_LABEL[o.category]}) = ${r1(ebv)} mL; ABL = EBV × (${hctI} − ${hctF})/${hctI} = ${ablChecked} mL (average-Hct form ${ablAvg} mL).`,
    note: ABL_NOTE,
  };
}

// --- 2.4 Electrolyte-Free Water Clearance -----------------------------------
// FORMULA RE-FETCHED, NEVER RECALLED (spec-v97), cross-verified across the Rose
// approach (Rose BD, Am J Med 1986;81(6):1033-1040) and standard nephrology
// references: EFWC = V × [1 − (U_Na + U_K) / P_Na], reported per collection
// interval in the same volume unit as V. A POSITIVE value means the kidney is
// excreting free water (aggravating hypernatremia / correcting hyponatremia); a
// NEGATIVE value means net free-water retention (aggravating hyponatremia).
const EFWC_NOTE = 'Electrolyte-Free Water Clearance (Rose BD, Am J Med 1986;81(6):1033-1040): EFWC = V × [1 − (U_Na + U_K) / P_Na], the physiologic quantity that explains why urine output alone can mislead in dysnatremia. A positive value means the kidney is excreting free water (aggravating hypernatremia / correcting hyponatremia); a negative value means net free-water retention (aggravating hyponatremia). Decision support, not a fluid order.';

export function efwClearance(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const uNa = inRangeNonNeg(o.urineNa, 0, 400);
  const uK = inRangeNonNeg(o.urineK, 0, 400);
  const pNa = positive(o.plasmaNa, 250);
  const vol = positive(o.urineVolume, 100000);
  const fault = gradeFault([
    ['Urine sodium (mEq/L)', o.urineNa, 0, 400],
    ['Urine potassium (mEq/L)', o.urineK, 0, 400],
    ['Plasma sodium (mEq/L)', o.plasmaNa, null, 250],
    ['Urine volume over the interval (mL)', o.urineVolume, null, 100000],
  ]);
  if (fault) return { valid: false, message: fault };
  if (uNa === null || uK === null || pNa === null || vol === null) {
    return { valid: false, message: 'Enter urine sodium, urine potassium, plasma sodium (shared units), and urine volume over the interval.' };
  }
  // spec-v1760: a value below the floor lib/bounds.js declares answered; no finder had driven a floor.
  { const f = boundsAdvisory('sodium', pNa); if (f) return { valid: false, message: f }; }
  const efwc = r1(vol * (1 - (uNa + uK) / pNa));
  const value = num('EFWC', efwc, { min: -100000, max: 100000 });
  const positiveSign = value >= 0;
  return {
    valid: true,
    score: value,
    abnormal: !positiveSign,
    bandLabel: `EFWC ${value}`,
    band: positiveSign
      ? `EFWC +${value} — the kidney is excreting free water (aggravating hypernatremia / correcting hyponatremia).`
      : `EFWC ${value} — net free-water retention (aggravating hyponatremia).`,
    detail: `${vol} × [1 − (${uNa} + ${uK}) / ${pNa}] = ${value} (same volume unit as entered).`,
    note: EFWC_NOTE,
  };
}

// --- 2.2 Urinary-calcium assessment -----------------------------------------
// THRESHOLDS RE-FETCHED, NEVER RECALLED (spec-v97), cross-verified across
// StatPearls (Hypercalciuria, NBK448183), the Sargent infancy reference
// (Sargent JD, et al, J Pediatr 1993;123(3):393-397), and Medscape: adult spot
// UCa/Cr > 0.20 mg/mg is hypercalciuria; 24-hour urine calcium > 250 mg/day
// (women), > 300 mg/day (men), or > 4 mg/kg/day; pediatric spot 95th-percentile
// upper limits (Sargent) < 7 mo 0.86, 7-18 mo 0.60, 19 mo-6 y 0.42 mg/mg. The
// molar form is the mg/mg ratio × 2.82 (≈ mmol/mmol).
const UCA_NOTE = 'Urinary-calcium assessment (StatPearls Hypercalciuria; Sargent JD, et al, J Pediatr 1993;123(3):393-397 for the infant bands): the calciuria step in the nephrolithiasis / idiopathic-hypercalciuria workup. Adult spot UCa/Cr > 0.20 mg/mg is hypercalciuria; 24-hour calcium > 250 mg/day (women), > 300 mg/day (men), or > 4 mg/kg/day. Pediatric spot upper limits (Sargent): < 7 mo 0.86, 7–18 mo 0.60, 19 mo–6 y 0.42 mg/mg. The molar ratio ≈ mg/mg × 2.82. Decision support, not an order.';
const UCA_PEDS = { adult: 0.20, 'infant-lt7mo': 0.86, 'infant-7to18mo': 0.60, 'child-19moTo6y': 0.42 };
const UCA_PEDS_LABEL = { adult: 'adult (> 0.20)', 'infant-lt7mo': '< 7 mo (> 0.86)', 'infant-7to18mo': '7–18 mo (> 0.60)', 'child-19moTo6y': '19 mo–6 y (> 0.42)' };

export function urineCalcium(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const mode = o.mode === 'day' ? 'day' : o.mode === 'spot' ? 'spot' : null;
  if (mode === null) {
    return { valid: false, message: 'Select a mode: spot Ca/Cr ratio, or 24-hour excretion.' };
  }
  if (mode === 'spot') {
    const uCa = positive(o.urineCa, 100000);
    const uCr = positive(o.urineCr, 1000000);
    const band = Object.prototype.hasOwnProperty.call(UCA_PEDS, o.ageBand) ? o.ageBand : null;
    if (uCa === null || uCr === null || band === null) {
      return { valid: false, message: 'Spot mode: enter urine calcium and urine creatinine (same mass unit) and select the age band.' };
    }
    // spec-v2037: graded on the unrounded ratio; rounded first, 0.2004 printed "0.2" and read "within".
    const raw = Number((uCa / uCr).toPrecision(12));
    const threshold = UCA_PEDS[band];
    const ratio = dpSafe(raw, [threshold], 3);
    const molar = r2(raw * 2.82);
    const high = raw > threshold;
    return {
      valid: true,
      score: ratio,
      molar,
      abnormal: high,
      bandLabel: `Ca/Cr ${ratio} mg/mg`,
      band: `Spot Ca/Cr ${ratio} mg/mg (≈ ${molar} mmol/mmol) — ${high ? 'above' : 'within'} the ${UCA_PEDS_LABEL[band]} threshold${high ? ' (hypercalciuria)' : ''}.`,
      detail: `Urine Ca ${uCa} / urine Cr ${uCr} = ${ratio} mg/mg; age band ${UCA_PEDS_LABEL[band]}.`,
      note: UCA_NOTE,
    };
  }
  // 24-hour excretion mode
  const ca = positive(o.calcium24h, 100000);
  const weight = positive(o.weight, 400);
  const sex = o.sex === 'female' ? 'female' : o.sex === 'male' ? 'male' : null;
  if (ca === null || weight === null || sex === null) {
    return { valid: false, message: '24-hour mode: enter 24-hour urine calcium (mg/day), body weight (kg), and sex.' };
  }
  // spec-v2037: graded on the unrounded rate; rounded first, 4.004 mg/kg/day printed "4" and was not flagged.
  const perKgRaw = Number((ca / weight).toPrecision(12));
  const perKg = dpSafe(perKgRaw, [4], 2);
  const sexThreshold = sex === 'male' ? 300 : 250;
  const highDay = ca > sexThreshold;
  const highKg = perKgRaw > 4;
  const high = highDay || highKg;
  const flags = [];
  if (highDay) flags.push(`> ${sexThreshold} mg/day (${sex})`);
  if (highKg) flags.push('> 4 mg/kg/day');
  return {
    valid: true,
    score: r1(ca),
    perKg,
    abnormal: high,
    bandLabel: `${r1(ca)} mg/day`,
    band: high
      ? `24-h calcium ${r1(ca)} mg/day (${perKg} mg/kg/day) — hypercalciuria (${flags.join(', ')}).`
      : `24-h calcium ${r1(ca)} mg/day (${perKg} mg/kg/day) — within normal limits (≤ ${sexThreshold} mg/day and ≤ 4 mg/kg/day).`,
    detail: `${r1(ca)} mg/day ÷ ${weight} kg = ${perKg} mg/kg/day; ${sex} 24-h threshold ${sexThreshold} mg/day.`,
    note: UCA_NOTE,
  };
}

// --- 2.5 Renal Tubular Maximum Phosphate Reabsorption per GFR (TmP/GFR) ------
// FORMULA RE-FETCHED, NEVER RECALLED (spec-v97), cross-verified across the Payne
// paper (Payne RB, Ann Clin Biochem 1998;35(Pt 2):201-206), the Bijvoet/Walton
// nomogram, and the ESPN TmP/GFR calculator: fractional tubular reabsorption of
// phosphate TRP = 1 − (U_P × S_Cr)/(S_P × U_Cr), dimensionless when the
// phosphate terms share a unit and the creatinine terms share a unit. TmP/GFR =
// TRP × S_P when TRP ≤ 0.86 (linear), and (0.3 × TRP)/(1 − 0.8 × TRP) × S_P when
// TRP > 0.86 (Payne hyperbolic correction); TmP/GFR carries the serum-phosphate
// unit. Adult reference range ≈ 0.80–1.35 mmol/L (2.5–4.2 mg/dL); a low value
// indicates renal phosphate wasting (e.g. hyperparathyroidism, FGF23 excess).
const TMPGFR_NOTE = 'TmP/GFR (Payne RB, Ann Clin Biochem 1998;35:201-206; Walton & Bijvoet nomogram): the renal phosphate threshold. TRP = 1 − (U_P × S_Cr)/(S_P × U_Cr); TmP/GFR = TRP × S_P when TRP ≤ 0.86, else (0.3 × TRP)/(1 − 0.8 × TRP) × S_P. TmP/GFR carries the serum-phosphate unit — adult reference ≈ 0.80–1.35 mmol/L (2.5–4.2 mg/dL). A low value indicates renal phosphate wasting (hyperparathyroidism, FGF23 excess); a high value indicates retention. The definitive phosphate-handling index — decision support, not an order.';

export function tmpGfr(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const sP = positive(o.serumP, 100);
  const uP = positive(o.urineP, 100000);
  const sCr = positive(o.serumCr, 100000);
  const uCr = positive(o.urineCr, 1000000);
  // spec-v1723: an entered value outside the range read as blank and was asked for again.
  const fault = gradeFault([
    ['the serum phosphate', o.serumP, null, 100],
    ['the urine phosphate', o.urineP, null, 100000],
    ['the serum creatinine', o.serumCr, null, 100000],
    ['the urine creatinine', o.urineCr, null, 1000000],
  ]);
  if (fault) return { valid: false, message: fault };
  if (sP === null || uP === null || sCr === null || uCr === null) {
    return { valid: false, message: 'Enter serum phosphate, urine phosphate, serum creatinine, and urine creatinine — phosphate terms in one shared unit and creatinine terms in one shared unit, all positive.' };
  }
  const trp = 1 - (uP * sCr) / (sP * uCr);
  if (trp <= 0) {
    return { valid: false, message: 'Computed tubular reabsorption of phosphate is ≤ 0 — check the phosphate and creatinine values and units.' };
  }
  const trpR = r3(trp);
  const branch = trp <= 0.86 ? 'linear' : 'hyperbolic';
  const tmpRaw = trp <= 0.86 ? trp * sP : (0.3 * trp) / (1 - 0.8 * trp) * sP;
  const tmp = r2(num('TmP/GFR', tmpRaw, { min: 0, max: 1000 }));
  return {
    valid: true,
    score: tmp,
    trp: trpR,
    abnormal: false,
    bandLabel: `TmP/GFR ${tmp}`,
    band: `TmP/GFR ${tmp} (in the serum-phosphate unit) — TRP ${trpR}, ${branch} branch. Compare to the adult reference ≈ 0.80–1.35 mmol/L (2.5–4.2 mg/dL); low = renal phosphate wasting.`,
    detail: `TRP = 1 − (${uP} × ${sCr}) / (${sP} × ${uCr}) = ${trpR}; ${branch} branch → TmP/GFR = ${tmp}.`,
    note: TMPGFR_NOTE,
  };
}
