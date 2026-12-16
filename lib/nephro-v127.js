// spec-v127 (Wave 5 of the spec-v100 MDCalc Parity Completion program): four
// deterministic nephrology-prognosis and AKI-staging instruments that fill gaps
// beside egfr-suite, ckd-staging, ktv-urr, and the existing kdigo-aki. None
// duplicates a live tile; each takes lab values or the bedside read as input.
//
//   kfre         - Kidney Failure Risk Equation (Tangri 4-/8-variable, 2- & 5-yr risk)
//   rifleAki     - RIFLE criteria for AKI (Risk / Injury / Failure)
//   akinAki      - AKIN criteria for AKI (stage 1-3)
//   ufrDialysis  - Ultrafiltration rate (mL/kg/hr) with the > 13 CV-risk threshold
//
// Pure functions only (spec-v29 §3 one-line test). Citations live inline in
// lib/meta.js; renderers in views/group-v127.js render the spec-v50 §3 clinical-
// posture note. Each tile reports the probability / class / rate and the source's
// framing; the management decision stays with the clinician (spec-v11 §5.3).
//
// COEFFICIENTS / CRITERIA RE-FETCHED, NEVER RECALLED (spec-v97 lesson), each
// cross-verified across >= 2 independent sources. NO-FABRICATION / SOURCE-GOVERNANCE:
//   - kfre (Tangri 2011, JAMA): risk = 1 - S0^exp(sum of beta x (x - mean)), each
//     variable centered by its published mean. 4-variable (North American): age
//     beta -0.2201 (age/10, mean 7.036), male +0.2467 (mean 0.5642), eGFR -0.5567
//     (eGFR/5, mean 7.222), ln(ACR) +0.4510 (mean 5.137); S0 2-yr 0.9750, 5-yr
//     0.9240. 8-variable re-estimates those four and adds albumin -0.3441 (mean
//     3.997), phosphate +0.2604 (3.916), bicarbonate -0.07354 (25.57), calcium
//     -0.2228 (9.355); S0 2-yr 0.9780, 5-yr 0.9301. CRITICAL: ACR is in mg/mmol --
//     a US spot UACR in mg/g is divided by 8.84 before ln. Overflow-safe: an
//     extreme linear predictor returns a probability bounded to 0-1, never NaN.
//   - rifleAki (Bellomo 2004, Crit Care; ADQI): the worst of the creatinine/GFR
//     criterion (x1.5/x2/x3 or GFR drop > 25/50/75%, or creatinine >= 4 mg/dL with
//     an acute rise > 0.5) and the urine-output criterion (< 0.5 mL/kg/hr x 6h
//     Risk, x 12h Injury; < 0.3 x 24h or anuria x 12h Failure). The Failure
//     acute-rise limb is STRICT > 0.5 (RIFLE), distinct from AKIN's >= 0.5.
//   - akinAki (Mehta 2007, Crit Care; AKIN): 48-hour window; stage 1 (rise >= 0.3
//     mg/dL or x1.5-2), stage 2 (x2-3), stage 3 (x3, or creatinine >= 4.0 with an
//     acute rise >= 0.5, or RRT initiation). RRT forces stage 3; the stage is the
//     worse of the creatinine and urine-output criteria.
//   - ufrDialysis (Flythe 2011, Kidney Int): UF rate = volume / (post-dialysis
//     weight x hours), in mL/kg/hr; > 13 mL/kg/hr is the Flythe 2011 tertile cutoff
//     associated with higher cardiovascular morbidity/mortality.

import { gradeFault, r1, r2, edgePct } from './num.js';
import { BOUNDS, boundsAdvisory, envelopeAdvisory } from './bounds.js';

const pos = (v) => {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) && n > 0 ? n : null;
};
const onFlag = (v) => v === true || v === 'yes' || v === 'on' || v === 1 || v === '1';
const clampInt = (v, lo, hi) => {
  const n = typeof v === 'number' ? v : Number(v);
  if (!Number.isFinite(n)) return lo;
  const r = Math.round(n);
  return r < lo ? lo : r > hi ? hi : r;
};
const obj = (input) => (input && typeof input === 'object' ? input : {});
const pct = (p) => `${edgePct(r1(p * 100), p)}%`;

