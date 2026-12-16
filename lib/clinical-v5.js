// spec-v5 §4: new clinical math, indices, and scoring tools.
// Pure functions only. Citations live alongside each block and in
// docs/clinical-citations.md. Renderers in views/group-v5.js wire these
// to the home grid.
//
// spec-v53 §4.1: r1/r2/r3 and num() now live in lib/num.js (single source of
// truth) and are imported, not re-declared. Behavior is unchanged.

import { r1, r2, r3, num, orderFault, gradeFault } from './num.js';
import { boundsAdvisory, BOUNDS } from './bounds.js';
import { dpSafe } from './cut-display.js';

// --- T1: Sodium correction rate (Adrogue-Madias) -------------------------
// Hyponatremia or hypernatremia. TBW (L) = weight (kg) × (0.6 male / 0.5 female,
// 0.5 male elderly / 0.45 female elderly). Change in serum Na per liter of
// infusate = (infusate_Na − serum_Na) / (TBW + 1). To target a 24 h change of
// `targetChangePer24h` mEq/L, infusion volume = targetChangePer24h /
// changePerLiter. Safety bounds: 8 mEq/L/24h max for chronic, 10 mEq/L/24h
// for acute, to limit osmotic demyelination (hyponatremia) or cerebral edema
// (hypernatremia).
//
// Citation: Adrogue HJ, Madias NE. Hyponatremia. NEJM 2000;342:1581-1589.
// (The sibling Hypernatremia paper is 342:1493-1499 and `free-water-deficit` cites that one.
// The two were transposed until spec-v941; keep them apart.)
const INFUSATE_NA = {
  '3pct-saline': 513,
  '0.9-saline': 154,
  '0.45-saline': 77,
  'lr': 130,
  'd5w': 0,
};

// `acuity`: 'chronic' (default, ceiling 8 mEq/L/24h, osmotic-demyelination
// risk) or 'acute' (onset < 48 h documented; ceiling 10-12 mEq/L/24h).
// `targetChangePer24h` is the *desired* magnitude of change; sign is
// derived from `direction`. Returns a `directionMismatch` flag if the
// chosen infusate would push Na the wrong way (e.g. D5W in hyponatremia).

export function sodiumCorrection({ weightKg, sex, age, currentNa, infusate, targetChangePer24h, acuity = 'chronic' }) {
  num('weightKg', weightKg, { min: 1, max: 400 });
  num('currentNa', currentNa, { min: BOUNDS.sodium.min, max: BOUNDS.sodium.max }); // spec-v1766: the envelope, not a narrower copy
  num('targetChangePer24h', targetChangePer24h, { min: 0.1, max: 12 });
  if (!Object.prototype.hasOwnProperty.call(INFUSATE_NA, infusate)) throw new TypeError(`unknown infusate: ${infusate}`);
  if (acuity !== 'acute' && acuity !== 'chronic') throw new RangeError('acuity must be "acute" or "chronic"');
  let factor;
  const elderly = age != null && age >= 65;
  if (sex === 'M') factor = elderly ? 0.5 : 0.6;
  else if (sex === 'F') factor = elderly ? 0.45 : 0.5;
  else throw new RangeError('sex must be "M" or "F"');
  const tbw = weightKg * factor;
  const infusateNa = INFUSATE_NA[infusate];
  const changePerLiter = (infusateNa - currentNa) / (tbw + 1);
  const direction = currentNa < 135 ? 'hyponatremia' : (currentNa > 145 ? 'hypernatremia' : 'normonatremic');

  // Sign of desired change: + for hyponatremia (raise), − for hypernatremia
  // (lower). For normonatremia we default to + and let the caller decide.
  const desiredSign = direction === 'hypernatremia' ? -1 : 1;
  const desiredChange = desiredSign * targetChangePer24h;
  // Volume is only physically meaningful when the infusate moves Na in the
  // desired direction. Otherwise return null and surface the warning.
  const sameSign = changePerLiter !== 0 && Math.sign(changePerLiter) === Math.sign(desiredChange);
  // spec-v2009: the mismatch is the formula's own sign, not a fixed list of
  // infusates. The list called lactated Ringer's (130) a non-raiser at Na 120,
  // and printed "will not move Na toward target" beside the volume it computed.
  const directionMismatch = direction !== 'normonatremic' && !sameSign;
  const volumeLiters = sameSign ? desiredChange / changePerLiter : null;
  const ratePerHour = volumeLiters != null ? (volumeLiters * 1000) / 24 : null;

  // Per-Adrogue total Na deficit (hyponatremia, target 140) or excess
  // (hypernatremia, target 140). Informational; rate-based dosing is
  // preferred clinically.
  let totalSodiumDeficitMeq = null;
  if (direction === 'hyponatremia') totalSodiumDeficitMeq = Math.round((140 - currentNa) * (tbw + 1));
  else if (direction === 'hypernatremia') totalSodiumDeficitMeq = Math.round((140 - currentNa) * (tbw + 1)); // negative = excess

  const safetyCap = acuity === 'acute' ? 10 : 8;
  const overCap = targetChangePer24h > safetyCap;
  // spec-v62 §2 A3 / §5: reverse-solve must never silently exceed the published
  // safe-correction ceiling. When the requested target is over the ceiling, also
  // surface the rate that achieves exactly the ceiling (the max safe rate), so
  // the bedside user sees both "the rate your target implies" and "the most you
  // should run." Below the ceiling there is nothing to cap, so this stays null.
  const cappedChange = desiredSign * Math.min(targetChangePer24h, safetyCap);
  const cappedVolumeLiters = sameSign ? cappedChange / changePerLiter : null;
  const cappedRatePerHour = cappedVolumeLiters != null ? (cappedVolumeLiters * 1000) / 24 : null;
  return {
    tbwLiters: r2(tbw),
    direction,
    acuity,
    totalSodiumDeficitMeq,
    changePerLiterInfusate: r3(changePerLiter),
    volumeLiters: volumeLiters != null ? r2(volumeLiters) : null,
    rateMlPerHour: ratePerHour != null ? r1(ratePerHour) : null,
    cappedRateMlPerHour: overCap && cappedRatePerHour != null ? r1(cappedRatePerHour) : null,
    safetyCap,
    overCap,
    directionMismatch,
    safetyNote: overCap
      ? `Target change ${targetChangePer24h} mEq/L/24h exceeds the ${acuity} ceiling of ${safetyCap} mEq/L/24h.`
      : `Within the ${acuity} ceiling of ${safetyCap} mEq/L/24h.`,
    directionNote: directionMismatch
      ? `Selected infusate will not move Na toward target in ${direction}.`
      : null,
  };
}

