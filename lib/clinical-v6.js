// spec-v55: bedside hematology, renal/acid-base, and oxygenation math.
// Pure functions only. Citations live inline in lib/meta.js and in
// docs/clinical-citations.md; renderers in views/group-v7.js wire these to the
// home grid. r1/r2/r3, num, fmt come from lib/num.js (spec-v53 §4.1) — no
// re-declaration. Every division denominator is guarded: a non-positive or
// conditions-invalid denominator returns null so the renderer shows a fmt()
// fallback, never NaN/Infinity/undefined (spec-v53 §3).

import { r1, r2, r3, num, orderFault } from './num.js';
import { BOUNDS, boundsAdvisory } from './bounds.js';
import { dpSafe } from './cut-display.js';

// --- 2.1 anc: Absolute Neutrophil Count + CTCAE neutropenia grade ----------
// ANC (cells/µL) = WBC (K/µL) × (segs% + bands%) × 10. WBC in K/µL == ×10⁹/L.
// Grades per CTCAE v5.0: normal ≥1500, mild 1000–1499, moderate 500–999,
// severe <500 (<500 = neutropenic precautions; fever is an emergency).
export function anc({ wbc, segs, bands }) {
  // spec-v1763: the envelope, not a narrower copy
  num('wbc', wbc, { min: 0, max: BOUNDS.wbc.max });
  num('segs', segs, { min: 0, max: 100 });
  num('bands', bands, { min: 0, max: 100 });
  // spec-v1753: an envelope lib/bounds.js already declares; the tool refused ten times the ceiling but answered just past it.
  { const f = boundsAdvisory('wbc', wbc); if (f) throw new RangeError(f); }
  const fraction = segs + bands;
  if (fraction > 100) throw new RangeError('segs + bands must be <= 100');
  const ancVal = Math.round(wbc * fraction * 10); // cells/µL, integer
  // spec-v1641 row 5 (corrected October 10, 2026, on reading both Quick References, "Neutrophil count decreased"):
  // the labels were "grade 1" at 1,000-1,499, "grade 2-3" at 500-999 and "grade 4" under 500, citing v5.0 -- which
  // match neither version. v5.0: grade 2 below 1,500 to 1,000; grade 3 below 1,000 to 500; grade 4 below 500
  // (grade 1 is below the lab's lower limit of normal to 1,500). v6.0 (2025): grade 1 below 1,500 to 1,000; grade 2
  // below 1,000 to 500; grade 3 below 500 to 100; grade 4 below 100. Both are printed, since trials use either.
  let grade; let ctcaeV6 = null; let ctcaeV5 = null;
  if (ancVal >= 1500) grade = 'Normal (>=1500/uL): no CTCAE v6.0 grade; v5.0 grade 1 only if below the lab lower limit of normal';
  else if (ancVal >= 1000) { ctcaeV6 = 1; ctcaeV5 = 2; grade = 'Mild neutropenia (1000-1499/uL): CTCAE v6.0 grade 1; v5.0 grade 2'; }
  else if (ancVal >= 500) { ctcaeV6 = 2; ctcaeV5 = 3; grade = 'Moderate neutropenia (500-999/uL): CTCAE v6.0 grade 2; v5.0 grade 3'; }
  else if (ancVal >= 100) { ctcaeV6 = 3; ctcaeV5 = 4; grade = 'Severe neutropenia (100-499/uL): CTCAE v6.0 grade 3; v5.0 grade 4'; }
  else { ctcaeV6 = 4; ctcaeV5 = 4; grade = 'Severe neutropenia (<100/uL): CTCAE v6.0 grade 4; v5.0 grade 4'; }
  const precautions = ancVal < 500;
  return { anc: ancVal, grade, ctcaeV6, ctcaeV5, precautions };
}

