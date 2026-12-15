// spec-v226: nephrology, electrolyte & fluid formulas — Watson total body water,
// the Salazar-Corcoran obese creatinine clearance, estimated plasma volume status,
// the furosemide stress test, the fractional excretion of bicarbonate, and the
// pH-corrected serum potassium. Every id was verified absent by a direct scan of
// app.js first (spec-v85 §6.2). None duplicates a live tile; v226 runs no AI and
// makes no runtime network call. These estimate / stratify — they are NOT a fluid,
// dosing, or dialysis order (spec-v11 §5.3).
//
//   watsonTbw   - Watson total body water
//   salazarCorcoran - Salazar-Corcoran creatinine clearance (obese)
//   epvs        - estimated plasma volume status (Duarte)
//   furosemideStressTest - furosemide stress test
//   feBicarbonate - fractional excretion of bicarbonate
//   correctedPotassiumPh - pH-corrected serum potassium
//
// FORMULAS / COEFFICIENTS RE-FETCHED, NEVER RECALLED (spec-v97), cross-verified
// across >= 2 independent open sources at implementation (see per-function
// headers).

import { num, r1, r2, gradeFault } from './num.js';
import { boundsAdvisory, BOUNDS } from './bounds.js';

// spec-v1226: `pos` and `real` below return `null` for a blank field, for a
// non-number AND for a value outside their own bounds, and every caller reads
// `null` as absent. So a reader who typed a hematocrit of 750% was told
// *"Enter hematocrit (%) and hemoglobin (g/dL), both greater than 0"* -- retyped
// the same number, and got the same sentence. A refusal with no way out.
//
// `gradeFault` (lib/num.js, spec-v1209) is the half that tells the two apart: it
// SKIPS a blank, so each function's own carefully-worded missing-value message
// still runs and still names every field at once, and it reports only the value
// that is out of range, by name and with the range.
//
// THE BOUNDS BELOW ARE THE CALLERS' OWN, copied from the `pos`/`real` call that
// already enforced them silently. Nothing clinical is decided in this wave and
// no envelope moves; the same inputs are accepted and rejected as before, and
// the rejected ones now say why.

function bool(v) { return v === true || v === 1 || v === '1' || v === 'true' || v === 'on' || v === 'yes'; }
function pos(v, hi) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0 || n > hi) return null;
  return n;
}
function real(v, lo, hi) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < lo || n > hi) return null;
  return n;
}

// --- Watson TBW --------------------------------------------------------------
// Watson PE, Watson ID, Batt RD, Am J Clin Nutr 1980;33(1):27-39: Men TBW(L) =
// 2.447 - 0.09156*age + 0.1074*height(cm) + 0.3362*weight(kg); Women TBW(L) =
// -2.097 + 0.1069*height(cm) + 0.2466*weight(kg).
const WATSON_NOTE = 'Watson total body water (Watson PE, Watson ID, Batt RD, Am J Clin Nutr 1980;33(1):27-39): Men TBW(L) = 2.447 - 0.09156*age + 0.1074*height(cm) + 0.3362*weight(kg); Women TBW(L) = -2.097 + 0.1069*height(cm) + 0.2466*weight(kg). An estimate of body water for dosing and sodium calculations, not a fluid order.';
export function watsonTbw(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const age = pos(o.age, 130);
  const ht = pos(o.height, 300);
  const wt = pos(o.weight, 700);
  const fault = gradeFault([
    ['the age in years', o.age, null, 130],
    ['the height in cm', o.height, null, 300],
    ['the weight in kg', o.weight, null, 700],
  ]);
  if (fault) return { valid: false, message: fault };
  if (age === null || ht === null || wt === null) {
    return { valid: false, message: 'Enter age (years), height (cm), and weight (kg), and select sex.' };
  }
  // spec-v1760: a value below the floor lib/bounds.js declares answered; no finder had driven a floor.
  { const f = boundsAdvisory('heightM', ht / 100) || boundsAdvisory('weightKg', wt); if (f) return { valid: false, message: f }; }
  const male = !bool(o.female);
  const tbw = male
    ? 2.447 - 0.09156 * age + 0.1074 * ht + 0.3362 * wt
    : -2.097 + 0.1069 * ht + 0.2466 * wt;
  const value = r1(num('Watson TBW', tbw, { min: 0, max: 200 }));
  return { valid: true, value, abnormal: false, bandLabel: `TBW ${value} L`, band: `Watson total body water ${value} L (${male ? 'male' : 'female'} equation).`, detail: `age ${Math.round(age)}, height ${r1(ht)} cm, weight ${r1(wt)} kg.`, note: WATSON_NOTE };
}