// --- T2: Free water deficit (hypernatremia) ------------------------------
// Deficit (L) = TBW × ([Na_current / Na_target] − 1). Replace over 48 h to
// avoid cerebral edema; targetNa typically 145.
// Citation: Adrogue-Madias.
export function freeWaterDeficit({ weightKg, sex, age, currentNa, targetNa = 145, replaceOverHours = 48 }) {
  num('weightKg', weightKg, { min: 1, max: 400 });
  num('currentNa', currentNa, { min: 130, max: BOUNDS.sodium.max }); // spec-v1766: the envelope, not a narrower copy (the 130 floor stays: hypernatremia only, above the target floor)
  num('targetNa', targetNa, { min: 130, max: 160 });
  num('replaceOverHours', replaceOverHours, { min: 1, max: 168 });
  if (currentNa <= targetNa) {
    throw new RangeError('current na must exceed target na; free-water deficit only applies to hypernatremia');
  }
  let factor;
  const elderly = age != null && age >= 65;
  if (sex === 'M') factor = elderly ? 0.5 : 0.6;
  else if (sex === 'F') factor = elderly ? 0.45 : 0.5;
  else throw new RangeError('sex must be "M" or "F"');
  const tbw = weightKg * factor;
  const deficitL = tbw * (currentNa / targetNa - 1);
  const ratePerHourMl = (deficitL * 1000) / replaceOverHours;
  // Implied rate of Na drop assuming free-water-only replacement.
  const impliedNaDropPer24h = ((currentNa - targetNa) / replaceOverHours) * 24;
  const exceedsSafeDrop = impliedNaDropPer24h > 10;
  // spec-v62 §2 A3 / §5: when the chosen replacement schedule drops Na faster
  // than the 10 mEq/L/24h ceiling, also surface the rate that drops it at
  // exactly the ceiling (delivering the same total deficit, just over the safe
  // minimum number of hours). Na-drop is linear in the rate, so scaling the
  // rate by 10/impliedDrop hits the ceiling. Null when within the ceiling.
  const cappedRatePerHourMl = exceedsSafeDrop && impliedNaDropPer24h > 0
    ? (ratePerHourMl * 10) / impliedNaDropPer24h
    : null;
  return {
    tbwLiters: r2(tbw),
    deficitLiters: r2(deficitL),
    replacementRateMlPerHour: r1(ratePerHourMl),
    cappedReplacementRateMlPerHour: cappedRatePerHourMl != null && Number.isFinite(cappedRatePerHourMl) ? r1(cappedRatePerHourMl) : null,
    impliedNaDropPer24h: r1(impliedNaDropPer24h),
    safetyNote: exceedsSafeDrop
      ? `Implied Na drop ${r1(impliedNaDropPer24h)} mEq/L/24h exceeds the 10 mEq/L/24h ceiling; extend the replacement time or raise the target sodium.`
      : 'Within the 10 mEq/L/24h ceiling.',
  };
}