// --- 2.1 kfre -----------------------------------------------------------------
const KFRE_NOTE = 'Kidney Failure Risk Equation (Tangri N, Stevens LA, Griffith J, et al, JAMA 2011): the 2- and 5-year probability of treated kidney failure in CKD G3-G5. Risk = 1 - S0^exp(sum of the centered terms). The 4-variable model uses age, sex, eGFR, and the urine albumin-to-creatinine ratio; the 8-variable model adds calcium, phosphate, bicarbonate, and albumin. The North American baseline survivals are used (2-yr 0.9750 / 5-yr 0.9240 for the 4-variable model). The albumin-to-creatinine ratio is entered in mg/g and converted internally to mg/mmol (divide by 8.84). It frames progression risk; the management decision stays with the clinician.';

import { dpSafe } from './cut-display.js';

export function kfre(input = {}) {
  const o = obj(input);
  const eight = o.mode === '8' || o.mode === 8;
  const age = pos(o.age);
  const egfr = pos(o.egfr);
  const acrMgG = pos(o.acr); // mg/g
  // spec-v1806: a NEGATIVE or out-of-range value read as blank -- the local `pos`/`nonneg` returns the
  // same null -- so the reader who typed one was told to enter it. The range comes first now.
  {
    const f1806 = gradeFault([['age', o.age, 0, Infinity], ['egfr', o.egfr, 0, Infinity], ['urine albumin-creatinine ratio', o.acr, 0, Infinity]]);
    if (f1806) return { valid: false, message: f1806 };
  }
  if (age === null || egfr === null || acrMgG === null) return { valid: false, message: 'Enter age, eGFR, and urine ACR (all positive).' };
  // spec-v1210: the linear predictor saturates, so an impossible input does not
  // produce an obviously broken number -- it produces a CLEAN one, in the
  // reassuring direction. An age of 9999 (or an eGFR of 9999) reported
  // "0% 2-year and 0% 5-year probability of treated kidney failure" where the
  // same patient at 60 reads 2.6% and 7.9%.
  //
  // Three of the four bounds are already in lib/bounds.js. The ACR ceiling is the
  // assay's: urine albumin-to-creatinine is reported to about 30,000 mg/g at the
  // top of the nephrotic range, so 100,000 is frankly impossible without naming
  // a clinical limit (spec-v1189).
  //
  // After the missing-value branch, never inside it (spec-v1207).
  const kfreFault = gradeFault([
    ['the age in years', age, BOUNDS.ageYears.min, BOUNDS.ageYears.max],
    ['the eGFR in mL/min/1.73m2', egfr, BOUNDS.eGFR.min, BOUNDS.eGFR.max],
    ['the urine albumin-to-creatinine ratio in mg/g', acrMgG, 0, 100000],
  ]);
  if (kfreFault) return { valid: false, message: kfreFault };
  // spec-v1758: an envelope lib/bounds.js already declares; the field was blank in the worked example, so no finder had driven it.
  // Checked in both modes: an impossible 8-variable lab entered while the 4-variable form is shown is still an entered value.
  { const f = [['calcium', pos(o.calcium)], ['phosphate', pos(o.phosphate)], ['bicarbonate', pos(o.bicarbonate)], ['albumin', pos(o.albumin)]].map(([k, v]) => envelopeAdvisory(k, v)).find(Boolean); if (f) return { valid: false, message: f }; }
  const male = onFlag(o.male) ? 1 : 0;
  const acrMmol = acrMgG / 8.84;
  const lnAcr = Math.log(acrMmol);

  let lp; let s2; let s5;
  if (eight) {
    const albumin = pos(o.albumin);
    const phosphate = pos(o.phosphate);
    const bicarbonate = pos(o.bicarbonate);
    const calcium = pos(o.calcium);
    if (albumin === null || phosphate === null || bicarbonate === null || calcium === null) {
      return { valid: false, message: 'The 8-variable model also needs albumin, phosphate, bicarbonate, and calcium.' };
    }
    lp = -0.1992 * (age / 10 - 7.036) + 0.1602 * (male - 0.5642) - 0.4919 * (egfr / 5 - 7.222) + 0.3364 * (lnAcr - 5.137)
      - 0.3441 * (albumin - 3.997) + 0.2604 * (phosphate - 3.916) - 0.07354 * (bicarbonate - 25.57) - 0.2228 * (calcium - 9.355);
    s2 = 0.9780; s5 = 0.9301;
  } else {
    lp = -0.2201 * (age / 10 - 7.036) + 0.2467 * (male - 0.5642) - 0.5567 * (egfr / 5 - 7.222) + 0.4510 * (lnAcr - 5.137);
    s2 = 0.9750; s5 = 0.9240;
  }
  const ex = Math.exp(lp); // overflow-safe: pow(S0, Infinity) -> 0 -> risk 1
  const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const risk2 = clamp01(1 - Math.pow(s2, ex));
  const risk5 = clamp01(1 - Math.pow(s5, ex));
  return {
    valid: true, risk2, risk5, mode: eight ? 8 : 4,
    abnormal: risk5 >= 0.10,
    // spec-v1984: the equation was derived and validated in CKD G3-G5 (Tangri 2011: eGFR 10 to 59). At an eGFR of
    // 90 it still returns a figure ("under 0.1%"), which reads as an all-clear the source never offered.
    band: `KFRE (${eight ? '8' : '4'}-variable): ${pct(risk2)} 2-year and ${pct(risk5)} 5-year probability of treated kidney failure.`
      + (egfr >= 60 ? ' An eGFR of 60 or more is outside CKD G3-G5, the population the equation was derived in, so this figure extrapolates beyond its evidence.' : ''),
    outsidePopulation: egfr >= 60,
    note: KFRE_NOTE,
  };
}