// --- Salazar-Corcoran CrCl ---------------------------------------------------
// Salazar DE, Corcoran GB, Am J Med 1988;84(6):1053-1060 (for obesity): Men CrCl
// = [(137 - age) x (0.285*weight(kg) + 12.1*height(m)^2)] / (51 x SCr(mg/dL)); Women
// CrCl = [(146 - age) x (0.287*weight + 9.74*height^2)] / (60 x SCr).
const SALAZAR_NOTE = 'Salazar-Corcoran creatinine clearance (Salazar DE, Corcoran GB, Am J Med 1988;84(6):1053-1060): for obese patients (BMI >= 30) where Cockcroft-Gault overestimates. Men CrCl = [(137 - age) x (0.285*weight + 12.1*height(m)^2)] / (51 x SCr); Women CrCl = [(146 - age) x (0.287*weight + 9.74*height^2)] / (60 x SCr), SCr in mg/dL. An estimate, not a dosing order.';
export function salazarCorcoran(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const age = pos(o.age, 130);
  const wt = pos(o.weight, 700);
  const htCm = pos(o.height, 300);
  // spec-v1763: the envelope, not a narrower copy.
  const scr = pos(o.creatinine, BOUNDS.scr.max);
  const fault = gradeFault([
    ['the age in years', o.age, null, 130],
    ['the weight in kg', o.weight, null, 700],
    ['the height in cm', o.height, null, 300],
    ['the serum creatinine in mg/dL', o.creatinine, null, BOUNDS.scr.max],
  ]);
  if (fault) return { valid: false, message: fault };
  if (age === null || wt === null || htCm === null || scr === null) {
    return { valid: false, message: 'Enter age (years), weight (kg), height (cm), and serum creatinine (mg/dL), and select sex.' };
  }
  // spec-v1753: an envelope lib/bounds.js already declares; the tool refused ten times the ceiling but answered just past it.
  { const b = boundsAdvisory('scr', scr); if (b) return { valid: false, message: b }; }
  // spec-v1760: a value below the floor lib/bounds.js declares answered; no finder had driven a floor.
  { const f = boundsAdvisory('weightKg', wt) || boundsAdvisory('heightM', htCm / 100); if (f) return { valid: false, message: f }; }
  const htM = htCm / 100;
  const male = !bool(o.female);
  const crcl = male
    ? ((137 - age) * (0.285 * wt + 12.1 * htM * htM)) / (51 * scr)
    : ((146 - age) * (0.287 * wt + 9.74 * htM * htM)) / (60 * scr);
  const value = r1(num('the Salazar-Corcoran creatinine clearance', Math.max(0, crcl), { min: 0, max: 1000, computed: true }));
  return { valid: true, value, abnormal: value < 60, bandLabel: `CrCl ${value}`, band: `Salazar-Corcoran creatinine clearance ${value} mL/min (${male ? 'male' : 'female'} equation).`, detail: `age ${Math.round(age)}, weight ${r1(wt)} kg, height ${r1(htCm)} cm, SCr ${r2(scr)}.`, note: SALAZAR_NOTE };
}

// --- Estimated plasma volume status (Duarte) ---------------------------------
// Duarte K, et al, JACC Heart Fail 2015;3(11):886-893: ePVS = 100 x (1 -
// hematocrit fraction) / hemoglobin(g/dL), in dL/g. Higher values indicate greater
// congestion / plasma-volume expansion.
const EPVS_NOTE = 'Estimated plasma volume status (Duarte K, et al, JACC Heart Fail 2015;3(11):886-893): ePVS = 100 x (1 - hematocrit fraction) / hemoglobin(g/dL), in dL/g (typical ~4-6). Higher values indicate greater congestion / plasma-volume expansion. An estimate, not a diuretic order.';
export function epvs(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const hct = pos(o.hematocrit, 100);
  const hb = pos(o.hemoglobin, 30);
  const fault = gradeFault([
    ['the hematocrit in %', o.hematocrit, null, 100],
    ['the hemoglobin in g/dL', o.hemoglobin, null, 30],
  ]);
  if (fault) return { valid: false, message: fault };
  if (hct === null || hb === null) {
    return { valid: false, message: 'Enter hematocrit (%) and hemoglobin (g/dL), both greater than 0.' };
  }
  // spec-v1768: the floor names a recorded survival (1.4 g/dL)
  { const f = (hct < BOUNDS.hematocrit.min ? boundsAdvisory('hematocrit', hct) : null) || (hb < BOUNDS.hemoglobin.min ? boundsAdvisory('hemoglobin', hb) : null); if (f) return { valid: false, message: f }; }
  const value = r2(num('ePVS', (100 * (1 - hct / 100)) / hb, { min: 0, max: 1000 }));
  const abnormal = value > 5.5;
  return { valid: true, value, abnormal, bandLabel: `ePVS ${value}`, band: `Estimated plasma volume status ${value} dL/g — ${abnormal ? 'elevated: suggests plasma-volume expansion / congestion' : 'within the usual range'}.`, detail: `100 x (1 - ${r1(hct)}/100) / ${r1(hb)} = ${value}.`, note: EPVS_NOTE };
}