// --- T3: Iron deficit (Ganzoni formula) ----------------------------------
// mg = weight × (target_Hb − actual_Hb) × 2.4 + iron stores.
// Adults > 35 kg: stores = 500 mg. Pediatric < 35 kg: stores = 15 × weight.
// Default targetHb = 15 g/dL.
// Citation: Ganzoni AM. Schweiz Med Wochenschr 1970;100:301-303.
export function ironDeficitGanzoni({ weightKg, currentHb, targetHb = 15, ironStoresMg }) {
  num('weightKg', weightKg, { min: 1, max: 400 });
  num('currentHb', currentHb, { min: 1, max: BOUNDS.hemoglobin.max }); // spec-v1765: the envelope, not a narrower copy (targetHb is a goal and keeps 25)
  num('targetHb', targetHb, { min: 5, max: 25 });
  if (currentHb >= targetHb) {
    throw new RangeError('current hb must be below target hb; Ganzoni only applies when replacement is needed');
  }
  let stores = ironStoresMg;
  if (stores == null) stores = weightKg >= 35 ? 500 : 15 * weightKg;
  num('ironStoresMg', stores, { min: 0, max: 2000 });
  const replacementMg = weightKg * (targetHb - currentHb) * 2.4;
  const totalMg = replacementMg + stores;
  return {
    replacementComponentMg: Math.round(replacementMg),
    ironStoresMg: Math.round(stores),
    totalDeficitMg: Math.round(totalMg),
  };
}

// --- T4: Predicted body weight + ARDSnet tidal volume target -------------
// PBW (Devine, used in ARMA/ARDSnet): male 50 + 2.3 × (height_in − 60),
// female 45.5 + 2.3 × (height_in − 60). ARDS lung-protective Vt 4-8 mL/kg
// PBW; default target 6.
// Citations: Devine BJ. Drug Intell Clin Pharm 1974;8:650-655.
//            ARDSNet. NEJM 2000;342:1301-1308.
export function pbwArdsnet({ heightCm, sex, mlPerKg = 6 }) {
  num('heightCm', heightCm, { min: 100, max: 230 });
  num('mlPerKg', mlPerKg, { min: 4, max: 8 });
  const heightIn = heightCm / 2.54;
  let pbw;
  if (sex === 'M') pbw = 50 + 2.3 * (heightIn - 60);
  else if (sex === 'F') pbw = 45.5 + 2.3 * (heightIn - 60);
  else throw new RangeError('sex must be "M" or "F"');
  // Devine equation is validated above 60 inches (152.4 cm). Below that it is
  // extrapolated and a warning is surfaced. Far below 60 in the linear formula
  // goes non-physical (PBW <= 0); spec-v53 §2.2: instead of clamping to 0 and
  // showing "0 kg / 0 mL" tidal-volume targets as if they were real, return
  // null targets so the renderer shows a fallback next to the warning.
  const belowDevineFloor = heightIn < 60;
  const warning = belowDevineFloor
    ? 'Height below 60 in (152.4 cm); Devine PBW formula is not validated for pediatric/short-stature ventilation. Use a peds-specific approach.'
    : null;
  if (pbw <= 0) {
    return { pbwKg: null, vtTargetMl: null, vtRangeMl: { low: null, high: null }, warning };
  }
  const vt = pbw * mlPerKg;
  const vtLow = pbw * 4;
  const vtHigh = pbw * 8;
  return {
    pbwKg: r1(pbw),
    vtTargetMl: Math.round(vt),
    vtRangeMl: { low: Math.round(vtLow), high: Math.round(vtHigh) },
    warning,
  };
}