// --- 2.2 rifle-aki ------------------------------------------------------------
const RIFLE_NOTE = 'RIFLE criteria for acute kidney injury (Bellomo R, Ronco C, Kellum JA, et al; ADQI, Crit Care 2004): the class is the worst of the creatinine/GFR criterion and the urine-output criterion. Risk = creatinine x1.5 or GFR fall over 25% (urine output below 0.5 mL/kg/hr for 6 hours); Injury = x2 or over 50% (below 0.5 for 12 hours); Failure = x3 or over 75%, or creatinine at or above 4 mg/dL with an acute rise of at least 0.5 mg/dL (urine output below 0.3 for 24 hours or anuria for 12 hours). It classifies AKI severity; the management decision stays with the clinician.';
const RIFLE_NAMES = ['no RIFLE criteria met', 'Risk', 'Injury', 'Failure'];

function rifleCrClass(baseline, current) {
  if (baseline === null || current === null) return 0;
  // spec-v2037: twelve significant digits, so an exact multiple is not lost to binary noise (3.3 / 1.1 is
  // 2.9999999999999996, which read Injury, and 1.65 / 1.1 read "no criteria met"). Bellomo 2004 Figure 1 legend:
  // the acute rise is "at least 0.5 mg/dl", so 0.5 itself counts; it read "over 0.5".
  const ratio = Number((current / baseline).toPrecision(12));
  const rise = Number((current - baseline).toPrecision(12));
  if (ratio >= 3 || (current >= 4 && rise >= 0.5)) return 3;
  if (ratio >= 2) return 2;
  if (ratio >= 1.5) return 1;
  return 0;
}

export function rifleAki(input = {}) {
  const o = obj(input);
  const baseline = pos(o.baselineCr);
  const current = pos(o.currentCr);
  // spec-v1211: the creatinine arm compares CURRENT against BASELINE, so an
  // impossible BASELINE makes a real current value look unremarkable and the
  // whole staging vanishes -- a baseline of 250 mg/dL turned "RIFLE class
  // Failure" into "no criteria met" and "AKIN stage 3" into "no AKI criteria
  // met". The reassuring direction, on the staging that drives nephrotoxin holds
  // and renal-replacement timing.
  //
  // The envelope is lib/bounds.js's. gradeFault skips a blank, so the arm stays
  // optional: a tile scored from urine output alone is untouched.
  //
  // spec-v1746: an entered value outside the range read as blank and was asked for again; told its range now.
  // The raw entries are graded, not `pos`'s output: `pos` reads a negative as
  // null, which gradeFault skipped and the creatinine arm read as blank.
  const crFault = gradeFault([
    ['the baseline creatinine in mg/dL', o.baselineCr, BOUNDS.scr.min, BOUNDS.scr.max],
    ['the current creatinine in mg/dL', o.currentCr, BOUNDS.scr.min, BOUNDS.scr.max],
  ]);
  if (crFault) return { valid: false, message: crFault };
  const crClass = rifleCrClass(baseline, current);
  // spec-v1209: the urine-output category is a 0-3 selection and `clampInt` read
  // anything above 3 as Failure -- the worst RIFLE/AKIN class -- without a word.
  // The class table's own range; nothing clinical decided here.
  const uoFault = gradeFault([['the urine-output category', o.uoClass, 0, 3]]);
  if (uoFault) return { valid: false, message: uoFault };
  const uoClass = clampInt(o.uoClass, 0, 3); // 0 none, 1 Risk, 2 Injury, 3 Failure
  if (baseline === null && uoClass === 0) return { valid: false, message: 'Enter baseline and current creatinine, and/or the urine-output category.' };
  // One half of the creatinine pair is not a creatinine arm: with no urine-output class it cannot say "no criteria met".
  if ((baseline === null) !== (current === null) && uoClass === 0) return { valid: false, message: `Enter the ${baseline === null ? 'baseline' : 'current'} creatinine too: the creatinine arm compares the two, and with no urine-output class a single value cannot rule RIFLE out.` };
  const cls = Math.max(crClass, uoClass);
  const governing = crClass >= uoClass ? (crClass > 0 ? 'creatinine/GFR' : 'neither') : 'urine output';
  return {
    valid: true, class: cls, className: RIFLE_NAMES[cls],
    abnormal: cls >= 1,
    band: cls === 0 ? 'RIFLE: no criteria met.' : `RIFLE class ${RIFLE_NAMES[cls]} (governed by ${governing}).`,
    note: RIFLE_NOTE,
  };
}