// --- 2.2 retic-index: corrected reticulocyte % + Reticulocyte Production Index
// Corrected retic % = retic% × (Hct / 45). Maturation factor by Hct (Hillman &
// Finch): Hct >=35 -> 1.0; 25-34.9 -> 1.5; 20-24.9 -> 2.0; <20 -> 2.5.
// RPI = corrected retic / maturation factor. RPI <2 = inadequate marrow
// response (hypoproliferative); RPI >=2 = adequate (hemolysis / blood loss).
function maturationFactor(hct) {
  if (hct >= 35) return 1.0;
  if (hct >= 25) return 1.5;
  if (hct >= 20) return 2.0;
  return 2.5;
}
export function reticIndex({ reticPct, hct }) {
  num('reticPct', reticPct, { min: 0, max: 100 });
  // spec-v1768: the floor names a recorded survival (1.4 g/dL)
  num('hct', hct, { min: BOUNDS.hematocrit.min, max: BOUNDS.hematocrit.max }); // spec-v1765: the envelope, not a narrower copy
  const corrected = reticPct * (hct / 45);
  const factor = maturationFactor(hct);
  const rpi = corrected / factor;
  const band = rpi < 2
    ? 'RPI <2: inadequate marrow response (hypoproliferative anemia)'
    : 'RPI >=2: adequate marrow response (hemolysis or blood loss)';
  return { correctedRetic: r2(corrected), maturationFactor: factor, rpi: r2(rpi), band };
}

// --- 2.3 tsat: transferrin saturation + iron-studies pattern ----------------
// TSAT (%) = serum iron / TIBC × 100. Pattern per KDIGO anemia / AGA-ACG iron
// guidance. Ferritin optional (ng/mL); a low ferritin (<30) with low TSAT is
// absolute iron deficiency; normal/high ferritin with low TSAT is functional
// iron deficiency / anemia of inflammation.
export function tsat({ ironUgDl, tibcUgDl, ferritinNgMl = null }) {
  num('ironUgDl', ironUgDl, { min: 0, max: 1000 });
  num('tibcUgDl', tibcUgDl, { min: 1, max: 1500 });
  const pct = (ironUgDl / tibcUgDl) * 100;
  let pattern;
  const low = pct < 20;
  const high = pct > 50;
  if (low && ferritinNgMl != null && ferritinNgMl < 30) {
    pattern = 'TSAT <20% with low ferritin: absolute iron deficiency';
  } else if (low && ferritinNgMl != null) {
    pattern = 'TSAT <20% with normal/high ferritin: functional iron deficiency / anemia of inflammation';
  } else if (low) {
    pattern = 'TSAT <20%: iron-deficient pattern (check ferritin to separate absolute vs functional)';
  } else if (pct > 100) {
    // spec-v1784: with the two values swapped -- iron 450, TIBC 30 -- this reported "TSAT 1500%" and offered
    // a hemochromatosis work-up. TIBC is a CAPACITY, so a saturation above 100% means the serum iron exceeds
    // the capacity to bind it, and the pair is usually a transcription the wrong way round. It is not
    // refused: the serum iron genuinely can exceed TIBC in acute iron ingestion, and a tool that turned that
    // reading away would be worse than one that states it. So the arithmetic stays on screen and the
    // sentence says what it means, instead of naming a work-up for a chronic condition.
    pattern = `TSAT ${r1(pct)}%: the serum iron is above the total iron-binding capacity, which is the capacity to bind it. Check that the iron and TIBC are the right way round and in the same units.`;
  } else if (high) {
    pattern = 'TSAT >50%: iron-overload pattern; consider hemochromatosis work-up';
  } else {
    pattern = 'TSAT 20-50%: within the usual reference range';
  }
  return { tsat: r1(pct), pattern };
}

// --- 2.4 cci-platelet: Corrected Count Increment (platelet refractoriness) ---
// CCI = (post − pre platelet, ×10⁹/L) × 1000 × BSA (m²) / dose (×10¹¹). The
// ×1000 converts the ×10⁹/L increment to per-µL so the conventional CCI scale
// (good response >7500) holds. Refractory: CCI <5000–7500 on two sequential
// 10–60 min post-transfusion counts (AABB Technical Manual).
export function cciPlatelet({ prePlt, postPlt, bsaM2, doseE11 }) {
  // spec-v1763: the envelope, not a narrower copy
  num('prePlt', prePlt, { min: 0, max: BOUNDS.platelets.max });
  num('postPlt', postPlt, { min: 0, max: BOUNDS.platelets.max });
  num('bsaM2', bsaM2, { min: 0.1, max: 3 });
  num('doseE11', doseE11, { min: 0.1, max: 20 });
  // spec-v1753: an envelope lib/bounds.js already declares; the tool refused ten times the ceiling but answered just past it.
  { const f = [['platelets', prePlt], ['platelets', postPlt]].map(([k, v]) => boundsAdvisory(k, v)).find(Boolean); if (f) throw new RangeError(f); }
  const increment = postPlt - prePlt;
  const cci = (increment * 1000 * bsaM2) / doseE11;
  const refractory = cci < 7500;
  const band = refractory
    ? 'CCI <7500: inadequate increment; if a second sequential CCI is also low, suspect refractoriness (consider HLA-matched platelets)'
    : 'CCI >=7500: adequate increment for this transfusion';
  return { cci: Math.round(cci), increment, refractory, band };
}