// --- T5: Rapid Shallow Breathing Index (RSBI) ----------------------------
// RSBI = RR / Vt(L). Yang & Tobin: < 105 predicts weaning success;
// > 105 predicts failure.
// Citation: Yang KL, Tobin MJ. NEJM 1991;324:1445-1450.
export function rsbi({ respiratoryRate, tidalVolumeMl }) {
  num('respiratoryRate', respiratoryRate, { min: 1, max: 80 });
  num('tidalVolumeMl', tidalVolumeMl, { min: 50, max: 2000 });
  // spec-v1760: a value below the floor lib/bounds.js declares answered; no finder had driven a floor.
  { const f = boundsAdvisory('rr', respiratoryRate); if (f) throw new RangeError(f); }
  const value = respiratoryRate / (tidalVolumeMl / 1000);
  return {
    rsbi: r1(value),
    interpretation: value < 105 ? 'Likely to tolerate weaning (< 105).' : 'Likely to fail weaning (>= 105).',
  };
}

// --- T7: Mentzer index ---------------------------------------------------
// MCV / RBC count (× 10^12/L). < 13 favors thalassemia, > 13 favors
// iron deficiency. = 13 indeterminate.
// Citation: Mentzer WC. Lancet 1973;1:882.
export function mentzerIndex({ mcvFl, rbcMillionsPerUl }) {
  num('mcvFl', mcvFl, { min: 30, max: 200 });
  num('rbcMillionsPerUl', rbcMillionsPerUl, { min: 0.5, max: 10 });
  // spec-v2037: twelve significant digits, so an exact 13 is indeterminate (67.6 / 5.2 is 12.999999999999998).
  const value = Number((mcvFl / rbcMillionsPerUl).toPrecision(12));
  let interp;
  if (value < 13) interp = 'Favors beta-thalassemia trait.';
  else if (value > 13) interp = 'Favors iron-deficiency anemia.';
  else interp = 'Indeterminate.';
  // spec-v2037: printed so it agrees with the unrounded grade; 12.96 printed "13.0" beside "favors thalassemia".
  return { index: dpSafe(value, [13], 1), interpretation: interp };
}

// --- T8: SAAG (serum-ascites albumin gradient) ---------------------------
// SAAG = serum albumin − ascites albumin (g/dL). >= 1.1 portal HTN;
// < 1.1 non-portal etiology.
// Citation: Runyon BA, Montano AA, Akriviadis EA, et al. Ann Intern Med. 1992;117(3):215-220.
export function saag({ serumAlbumin, ascitesAlbumin }) {
  num('serumAlbumin', serumAlbumin, { min: 0.1, max: 8 });
  num('ascitesAlbumin', ascitesAlbumin, { min: 0, max: 8 });
  const value = serumAlbumin - ascitesAlbumin;
  return {
    // spec-v2037: printed so it agrees with the unrounded grade; 3.55 - 2.46 printed "1.1" beside "Non-portal".
    // Twelve significant digits drop the subtraction's binary noise (3.5 - 2.4 is 1.0999999999999999).
    saag: dpSafe(Number(value.toPrecision(12)), [1.1], 1),
    classification: Number(value.toPrecision(12)) >= 1.1 ? 'Portal hypertension' : 'Non-portal etiology',
  };
}

// --- T9: R-factor (drug-induced liver injury pattern) --------------------
// R = (ALT/ALT_ULN) / (ALP/ALP_ULN).
// > 5 hepatocellular; < 2 cholestatic; 2-5 mixed.
// Citation: Bénichou C. J Hepatol 1990;11:272-276 (CIOMS).
export function rFactorLiver({ alt, altUln, alp, alpUln }) {
  num('alt', alt, { min: 0, max: 50000 });
  num('altUln', altUln, { min: 1, max: 500 });
  num('alp', alp, { min: 0.1, max: 20000 });
  num('alpUln', alpUln, { min: 1, max: 500 });
  // spec-v1753: an envelope lib/bounds.js already declares; the tool refused ten times the ceiling but answered just past it.
  { const f = boundsAdvisory('alt', alt); if (f) throw new RangeError(f); }
  // spec-v2037: twelve significant digits, so an exact R of 5 stays 5 (112/40 over 70/125 is 4.999999999999999).
  const r = Number(((alt / altUln) / (alp / alpUln)).toPrecision(12));
  let pattern;
  // CIOMS: hepatocellular R >= 5, cholestatic R <= 2, mixed between (as restated in PMC6380790 Methods). The tile
  // had the edges exclusive, so exactly 5 and exactly 2 read Mixed.
  if (r >= 5) pattern = 'Hepatocellular';
  else if (r <= 2) pattern = 'Cholestatic';
  else pattern = 'Mixed';
  // spec-v2037: printed so it agrees with the unrounded grade; 4.96 printed "5.0" beside "Mixed".
  return { rFactor: dpSafe(r, [2, 5], 1), pattern };
}