// --- 2.3 akin-aki -------------------------------------------------------------
const AKIN_NOTE = 'AKIN criteria for acute kidney injury (Mehta RL, Kellum JA, Shah SV, et al; Acute Kidney Injury Network, Crit Care 2007): within a 48-hour window, the stage is the worse of the creatinine and urine-output criteria. Stage 1 = a rise of at least 0.3 mg/dL or x1.5 to x2 baseline (urine output below 0.5 mL/kg/hr for over 6 hours); stage 2 = more than x2 up to x3 baseline (below 0.5 for over 12 hours); stage 3 = more than x3 baseline, or creatinine at or above 4.0 mg/dL with an acute rise at or above 0.5 mg/dL, or initiation of renal replacement therapy (urine output below 0.3 for 24 hours or anuria for 12 hours). RRT initiation forces stage 3. It stages AKI; the management decision stays with the clinician.';

function akinCrStage(baseline, current, rrt) {
  if (rrt) return 3;
  // spec-v1063: null means "the pair is incomplete", not "no rise". Returning 0
  // here made a missing current creatinine read as a normal one.
  if (baseline === null || current === null) return null;
  // spec-v2037: Mehta 2007 Table 2 makes stage 2 "more than 200% to 300% (> 2- to 3-fold)" and stage 3 "more
  // than 300% (> 3-fold)", with exactly 2-fold inside stage 1; the tile read 2.0 as stage 2 and 3.0 as stage 3.
  // Twelve significant digits keep an exact multiple exact (1.65 / 1.1 is 1.4999999999999998).
  const ratio = Number((current / baseline).toPrecision(12));
  const rise = Number((current - baseline).toPrecision(12));
  if (ratio > 3 || (current >= 4 && rise >= 0.5)) return 3;
  if (ratio > 2) return 2;
  if (ratio >= 1.5 || rise >= 0.3) return 1;
  return 0;
}