// --- 2.5 ldl-calc: calculated LDL (Friedewald + NIH/Sampson) ----------------
// Friedewald (1972): LDL = TC − HDL − TG/5; invalid for TG >= 400 mg/dL (the
// fixed /5 VLDL factor breaks down). For the second, high-TG-accurate estimate
// this tile ships the closed-form NIH equation (Sampson 2020, JAMA Cardiol)
// rather than the Martin/Hopkins method: Martin/Hopkins requires a 180-cell
// proprietary strata lookup table that cannot be source-verified here, and the
// project's correctness floor (spec-v11) forbids shipping an unverifiable
// clinical table. The NIH equation is a published, validated, closed-form
// estimator designed for the same TG <= 800 / low-LDL use case. See
// docs/audits/v11/ldl-calc.md for this deliberate substitution.
//   NIH LDL = TC/0.948 − HDL/0.971 − (TG/8.56 + TG×nonHDL/2140 − TG²/16100) − 9.44
export function ldlCalc({ totalChol, hdl, tg }) {
  num('totalChol', totalChol, { min: 50, max: 1000 });
  num('hdl', hdl, { min: 5, max: 200 });
  num('tg', tg, { min: BOUNDS.triglycerides.min, max: BOUNDS.triglycerides.max }); // spec-v1765/v1766: the envelope, not a narrower copy
  // spec-v1737: a cholesterol fraction above the total it is part of (lib/num.js orderFault).
  { const f = orderFault([['HDL cholesterol', hdl, 'total cholesterol', totalChol, 'HDL is part of the total cholesterol, so it cannot be higher.']]); if (f) throw new RangeError(f); }
  const nonHdl = totalChol - hdl;
  const friedewald = tg < 400 ? totalChol - hdl - tg / 5 : null;
  let nih = null;
  if (tg <= 800) {
    nih = totalChol / 0.948
      - hdl / 0.971
      - (tg / 8.56 + (tg * nonHdl) / 2140 - (tg * tg) / 16100)
      - 9.44;
    if (nih < 0) nih = null; // physiologically implausible at extreme inputs
  }
  const note = tg >= 400
    ? 'TG >=400 mg/dL: Friedewald is invalid; use the NIH estimate or a direct LDL assay.'
    : 'Friedewald valid (TG <400). The NIH/Sampson estimate is more accurate at high TG / low LDL.';
  return {
    nonHdl: Math.round(nonHdl),
    friedewald: friedewald == null ? null : Math.round(friedewald),
    nih: nih == null ? null : Math.round(nih),
    note,
  };
}

// --- 2.6 eag-a1c: estimated average glucose from A1c (ADAG) ------------------
// eAG (mg/dL) = 28.7 × A1c − 46.7 (Nathan 2008). mmol/L = mg/dL / 18.0.
export function eagA1c({ a1c }) {
  num('a1c', a1c, { min: 3, max: 20 });
  const mgdl = 28.7 * a1c - 46.7;
  // r3() first to absorb the floating-point error at the .5 rounding boundary
  // (A1c 6.0% -> 125.5 -> 126 mg/dL, the published ADAG value).
  return { eagMgDl: Math.round(r3(mgdl)), eagMmolL: r1(mgdl / 18.0) };
}