// --- T10: KDIGO AKI staging ----------------------------------------------
// Stage by whichever criterion (creatinine OR urine output) is worst.
//   Stage 1: SCr 1.5-1.9 × baseline OR rise >= 0.3 in 48 h; UO < 0.5 ×
//            6-12 h
//   Stage 2: SCr 2.0-2.9 × baseline; UO < 0.5 × 12+ h
//   Stage 3: SCr 3.0+ × baseline OR SCr >= 4.0 with acute rise OR
//            initiation of RRT; UO < 0.3 × 24 h or anuria 12+ h
// Inputs: baselineCr, currentCr, riseInLast48h (mg/dL), uoMlPerKgPerHour,
//         uoDurationHours, anuriaHours (>= 12 → triggers stage 3 by UO),
//         rrtInitiated.
// Citation: KDIGO Clinical Practice Guideline for AKI. Kidney Int Suppl
// 2012;2:1-138.
// spec-v1158: `anuriaHours = 0` was a DEFAULT PARAMETER, so "no anuria" and "nobody
// asked about anuria" were the same value -- rule 21, and the reason the message
// below could not tell them apart. `null` now, and the renderer passes the blank
// through instead of `Number('')`.
export function kdigoAki({ baselineCr, currentCr, riseInLast48h, uoMlPerKgPerHour, uoDurationHours, anuriaHours = null, rrtInitiated = false }) {
  num('baselineCr', baselineCr, { min: BOUNDS.scr.min, max: BOUNDS.scr.max }); // spec-v1766: the envelope, not a narrower copy
  num('currentCr', currentCr, { min: BOUNDS.scr.min, max: BOUNDS.scr.max }); // spec-v1766: the envelope, not a narrower copy
  // spec-v1761: a negative anuria duration answered exactly as the field left blank once a urine-output pair was
  // entered (it fell under the 12 h test and out of the interpretation). Refused by name now; blank stays optional.
  { const f = gradeFault([['the anuria duration in hours', anuriaHours, 0, Infinity]]); if (f) throw new RangeError(f); }
  const ratio = currentCr / baselineCr;
  // KDIGO requires an acute injury context for any creatinine-based stage:
  // either rise ≥0.3 mg/dL within 48 h, or ratio ≥1.5× baseline within 7 d.
  // Without that context, an elevated SCr is chronic kidney disease, not AKI.
  const acuteRise = (riseInLast48h != null && riseInLast48h >= 0.3) || ratio >= 1.5;
  let crStage = 0;
  if (rrtInitiated) {
    crStage = 3;
  } else if (acuteRise) {
    if (ratio >= 3 || currentCr >= 4) crStage = 3;
    else if (ratio >= 2) crStage = 2;
    else crStage = 1;
  }

  // spec-v1158: two things were wrong on the urine-output side.
  //
  // 1. ANURIA >= 12 H IS STAGE 3 ON ITS OWN. KDIGO's urine-output criterion for
  //    stage 3 is "< 0.3 mL/kg/h for >= 24 h OR anuria for >= 12 h", and the
  //    anuria test sat INSIDE a gate requiring the mL/kg/h figure and its
  //    duration. So a patient with 14 hours of documented anuria and a normal
  //    creatinine read "Does not meet KDIGO AKI criteria" -- a rule-out on a
  //    finding the reader had explicitly entered and the tile then discarded.
  //    Anuria is a urine output of zero by definition; it needs no second figure.
  //
  // 2. A SUB-STAGE OF 0 WAS PRINTED FOR A URINE OUTPUT NOBODY MEASURED. With
  //    neither field given, `uoStage` stayed 0 -- indistinguishable from a normal
  //    output -- and the interpretation went on to say the patient does not meet
  //    criteria at all. That is rule 3: an incomplete assessment may rule in and
  //    never out. It is `null` now, and the interpretation says which half it saw.
  const anuriaStated = anuriaHours != null && Number.isFinite(Number(anuriaHours));
  const uoPairStated = uoMlPerKgPerHour != null && uoDurationHours != null;
  let uoStage = null;
  if (anuriaStated && Number(anuriaHours) >= 12) {
    uoStage = 3;
  } else if (uoPairStated) {
    uoStage = 0;
    if (uoMlPerKgPerHour < 0.3 && uoDurationHours >= 24) uoStage = 3;
    else if (uoMlPerKgPerHour < 0.5 && uoDurationHours >= 12) uoStage = 2;
    else if (uoMlPerKgPerHour < 0.5 && uoDurationHours >= 6) uoStage = 1;
  } else if (anuriaStated) {
    // Anuria stated and under 12 h: that alone cannot reach any UO stage, and
    // without the mL/kg/h figure the lower bands cannot be read either.
    uoStage = null;
  }
  const uoAssessed = uoStage !== null;

  const stage = Math.max(crStage, uoStage === null ? 0 : uoStage);
  let interpretation;
  if (stage > 0) {
    interpretation = `KDIGO AKI Stage ${stage}.`;
    if (!uoAssessed) interpretation += ' The urine output was not assessed, so the stage rests on the creatinine alone and can only rise.';
  } else if (uoAssessed) {
    interpretation = 'Does not meet KDIGO AKI criteria.';
  } else if (anuriaStated) {
    interpretation = `The creatinine does not meet KDIGO AKI criteria, and ${r1(Number(anuriaHours))} h of `
      + 'anuria is short of the 12 h that makes stage 3 on its own -- enter the urine output (mL/kg/h) '
      + 'with its duration for the lower bands (stage 1 is < 0.5 for 6 h). This cannot yet rule AKI out.';
  } else {
    interpretation = 'The creatinine does not meet KDIGO AKI criteria, and the urine output has not been '
      + 'assessed -- enter the urine output (mL/kg/h) with its duration, or the hours of anuria. '
      + 'Stage 3 is < 0.3 mL/kg/h for 24 h or anuria for 12 h, so this cannot yet rule AKI out.';
  }
  return {
    creatinineRatio: r2(ratio),
    creatinineStage: crStage,
    urineOutputStage: uoStage,
    urineOutputAssessed: uoAssessed,
    stage,
    interpretation,
  };
}