export function akinAki(input = {}) {
  const o = obj(input);
  const baseline = pos(o.baselineCr);
  const current = pos(o.currentCr);
  // spec-v1211: the creatinine arm compares CURRENT against BASELINE, so an
  // impossible BASELINE makes a real current value look unremarkable and the
  // whole staging vanishes -- a baseline of 250 mg/dL turned "RIFLE class
  // Failure" into "no criteria met" and "AKIN stage 3" into "no AKI criteria
  // met". The reassuring direction, on the staging that drives nephrotoxin holds
  // and renal-replacement timing.
  //
  // The envelope is lib/bounds.js's. gradeFault skips a blank, so the arm stays
  // optional: a tile scored from urine output alone is untouched.
  //
  // spec-v1746: an entered value outside the range read as blank and was asked for again; told its range now.
  // The raw entries are graded, not `pos`'s output: `pos` reads a negative as
  // null, which gradeFault skipped and the creatinine arm read as blank.
  const crFault = gradeFault([
    ['the baseline creatinine in mg/dL', o.baselineCr, BOUNDS.scr.min, BOUNDS.scr.max],
    ['the current creatinine in mg/dL', o.currentCr, BOUNDS.scr.min, BOUNDS.scr.max],
  ]);
  if (crFault) return { valid: false, message: crFault };
  const rrt = onFlag(o.rrt);
  const crStage = akinCrStage(baseline, current, rrt);
  // spec-v1209: the urine-output category is a 0-3 selection and `clampInt` read
  // anything above 3 as Failure -- the worst RIFLE/AKIN class -- without a word.
  // The class table's own range; nothing clinical decided here.
  const uoFault = gradeFault([['the urine-output category', o.uoClass, 0, 3]]);
  if (uoFault) return { valid: false, message: uoFault };
  const uoStage = clampInt(o.uoClass, 0, 3);
  // spec-v1063: the creatinine criterion needs BOTH values, and the stage is the
  // worse of two arms. An arm nobody could assess must not be scored as a normal
  // one -- with a baseline entered and the current creatinine still blank, this
  // returned "AKIN: no AKI criteria met", which is the one thing an incomplete
  // score may never say (spec-v1006).
  const crAssessed = crStage !== null;
  if (!crAssessed && uoStage === 0) {
    return { valid: false, message: 'Enter both a baseline and a current creatinine, mark RRT, or select the urine-output category. A single creatinine cannot rule acute kidney injury in or out.' };
  }
  const crEff = crAssessed ? crStage : 0;
  const stage = Math.max(crEff, uoStage);
  let governing;
  if (rrt && crEff >= uoStage) governing = 'renal replacement therapy';
  else governing = crEff >= uoStage ? (crEff > 0 ? 'creatinine' : 'neither') : 'urine output';
  const partial = crAssessed ? '' : ' Scored from the urine-output criterion alone; the creatinine criterion needs both a baseline and a current value, and can only raise the stage.';
  return {
    valid: true, stage,
    abnormal: stage >= 1,
    crAssessed,
    band: (stage === 0 ? 'AKIN: no AKI criteria met.' : `AKIN stage ${stage} (governed by ${governing}).`) + partial,
    note: AKIN_NOTE,
  };
}

// --- 2.4 ufr-dialysis ---------------------------------------------------------
const UFR_NOTE = 'Ultrafiltration rate (Flythe JE, Kimmel SE, Brunelli SM, Kidney Int 2011): the fluid-removal rate per kilogram per hour during hemodialysis = ultrafiltration volume / (post-dialysis weight x session hours). A rate above 13 mL/kg/hr was the Flythe 2011 tertile cutoff associated with higher cardiovascular morbidity and mortality. It frames the removal rate; the prescription decision stays with the clinician.';

export function ufrDialysis(input = {}) {
  const o = obj(input);
  const volumeL = pos(o.volume); // liters
  const hours = pos(o.hours);
  const weight = pos(o.weight);
  // spec-v1746: an entered value outside the range read as blank and was asked for again; told its range now.
  { const f = gradeFault([
    ['the ultrafiltration volume in liters', o.volume, null, Infinity],
    ['the session length in hours', o.hours, null, Infinity],
    ['the post-dialysis weight in kg', o.weight, null, Infinity],
  ]); if (f) return { valid: false, message: f }; }
  if (volumeL === null || hours === null || weight === null) return { valid: false, message: 'Enter ultrafiltration volume (L), session hours, and post-dialysis weight (kg).' };
  // spec-v1210: the rate is volume / (weight x hours), so an impossible
  // DENOMINATOR drives it toward zero and the tool reports "at or below the
  // 13 mL/kg/hr threshold" -- reassuring, from a session of 9,999 hours or a
  // patient of 9,999 kg. The weight envelope is lib/bounds.js's; the session
  // length and the volume removed are bounded by what a dialysis session is
  // (a long run is 8 hours; 10 L in one session is already extreme).
  const ufrFault = gradeFault([
    ['the ultrafiltration volume in liters', volumeL, 0, 20],
    ['the session length in hours', hours, 0, 24],
    ['the post-dialysis weight in kg', weight, BOUNDS.weightKg.min, BOUNDS.weightKg.max],
  ]);
  if (ufrFault) return { valid: false, message: ufrFault };
  const ufr = (volumeL * 1000) / (weight * hours);
  const high = ufr > 13;
  return {
    valid: true, ufr: dpSafe(ufr, [13], 2),
    abnormal: high,
    band: `Ultrafiltration rate ${dpSafe(ufr, [13], 2)} mL/kg/hr: ${high ? 'above the 13 mL/kg/hr cardiovascular-risk threshold' : 'at or below the 13 mL/kg/hr threshold'}.`,
    note: UFR_NOTE,
  };
}