// --- 2.7 cao2-do2: arterial O₂ content + O₂ delivery ------------------------
// CaO2 (mL O2/dL) = (1.34 × Hb × SaO2/100) + (0.0031 × PaO2). DO2 (mL O2/min) =
// CaO2 × cardiac output (L/min) × 10 (the 10 converts dL→L). Cardiac output
// optional; DO2 only when supplied.
export function cao2Do2({ hb, sao2, pao2, cardiacOutput = null }) {
  num('hb', hb, { min: 1, max: BOUNDS.hemoglobin.max }); // spec-v1765: the envelope, not a narrower copy
  num('sao2', sao2, { min: 1, max: 100 });
  num('pao2', pao2, { min: 1, max: 700 });
  // spec-v1760: a value below the floor lib/bounds.js declares answered; no finder had driven a floor.
  { const f = boundsAdvisory('paO2', pao2); if (f) throw new RangeError(f); }
  const bound = 1.34 * hb * (sao2 / 100);
  const dissolved = 0.0031 * pao2;
  const cao2 = bound + dissolved;
  let do2 = null;
  if (cardiacOutput != null) {
    num('cardiacOutput', cardiacOutput, { min: 0.5, max: 20 });
    do2 = cao2 * cardiacOutput * 10;
  }
  return {
    cao2: r2(cao2),
    boundO2: r2(bound),
    dissolvedO2: r2(dissolved),
    do2: do2 == null ? null : Math.round(do2),
  };
}

// --- 2.8 oxygenation-index: OI + OSI (PALICC-2 peds ARDS) -------------------
// OI = (FiO2 × mean airway pressure × 100) / PaO2. OSI = (FiO2 × MAP × 100) /
// SpO2. spec-v2032: PALICC-2 (Emeriaud 2023, PMC9848214, Table 1, DS 1.4.1 and 1.4.5) defines PARDS on invasive
// ventilation at OI >= 4 or OSI >= 5 and stratifies it in TWO grades: mild/moderate OI < 16 or OSI < 12, severe
// OI >= 16 or OSI >= 12. The bands here were the 2015 PALICC-1 three grades (mild 4-8, moderate 8-16; OSI cut
// at 7.5 and 12.3), so an OSI of 12 to 12.2 read "moderate" where the cited guideline says severe. Table 1
// note b: when SpO2 is used, ensure it is 97% or less, so an OSI from a higher SpO2 is not graded.
function oiBand(oi) {
  if (oi < 4) return 'OI <4: below the pediatric-ARDS threshold';
  if (oi < 16) return 'OI 4 to under 16: mild/moderate pediatric ARDS';
  return 'OI >=16: severe pediatric ARDS';
}
function osiBand(osi, spo2) {
  if (spo2 > 97) return 'SpO2 above 97%: PALICC-2 uses OSI only when SpO2 is 97% or less, so this OSI is not graded';
  if (osi < 5) return 'OSI <5: below the pediatric-ARDS threshold';
  if (osi < 12) return 'OSI 5 to under 12: mild/moderate pediatric ARDS';
  return 'OSI >=12: severe pediatric ARDS';
}
export function oxygenationIndex({ fio2, map, pao2 = null, spo2 = null }) {
  num('fio2', fio2, { min: 0.21, max: 1.0 });
  num('map', map, { min: 1, max: 60 });
  let oi = null;
  let oiInterp = null;
  if (pao2 != null) {
    num('pao2', pao2, { min: 1, max: 700 });
    // spec-v1760: a value below the floor lib/bounds.js declares answered; no finder had driven a floor.
    { const f = boundsAdvisory('paO2', pao2); if (f) throw new RangeError(f); }
    oi = (fio2 * map * 100) / pao2;
    oiInterp = oiBand(oi);
  }
  let osi = null;
  let osiInterp = null;
  if (spo2 != null) {
    num('spo2', spo2, { min: 1, max: 100 });
    osi = (fio2 * map * 100) / spo2;
    osiInterp = osiBand(osi, spo2);
  }
  return {
    // Printed so the shown value sits on the same side of 4/16 (5/12) as the graded one: 11.96 is not "12.0" beside "under 12".
    oi: oi == null ? null : dpSafe(oi, [4, 16], 1),
    oiBand: oiInterp,
    osi: osi == null ? null : dpSafe(osi, [5, 12], 1),
    osiBand: osiInterp,
  };
}