// --- T11: Modified Sgarbossa (Smith) -------------------------------------
// STEMI in LBBB / paced rhythm. Three criteria, any positive = positive
// study:
//   A: concordant ST elevation >= 1 mm in any lead
//   B: concordant ST depression >= 1 mm in V1, V2, or V3
//   C: ST/S ratio <= -0.25 in any lead with discordant ST elevation
//      >= 1 mm
// Citation: Smith SW et al. Ann Emerg Med 2012;60:766-776.
export function modifiedSgarbossa({ concordantElevation, concordantDepressionV1V3, stToSRatioBelowMinus025 }) {
  const a = !!concordantElevation;
  const b = !!concordantDepressionV1V3;
  const c = !!stToSRatioBelowMinus025;
  const positive = a || b || c;
  return {
    criterionA: a,
    criterionB: b,
    criterionC: c,
    positive,
    interpretation: positive
      ? 'Positive: consistent with acute coronary occlusion in LBBB / paced rhythm.'
      : 'Negative: does not meet modified Sgarbossa criteria.',
  };
}

// --- T12: Revised Cardiac Risk Index (Lee) -------------------------------
// Six binary risk factors. Risk of major cardiac event (cardiac death, MI,
// or non-fatal cardiac arrest) by count, per Lee 1999 derivation cohort:
// 0 → 0.4%, 1 → 0.9%, 2 → 6.6%, >= 3 → ≥11%.
// Citation: Lee TH et al. Circulation 1999;100:1043-1049.
const RCRI_FACTORS = [
  'highRiskSurgery',          // suprainguinal vascular, intraperitoneal, intrathoracic
  'ischemicHeartDisease',
  'congestiveHeartFailure',
  'cerebrovascularDisease',
  'insulinDependentDm',
  'creatinineOver2',
];
export function rcri(input) {
  const present = RCRI_FACTORS.filter((k) => !!input[k]);
  const count = present.length;
  let riskPct;
  let riskBand;
  if (count === 0)      { riskPct = 0.4;  riskBand = 'Class I (very low)'; }
  else if (count === 1) { riskPct = 0.9;  riskBand = 'Class II (low)'; }
  else if (count === 2) { riskPct = 6.6;  riskBand = 'Class III (moderate)'; }
  else                  { riskPct = 11.0; riskBand = 'Class IV (high; >=11%)'; }
  return {
    factorsPresent: present,
    count,
    majorCardiacEventRiskPct: riskPct,
    riskBand,
  };
}