// --- Furosemide stress test --------------------------------------------------
// Chawla LS, et al, Crit Care 2013;17(5):R207 + Koyner JL, et al, J Am Soc Nephrol
// 2015;26(8):2023-2031: give furosemide 1.0 mg/kg (naive) or 1.5 mg/kg (prior
// loop exposure) IV; a 2-hour urine output of LESS THAN 200 mL predicts progression
// to AKIN stage III (spec-v2029: Chawla abstract, "a urine volume of less than
// 200mls"; the tile had read exactly 200 as progression and named KDIGO).
const FST_NOTE = 'Furosemide stress test (Chawla LS, et al, Crit Care 2013;17(5):R207): give furosemide 1.0 mg/kg (loop-naive) or 1.5 mg/kg (prior loop exposure) IV and measure the 2-hour urine output. A 2-hour output below 200 mL predicts progression to AKIN stage 3 acute kidney injury (sensitivity 87.1%, specificity 84.1%). A risk test, not a diuretic order.';
export function furosemideStressTest(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const wt = pos(o.weight, 700);
  const uop = real(o.urineOutput2h, 0, 100000);
  const fault = gradeFault([
    ['the weight in kg', o.weight, null, 700],
    ['the 2-hour urine output in mL', o.urineOutput2h, 0, 100000],
  ]);
  if (fault) return { valid: false, message: fault };
  if (wt === null || uop === null) {
    return { valid: false, message: 'Enter weight (kg) and the 2-hour urine output (mL), and mark prior loop-diuretic exposure.' };
  }
  // spec-v1760: a value below the floor lib/bounds.js declares answered; no finder had driven a floor.
  { const f = boundsAdvisory('weightKg', wt); if (f) return { valid: false, message: f }; }
  const prior = bool(o.priorExposure);
  const dose = r1((prior ? 1.5 : 1.0) * wt);
  const progression = uop < 200;
  return { valid: true, dose, progression, abnormal: progression, bandLabel: progression ? 'Predicts AKI progression' : 'Passes stress test', band: `Furosemide stress test: ${prior ? '1.5' : '1.0'} mg/kg = ${dose} mg IV; 2-hour urine ${r1(uop)} mL ${progression ? 'is below 200 and predicts progression to AKIN stage 3 AKI' : 'is 200 or more (progression less likely)'}.`, detail: `recommended dose ${dose} mg IV.`, note: FST_NOTE };
}