// --- 2.9 driving-pressure: ΔP + static/dynamic compliance ------------------
// ΔP = plateau − PEEP; static compliance = Vt / ΔP; dynamic compliance = Vt /
// (peak − PEEP). ΔP ≤15 cmH2O is the lung-protective target (Amato 2015).
export function drivingPressure({ plateau, peep, tidalVolume, peak = null }) {
  num('plateau', plateau, { min: 0, max: 80 });
  num('peep', peep, { min: 0, max: 50 });
  num('tidalVolume', tidalVolume, { min: 1, max: 3000 });
  const dp = plateau - peep;
  if (dp <= 0) {
    // spec-v1736: this was returned as an answer (agents saw valid: true with null numbers).
    return { valid: false, drivingPressure: null, staticCompliance: null, dynamicCompliance: null,
      band: 'Plateau must exceed PEEP for a valid driving pressure', message: 'Plateau must exceed PEEP for a valid driving pressure.' };
  }
  const cstat = tidalVolume / dp;
  let cdyn = null;
  if (peak != null) {
    num('peak', peak, { min: 0, max: 120 });
    // spec-v1736: peak is plateau plus the resistive pressure, so a peak below the plateau put the
    // dynamic compliance above the static one, which cannot happen.
    if (peak < plateau) throw new RangeError(`The peak pressure (${peak}) is below the plateau (${plateau}); peak is plateau plus the resistive pressure, so it cannot be lower. Check the values entered.`);
    const transAirway = peak - peep;
    cdyn = transAirway > 0 ? tidalVolume / transAirway : null;
  }
  const band = dp <= 15
    ? 'Driving pressure <=15 cmH2O: within the lung-protective target'
    : 'Driving pressure >15 cmH2O: above the lung-protective target (associated with worse ARDS survival)';
  return {
    drivingPressure: r1(dp),
    staticCompliance: r1(cstat),
    dynamicCompliance: cdyn == null ? null : r1(cdyn),
    band,
  };
}

// --- 2.10 ttkg: Transtubular Potassium Gradient -----------------------------
// TTKG = (urine K / plasma K) / (urine osm / plasma osm). Interpretable ONLY
// when urine osm > plasma osm AND urine Na > 25 mEq/L (Halperin & Kamel). The
// renderer surfaces the precondition guard rather than computing on it.
// Interpretation thresholds per spec-v19 3.2.4 (Ethier 1990): hypokalemia
// TTKG >3 = renal K wasting (<3 = appropriate conservation); hyperkalemia
// TTKG <7 = impaired excretion / hypoaldosteronism (>7 = appropriate).
export function ttkg({ urineK, plasmaK, urineOsm, plasmaOsm, urineNa }) {
  num('urineK', urineK, { min: 0, max: 400 });
  num('plasmaK', plasmaK, { min: BOUNDS.potassium.min, max: BOUNDS.potassium.max }); // spec-v1766: the envelope, not a narrower copy
  num('urineOsm', urineOsm, { min: 1, max: 1500 });
  num('plasmaOsm', plasmaOsm, { min: 100, max: 400 });
  num('urineNa', urineNa, { min: 0, max: 400 });
  if (!(urineOsm > plasmaOsm)) {
    return { ttkg: null, valid: false,
      note: 'Not interpretable: urine osmolality must exceed plasma osmolality.' };
  }
  if (!(urineNa > 25)) {
    return { ttkg: null, valid: false,
      note: 'Not interpretable: urine Na must be > 25 mEq/L (adequate distal Na delivery).' };
  }
  const value = (urineK / plasmaK) / (urineOsm / plasmaOsm);
  let band;
  if (plasmaK < 3.5) {
    band = value < 3
      ? 'Hypokalemia with TTKG <3: appropriate renal K conservation (extrarenal loss)'
      : 'Hypokalemia with TTKG >3: renal potassium wasting';
  } else if (plasmaK > 5.0) {
    band = value < 7
      ? 'Hyperkalemia with TTKG <7: impaired renal K excretion (e.g. hypoaldosteronism)'
      : 'Hyperkalemia with TTKG >7: appropriate renal K excretion';
  } else {
    band = 'Plasma K within range; TTKG is interpreted in the context of hypo- or hyperkalemia';
  }
  return { ttkg: r1(value), valid: true, band };
}