// --- T13: Pediatric Early Warning Score (PEWS, Monaghan 2005) ------------
// Three subscales 0-3, total 0-9. Trigger thresholds vary by institution;
// >=4 commonly triggers escalation, >=7 commonly triggers code-team / PICU.
// Citation: Monaghan A. Paediatr Nurs 2005;17:32-35.
export function pews({ behaviorScore, cardiovascularScore, respiratoryScore }) {
  for (const [name, v] of [['behaviorScore', behaviorScore], ['cardiovascularScore', cardiovascularScore], ['respiratoryScore', respiratoryScore]]) {
    num(name, v, { min: 0, max: 3 });
    if (!Number.isInteger(v)) throw new RangeError(`${name} must be an integer 0-3`);
  }
  const total = behaviorScore + cardiovascularScore + respiratoryScore;
  let band;
  if (total >= 7) band = 'High concern: consider code team / PICU consult.';
  else if (total >= 4) band = 'Escalate: bedside provider review.';
  else band = 'Low concern: continue routine monitoring.';
  return { total, band };
}

// --- T16: AVPU <-> GCS quick reference -----------------------------------
// AVPU (Alert / Verbal / Pain / Unresponsive) maps loosely to GCS bands.
// McNarry & Goldhill, Anaesthesia 2004;59:34-37.
const AVPU_TO_GCS = {
  A: { typical: 15, range: [14, 15], note: 'Alert and oriented.' },
  V: { typical: 13, range: [12, 14], note: 'Responds to voice.' },
  P: { typical: 8,  range: [7, 9],   note: 'Responds to pain only.' },
  U: { typical: 3,  range: [3, 6],   note: 'Unresponsive.' },
};
export function avpuToGcs(level) {
  const key = String(level || '').toUpperCase().trim();
  if (!AVPU_TO_GCS.hasOwnProperty(key)) throw new RangeError('AVPU must be A, V, P, or U');
  const row = AVPU_TO_GCS[key];
  // spec-v1849: a copy. Returning the module constant itself hands the caller the data every later answer
  // is built from, and anything done to it is done to those answers too.
  return { level: key, ...row, range: [...row.range] };
}

// --- T17: Albumin-corrected anion gap (Figge) ----------------------------
// AG = Na - (Cl + HCO3). Standard reference range 8-12 mEq/L (assumes normal
// albumin ~4.0 g/dL). Each 1 g/dL drop in albumin lowers the measured AG by
// ~2.5 mEq/L, so hypoalbuminemic patients can mask a true high-AG acidosis.
//   correctedAG = measuredAG + 2.5 * (4.0 - albumin g/dL)
// Citation: Figge J, Jabor A, Kazda A, Fencl V. Anion gap and hypoalbuminemia.
// Crit Care Med. 1998;26(11):1807-1810. Original derivation: Figge et al.,
// J Lab Clin Med 1992;120:713-719.
//
// `includePotassium=true` switches to the (Na+K) - (Cl+HCO3) form, which some
// labs report. Reference range with K is 12-16 mEq/L.
export function correctedAnionGap({ na, k = null, cl, hco3, albuminGdl, includePotassium = false }) {
  num('na', na, { min: BOUNDS.sodium.min, max: BOUNDS.sodium.max }); // spec-v1766: the envelope, not a narrower copy
  num('cl', cl, { min: BOUNDS.chloride.min, max: BOUNDS.chloride.max }); // spec-v1765: the envelope, not a narrower copy
  num('hco3', hco3, { min: 0, max: BOUNDS.bicarbonate.max }); // spec-v1766: the envelope, not a narrower copy (the floor below is boundsAdvisory's)
  num('albuminGdl', albuminGdl, { min: 0.5, max: 8 });
  // spec-v1760: a value below the floor lib/bounds.js declares answered; no finder had driven a floor.
  { const f = boundsAdvisory('bicarbonate', hco3); if (f) throw new RangeError(f); }
  let measuredAg;
  if (includePotassium) {
    if (k === null || k === undefined) throw new TypeError('k required when include potassium=true');
    num('k', k, { min: 1, max: 12 });
    measuredAg = (na + k) - (cl + hco3);
  } else {
    measuredAg = na - (cl + hco3);
  }
  const correctedAg = measuredAg + 2.5 * (4.0 - albuminGdl);
  const refLow = includePotassium ? 12 : 8;
  const refHigh = includePotassium ? 16 : 12;
  let band;
  if (correctedAg > refHigh) band = `Elevated (>${refHigh}): consider HAGMA workup (MUDPILES / GOLDMARK).`;
  else if (correctedAg < refLow) band = `Low (<${refLow}): rare; consider lab error, hypoalbuminemia not yet corrected, or paraproteinemia.`;
  else band = `Within reference range ${refLow}-${refHigh}.`;
  return {
    measuredAg: r1(measuredAg),
    correctedAg: r1(correctedAg),
    referenceLow: refLow,
    referenceHigh: refHigh,
    band,
    formulaNote: includePotassium
      ? 'AG = (Na + K) - (Cl + HCO3); reference range 12-16 mEq/L assumes normal albumin ~4.0 g/dL.'
      : 'AG = Na - (Cl + HCO3); reference range 8-12 mEq/L assumes normal albumin ~4.0 g/dL.',
    citation: 'Figge J et al., Crit Care Med 1998;26:1807-10.',
  };
}