// --- Fractional excretion of bicarbonate -------------------------------------
// Kurtzman NA, South Med J 2000;93(11):1042-1052 + Palmer BF, et al, AJKD Core
// Curriculum 2025: FEHCO3 = [(urine HCO3 / plasma HCO3) x (plasma Cr / urine Cr)] x
// 100, measured after bicarbonate loading. > 15% suggests proximal (type II) RTA;
// < 5% suggests distal (type I) RTA / normal.
const FEHCO3_NOTE = 'Fractional excretion of bicarbonate (Kurtzman NA, South Med J 2000;93(11):1042-1052): FEHCO3 = [(urine HCO3 / plasma HCO3) x (plasma Cr / urine Cr)] x 100, measured after bicarbonate loading to normalize plasma HCO3. > 15% suggests proximal (type II) renal tubular acidosis; < 5% suggests distal (type I) RTA or normal handling. A diagnostic ratio, not a treatment order.';
export function feBicarbonate(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const uHco3 = pos(o.urineHco3, 10000);
  const pHco3 = pos(o.plasmaHco3, 100);
  // spec-v1763: the envelope, not a narrower copy.
  const pCr = pos(o.plasmaCr, BOUNDS.scr.max);
  const uCr = pos(o.urineCr, 10000);
  const fault = gradeFault([
    ['the urine bicarbonate in mEq/L', o.urineHco3, null, 10000],
    ['the plasma bicarbonate in mEq/L', o.plasmaHco3, null, 100],
    ['the plasma creatinine in mg/dL', o.plasmaCr, null, BOUNDS.scr.max],
    ['the urine creatinine in mg/dL', o.urineCr, null, 10000],
  ]);
  if (fault) return { valid: false, message: fault };
  if (uHco3 === null || pHco3 === null || pCr === null || uCr === null) {
    return { valid: false, message: 'Enter urine and plasma bicarbonate and urine and plasma creatinine (all greater than 0).' };
  }
  // spec-v1753: an envelope lib/bounds.js already declares; the tool refused ten times the ceiling but answered just past it.
  // spec-v1825: and the URINE creatinine, whose envelope lib/bounds.js did not have until now. Both
  // creatinine fields of this pair are declared mg/dL, and the plasma side has refused a micromolar
  // figure since its own envelope landed.
  { const b = boundsAdvisory('bicarbonate', pHco3) || boundsAdvisory('scr', pCr) || boundsAdvisory('urineCreatinine', uCr); if (b) return { valid: false, message: b }; }
  const value = r2(num('FEHCO3', ((uHco3 / pHco3) * (pCr / uCr)) * 100, { min: 0, max: 1e6 }));
  let tier; let abnormal = true;
  if (value > 15) tier = 'suggests proximal (type II) RTA (> 15%)';
  else if (value < 5) { tier = 'suggests distal (type I) RTA or normal (< 5%)'; abnormal = false; }
  else tier = 'indeterminate (5-15%)';
  return { valid: true, value, abnormal, bandLabel: `FEHCO3 ${value}%`, band: `Fractional excretion of bicarbonate ${value}% — ${tier}.`, detail: `(${r1(uHco3)}/${r1(pHco3)}) x (${r2(pCr)}/${r1(uCr)}) x 100 = ${value}%.`, note: FEHCO3_NOTE };
}

// --- pH-corrected serum potassium --------------------------------------------
// Adrogue HJ, Madias NE, Am J Med 1981;71(3):456-467: serum K falls ~0.6 mEq/L per
// 0.1 rise in pH (mineral acidosis). Corrected K = measured K - 0.6 x [(7.4 - pH) /
// 0.1]. A rule of thumb (organic acidosis is closer to 0.3).
const KCORR_NOTE = 'pH-corrected serum potassium (Adrogue HJ, Madias NE, Am J Med 1981;71(3):456-467): serum potassium changes ~0.6 mEq/L per 0.1 change in pH (mineral acidosis). Corrected K = measured K - 0.6 x [(7.4 - pH) / 0.1]; the organic-acidosis coefficient is closer to 0.3. A rule-of-thumb estimate of the potassium at a normal pH, not a replacement order.';
export function correctedPotassiumPh(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const k = pos(o.potassium, 20);
  const ph = real(o.ph, BOUNDS.pH.min, 8.0); // spec-v1766: the envelope, not a narrower copy
  const fault = gradeFault([
    ['the measured serum potassium in mEq/L', o.potassium, null, 20],
    ['the arterial pH', o.ph, BOUNDS.pH.min, 8],
  ]);
  if (fault) return { valid: false, message: fault };
  if (k === null || ph === null) {
    return { valid: false, message: `Enter measured serum potassium (mEq/L) and arterial pH (${BOUNDS.pH.min}-8.0).` };
  }
  // spec-v1753: an envelope lib/bounds.js already declares; the tool refused ten times the ceiling but answered just past it.
  { const b = boundsAdvisory('potassium', k); if (b) return { valid: false, message: b }; }
  const corrected = r2(num('the pH-corrected potassium', k - 0.6 * ((7.4 - ph) / 0.1), { min: 0, max: 20, computed: true }));
  return { valid: true, corrected, abnormal: corrected < 3.5 || corrected > 5.0, bandLabel: `Corrected K ${corrected}`, band: `pH-corrected serum potassium ${corrected} mEq/L at a normal pH of 7.4.`, detail: `${r2(k)} - 0.6 x [(7.4 - ${r2(ph)}) / 0.1] = ${corrected}.`, note: KCORR_NOTE };
}