// --- 2.11 urine-anion-gap: UAG (non-gap metabolic acidosis) -----------------
// UAG = urine Na + urine K − urine Cl. Negative -> appropriate NH4+ excretion
// (GI bicarbonate loss, e.g. diarrhea). Positive -> impaired NH4+ excretion
// (renal tubular acidosis). (Goldstein 1986.)
export function urineAnionGap({ urineNa, urineK, urineCl }) {
  num('urineNa', urineNa, { min: 0, max: 400 });
  num('urineK', urineK, { min: 0, max: 400 });
  num('urineCl', urineCl, { min: 0, max: 400 });
  const uag = urineNa + urineK - urineCl;
  const band = uag < 0
    ? 'Negative UAG: appropriate renal ammonium excretion (GI bicarbonate loss, e.g. diarrhea)'
    : 'Positive UAG: impaired renal ammonium excretion (renal tubular acidosis)';
  return { uag: Math.round(uag), band };
}

// --- 2.12 acid-base-deficit: bicarbonate deficit + sodium deficit -----------
// HCO3 deficit (mEq) = 0.5 × weight × (target − measured HCO3). Na deficit
// (mEq) = TBW × (target − measured Na), TBW = weight × (0.6 male / 0.5 female).
// These are deficit ESTIMATES, not infusion rates. Over-rapid correction is
// dangerous in BOTH directions: raising a chronic hyponatremia by >8 mEq/L/24h
// risks osmotic demyelination, and lowering a chronic hypernatremia by
// >10 mEq/L/24h risks cerebral edema (Adrogue-Madias ceilings).
export function acidBaseDeficit({ weightKg, sex, measuredHco3, targetHco3, measuredNa, targetNa }) {
  num('weightKg', weightKg, { min: 1, max: 400 });
  num('measuredHco3', measuredHco3, { min: BOUNDS.bicarbonate.min, max: BOUNDS.bicarbonate.max }); // spec-v1766: the envelope, not a narrower copy
  num('targetHco3', targetHco3, { min: 1, max: 50 });
  num('measuredNa', measuredNa, { min: BOUNDS.sodium.min, max: BOUNDS.sodium.max }); // spec-v1766: the envelope, not a narrower copy
  num('targetNa', targetNa, { min: 90, max: 200 });
  // spec-v1760: a value below the floor lib/bounds.js declares answered; no finder had driven a floor.
  { const f = boundsAdvisory('bicarbonate', measuredHco3); if (f) throw new RangeError(f); }
  const tbwFraction = sex === 'F' ? 0.5 : 0.6;
  const tbw = weightKg * tbwFraction;
  const hco3Deficit = 0.5 * weightKg * (targetHco3 - measuredHco3);
  const naDeficit = tbw * (targetNa - measuredNa);
  const hyponatremiaWarn = measuredNa < 135 && (targetNa - measuredNa) > 8
    ? 'Correcting Na by more than 8 mEq/L in 24 h risks osmotic demyelination; limit the rate.'
    : null;
  const hypernatremiaWarn = measuredNa > 145 && (measuredNa - targetNa) > 10
    ? 'Lowering Na by more than 10 mEq/L in 24 h risks cerebral edema; limit the rate.'
    : null;
  return {
    tbwLiters: r1(tbw),
    hco3DeficitMeq: Math.round(hco3Deficit),
    naDeficitMeq: Math.round(naDeficit),
    hyponatremiaWarn,
    hypernatremiaWarn,
  };
}

// --- 2.13 schwartz-egfr: bedside pediatric eGFR -----------------------------
// eGFR (mL/min/1.73m²) = 0.413 × height (cm) / serum creatinine (mg/dL).
// Validated for ages 1–18 with IDMS-traceable creatinine (Schwartz 2009); not
// for neonates or adults (the adult egfr-suite owns those).
export function schwartzEgfr({ heightCm, scr }) {
  num('heightCm', heightCm, { min: 30, max: 200 });
  num('scr', scr, { min: 0.1, max: 20 });
  const egfr = (0.413 * heightCm) / scr;
  let band;
  if (egfr >= 90) band = 'eGFR >=90: normal/high (CKD stage G1 if other markers present)';
  else if (egfr >= 60) band = 'eGFR 60-89: mildly decreased (G2)';
  else if (egfr >= 45) band = 'eGFR 45-59: mild-moderate decrease (G3a)';
  else if (egfr >= 30) band = 'eGFR 30-44: moderate-severe decrease (G3b)';
  else if (egfr >= 15) band = 'eGFR 15-29: severely decreased (G4)';
  else band = 'eGFR <15: kidney failure (G5)';
  return { egfr: r1(egfr), band };
}