// --- T20: ABCD-squared TIA stroke risk score ----------------------------
// Five binary/categorical features summed to a 0-7 score predicting 2-day,
// 7-day, and 90-day stroke risk after TIA.
//   A: Age >= 60                                                  (+1)
//   B: BP >= 140/90 at first eval                                 (+1)
//   C: Clinical features    unilateral weakness                   (+2)
//                          speech disturbance without weakness    (+1)
//                          other                                  (0)
//   D: Duration             >= 60 min                             (+2)
//                          10-59 min                              (+1)
//                          < 10 min                               (0)
//   D: Diabetes                                                   (+1)
//
// Risk bands (2-day stroke risk in original derivation):
//   0-3 Low (~1.0%); 4-5 Moderate (~4.1%); 6-7 High (~8.1%).
// Citation: Johnston SC, Rothwell PM, Nguyen-Huynh MN, et al. Validation
// and refinement of scores to predict very early stroke risk after
// transient ischaemic attack. Lancet. 2007;369(9558):283-292.
export function abcd2({ age, sbp, dbp, clinicalFeatures, durationMinutes, diabetes }) {
  num('age', age, { min: 0, max: 130 });
  num('sbp', sbp, { min: BOUNDS.sbp.min, max: BOUNDS.sbp.max }); // spec-v1766: the envelope, not a narrower copy
  num('dbp', dbp, { min: BOUNDS.dbp.min, max: BOUNDS.dbp.max }); // spec-v1766: the envelope, not a narrower copy
  num('durationMinutes', durationMinutes, { min: 0, max: 1440 });
  // spec-v1737: a diastolic above the systolic is not a blood pressure (lib/num.js orderFault).
  { const f = orderFault([['diastolic pressure', dbp, 'systolic pressure', sbp, 'the diastolic is the lowest pressure of the cardiac cycle and the systolic the highest, so it cannot be higher.']]); if (f) throw new RangeError(f); }
  if (typeof diabetes !== 'boolean') throw new TypeError('diabetes must be boolean');
  const allowedClinical = new Set(['weakness', 'speech', 'other']);
  if (!allowedClinical.has(clinicalFeatures)) {
    throw new RangeError('clinical features must be one of: weakness, speech, other');
  }

  const a = age >= 60 ? 1 : 0;
  const b = (sbp >= 140 || dbp >= 90) ? 1 : 0;
  const c = clinicalFeatures === 'weakness' ? 2 : (clinicalFeatures === 'speech' ? 1 : 0);
  const d1 = durationMinutes >= 60 ? 2 : (durationMinutes >= 10 ? 1 : 0);
  const d2 = diabetes ? 1 : 0;
  const total = a + b + c + d1 + d2;

  let band, twoDayRisk;
  if (total <= 3) { band = 'Low risk'; twoDayRisk = '~1.0%'; }
  else if (total <= 5) { band = 'Moderate risk'; twoDayRisk = '~4.1%'; }
  else { band = 'High risk'; twoDayRisk = '~8.1%'; }

  return {
    total,
    components: { age: a, bp: b, clinical: c, duration: d1, diabetes: d2 },
    band,
    twoDayStrokeRisk: twoDayRisk,
    interpretation: `ABCD2 ${total}/7 - ${band} (2-day stroke risk ${twoDayRisk}).`,
    citation: 'Johnston SC et al. Lancet 2007;369:283-292.',
  };
}
