// spec-v4 §5: Group E clinical-math extensions (utilities 117-128).
// Pure formulas; the renderers in views/group-e.js wire these to the form.

import { num, ymd, ymdFault, DATE_MIN_YEAR, DATE_MAX_YEAR } from './num.js';
import { BOUNDS, boundsAdvisory } from './bounds.js';

// --- 117: delta-delta ratio over the existing anion-gap formula ----------
export function deltaDelta({ anionGap, hco3, normalAg = 12, normalHco3 = 24 }) {
  const dAg = anionGap - normalAg;
  const dHco3 = normalHco3 - hco3;
  // spec-v2034: a bicarbonate at or above normal leaves no fall to compare against; the negative ratio it made
  // read "Pure non-AG metabolic acidosis" about a raised bicarbonate.
  if (dHco3 <= 0) return { deltaAg: dAg, deltaHco3: dHco3, ratio: null, interpretation: `No delta ratio: the bicarbonate is not below ${normalHco3} mEq/L, and the ratio needs a fall in bicarbonate.` };
  const ratio = dAg / dHco3;
  let interp;
  if (ratio < 0.4)       interp = 'Pure non-AG metabolic acidosis (low ratio).';
  else if (ratio < 1)    interp = 'Mixed AG and non-AG metabolic acidosis.';
  else if (ratio <= 2)   interp = 'Pure AG metabolic acidosis.';
  else                   interp = 'AG acidosis with concurrent metabolic alkalosis or chronic respiratory acidosis.';
  return { deltaAg: dAg, deltaHco3: dHco3, ratio, interpretation: interp };
}

// --- 119: osmolal gap ----------------------------------------------------
// Calculated osmolality (US units): 2*Na + glucose/18 + BUN/2.8 (+ EtOH/4.6)
export function osmolalGap({ measuredOsm, sodium, glucoseMgDl, bunMgDl, etohMgDl = 0 }) {
  // Validate the required inputs so a blank field throws (caught by the
  // renderer's safe() wrapper) instead of silently rendering "NaN". etohMgDl
  // is optional and defaults to 0.
  // spec-v1225: see the ENV note in lib/clinical.js. `2 x 2000 + ...` is a
  // calculated osmolality of 4000-odd mOsm/kg and a gap to match, printed as an
  // ordinary reading.
  num('measured serum osmolality', measuredOsm);
  num('sodium', sodium, { min: BOUNDS.sodium.min, max: BOUNDS.sodium.max });
  num('glucose', glucoseMgDl, { min: BOUNDS.glucose.min, max: BOUNDS.glucose.max });
  num('BUN', bunMgDl, { min: BOUNDS.bun.min, max: BOUNDS.bun.max });
  const calculated = 2 * sodium + glucoseMgDl / 18 + bunMgDl / 2.8 + etohMgDl / 4.6;
  return { measuredOsm, calculatedOsm: calculated, gap: measuredOsm - calculated };
}

// --- 121: Winter's formula -----------------------------------------------
// Expected PaCO2 in metabolic acidosis: 1.5*HCO3 + 8 +/- 2.
export function wintersFormula({ hco3, measuredPaco2 }) {
  // HCO3 is required; a blank field must throw (caught by the renderer's safe()
  // wrapper) rather than render "Expected PaCO2: NaN to NaN mmHg". measuredPaco2
  // stays optional (guarded by Number.isFinite below).
  // spec-v1225: a bicarbonate of 600 mEq/L predicted an expected PaCO2 of
  // 906-910 mmHg, which is past the envelope for the quantity it is predicting.
  num('HCO3', hco3, { min: BOUNDS.bicarbonate.min, max: BOUNDS.bicarbonate.max });
  // spec-v2009: Winters predicts compensation for a metabolic ACIDOSIS (Albert 1967; the tool's own
  // validity note). A bicarbonate of 32 with a PaCO2 of 45 read "concurrent respiratory alkalosis",
  // a diagnosis from a formula that does not apply. 24 is the normal value the site's other
  // compensation formulas anchor on (metabolic alkalosis: 0.7 x [HCO3 - 24] + 40).
  if (hco3 >= 24) {
    throw new RangeError(`Winters' formula applies to a metabolic acidosis, where the bicarbonate is low; ${hco3} mEq/L is not. For a raised bicarbonate, use the metabolic alkalosis compensation calculator.`);
  }
  const expectedLow = 1.5 * hco3 + 8 - 2;
  const expectedHigh = 1.5 * hco3 + 8 + 2;
  // spec-v1233: the measured PaCO2 is compared against the expected range and
  // never bounded, so a PaCO2 of 2000 mmHg simply read "Concurrent respiratory
  // acidosis (PaCO2 higher than expected)" -- a correct sentence about an
  // impossible measurement.
  if (Number.isFinite(measuredPaco2)) {
    const fault = boundsAdvisory('paCO2', Number(measuredPaco2));
    if (fault) throw new RangeError(fault);
  }
  let secondaryDisorder = null;
  if (Number.isFinite(measuredPaco2)) {
    if (measuredPaco2 > expectedHigh) secondaryDisorder = 'Concurrent respiratory acidosis (PaCO2 higher than expected).';
    else if (measuredPaco2 < expectedLow) secondaryDisorder = 'Concurrent respiratory alkalosis (PaCO2 lower than expected).';
    else secondaryDisorder = 'Appropriate respiratory compensation.';
  }
  return { expectedPaco2Low: expectedLow, expectedPaco2High: expectedHigh, secondaryDisorder };
}

// --- 122: pulse pressure & shock index -----------------------------------
export function pulsePressure({ sbp, dbp }) { return sbp - dbp; }
// spec-v1742: the heart-rate / respiratory-rate envelope (lib/bounds.js); the map that finds these was blind to them.
export function shockIndex({ hr, sbp }) {
  { const f = boundsAdvisory('hr', Number(hr)); if (f) throw new RangeError(f); }
  return sbp > 0 ? hr / sbp : null;
}
export function modifiedShockIndex({ hr, sbp, dbp }) {
  const map = (sbp + 2 * dbp) / 3;
  return map > 0 ? hr / map : null;
}

// --- 123: body weight & BSA ---------------------------------------------
// Devine ideal body weight, kg.
// spec-v2032: Devine 1974 is 50 kg (men) or 45.5 kg (women) "plus 2.3 kg for each inch over 5 feet" (as
// reprinted in Pai & Paloucek, Ann Pharmacother 2000;34:1066, PMID 10981254), so it is written for heights of
// 60 in or more (docs/audits/v11/bw-bsa-suite.md says so too). Below 60 in the tile floored the inches over
// 5 ft at zero and printed 50 kg for anyone shorter, a 30 in toddler included, with an adjusted weight pulled
// toward it and a "percent of ideal" of 24%. Under 60 in it now gives no Devine weight.
export const DEVINE_MIN_IN = 60;
export const DEVINE_SHORT = 'No Devine ideal body weight under 60 in (5 ft): the equation is 50 kg (men) or 45.5 kg (women) plus 2.3 kg for each inch over 5 ft, so it gives no ideal or adjusted weight for a shorter height.';
export function ibwDevine({ heightInches, sex }) {
  if (sex !== 'M' && sex !== 'F') throw new RangeError('sex must be "M" or "F"');
  if (!(heightInches >= DEVINE_MIN_IN)) throw new RangeError(DEVINE_SHORT);
  const overFive = heightInches - DEVINE_MIN_IN;
  return (sex === 'M' ? 50 : 45.5) + 2.3 * overFive;
}
// Adjusted body weight: ideal weight plus 40% of the excess. The tobramycin label prints the rule
// ("estimated lean body weight plus 40% of the excess"); Traynor 1995 (PMID 7726530; 1,708 patients
// on gentamicin or tobramycin) fitted 0.43 (spec-v1631 backfill 7).
export function adjBW({ ibw, actualKg }) { return ibw + 0.4 * (actualKg - ibw); }

// --- 124: eGFR suite (MDRD; CKD-EPI 2021 and Cockcroft-Gault live in
//          lib/clinical.js already) -------------------------------------
// MDRD 4-variable, race-free (since 2021 race-removed practice). The classic
// MDRD has a race coefficient; we omit it to match contemporary lab practice.
export function egfrMdrd({ scr, age, sex }) {
  const sexFactor = sex === 'F' ? 0.742 : 1.0;
  return 175 * Math.pow(scr, -1.154) * Math.pow(age, -0.203) * sexFactor;
}

// --- 125: FENa / FEUrea --------------------------------------------------
// spec-v1233: a fraction has two ends, and only the PLASMA end is a quantity
// BOUNDS names. `BOUNDS.sodium` is SERUM sodium at 90-200 mmol/L and a urine
// sodium of 20 is normal; `BOUNDS.scr` is a serum creatinine and a urine
// creatinine runs in the hundreds. So the plasma sodium and plasma creatinine
// are checked and their urine partners are not, which is spec-v1205's rule
// applied to one formula rather than one field.
//
// A throw is the surfacing: both functions return a bare number or `null`, and
// `null` already means "incomplete inputs" on the page, so returning it for an
// impossible value would say the reader had left the field blank -- the dead end
// spec-v1226 is about. The renderer's safe() wrapper prints the message and
// clears the derivation panel (spec-v1230).
function plasmaFault(rows) {
  for (const [key, v] of rows) {
    if (!Number.isFinite(Number(v))) continue;
    const fault = boundsAdvisory(key, Number(v));
    if (fault) throw new RangeError(fault);
  }
}

function negativeMeasurementFault(rows) {
  for (const [label, raw] of rows) {
    if (raw === null || raw === undefined || raw === '') continue;
    const value = Number(raw);
    if (Number.isFinite(value) && value < 0) {
      throw new RangeError(`${label} cannot be negative. Check the value entered.`);
    }
  }
}

export function feNa({ urineNa, plasmaNa, urineCr, plasmaCr }) {
  negativeMeasurementFault([
    ['Urine sodium', urineNa], ['Plasma sodium', plasmaNa],
    ['Urine creatinine', urineCr], ['Plasma creatinine', plasmaCr],
  ]);
  if (!(urineNa > 0 && plasmaNa > 0 && urineCr > 0 && plasmaCr > 0)) return null;
  // spec-v1825: and the urine creatinine, whose envelope lib/bounds.js did not have until now. Both
  // creatinine fields are declared mg/dL and the plasma side has refused a micromolar figure since
  // spec-v1230, so "consistent units within each pair" has only ever meant mg/dL here.
  plasmaFault([['sodium', plasmaNa], ['scr', plasmaCr], ['urineCreatinine', urineCr]]);
  return ((urineNa * plasmaCr) / (plasmaNa * urineCr)) * 100;
}
export function feUrea({ urineUrea, plasmaUrea, urineCr, plasmaCr }) {
  negativeMeasurementFault([
    ['Urine urea', urineUrea], ['Plasma urea (BUN)', plasmaUrea],
    ['Urine creatinine', urineCr], ['Plasma creatinine', plasmaCr],
  ]);
  if (!(urineUrea > 0 && plasmaUrea > 0 && urineCr > 0 && plasmaCr > 0)) return null;
  // spec-v1825: the same urine-creatinine envelope on the urea side of the pair.
  plasmaFault([['bun', plasmaUrea], ['scr', plasmaCr], ['urineCreatinine', urineCr]]);
  return ((urineUrea * plasmaCr) / (plasmaUrea * urineCr)) * 100;
}

// --- 126: 4-2-1 maintenance fluids (mL/hr) ------------------------------
export function maintenanceFluids({ weightKg }) {
  if (!(weightKg > 0)) throw new RangeError('weight kg must be positive');
  // spec-v1404: the weight envelope lib/bounds.js declares; a 5000 kg weight computed.
  { const f = boundsAdvisory('weightKg', weightKg); if (f) throw new RangeError(f); }
  if (weightKg <= 10) return weightKg * 4;
  if (weightKg <= 20) return 10 * 4 + (weightKg - 10) * 2;
  return 10 * 4 + 10 * 2 + (weightKg - 20) * 1;
}

// --- 127: QTc suite ------------------------------------------------------
// QT and RR (sec). HR may be supplied instead; RR = 60/HR.
function rrFromHrOrRr({ rrSec, hrBpm }) {
  if (Number.isFinite(rrSec) && rrSec > 0) return rrSec;
  if (Number.isFinite(hrBpm) && hrBpm > 0) return 60 / hrBpm;
  throw new RangeError('rr sec or hr bpm required');
}
export function qtcBazett({ qtMs, rrSec, hrBpm }) {
  const rr = rrFromHrOrRr({ rrSec, hrBpm });
  return qtMs / Math.sqrt(rr);
}
export function qtcFridericia({ qtMs, rrSec, hrBpm }) {
  const rr = rrFromHrOrRr({ rrSec, hrBpm });
  return qtMs / Math.cbrt(rr);
}
export function qtcFramingham({ qtMs, rrSec, hrBpm }) {
  const rr = rrFromHrOrRr({ rrSec, hrBpm });
  return qtMs + 154 * (1 - rr);
}
export function qtcHodges({ qtMs, rrSec, hrBpm }) {
  const hr = Number.isFinite(hrBpm) && hrBpm > 0 ? hrBpm : 60 / rrSec;
  return qtMs + 1.75 * (hr - 60);
}
export function qtcAll({ qtMs, rrSec, hrBpm }) {
  // Validate the QT interval so a blank field throws (caught by the renderer's
  // safe() wrapper) instead of leaking "NaN ms" to every formula row. The
  // rate input (rrSec or hrBpm) is already enforced by rrFromHrOrRr; this
  // closes the matching gap on qtMs, mirroring clinical.js qtc().
  num('QT interval', qtMs, { min: 0 });
  return {
    bazett: qtcBazett({ qtMs, rrSec, hrBpm }),
    fridericia: qtcFridericia({ qtMs, rrSec, hrBpm }),
    framingham: qtcFramingham({ qtMs, rrSec, hrBpm }),
    hodges: qtcHodges({ qtMs, rrSec, hrBpm }),
  };
}

// --- 128: Pregnancy dating ----------------------------------------------
// spec-v1170: the shape was the whole test, and `new Date(2026, 12, 45)` is
// 2027-02-14 rather than an error -- so an LMP of `2026-13-45` gave an EDD of
// 2027-11-21, a discordance of 421 days, and a recommendation to redate by the
// ultrasound. `ymd` is the calendar half of the same question, held once in
// lib/num.js. Both messages are reader-facing (spec-v1015).
function parseISO(d) {
  const fault = ymdFault(d);
  if (fault === 'shape') throw new RangeError('Enter the date as YYYY-MM-DD, for example 2026-03-14.');
  if (fault === 'window') throw new RangeError(`${d} is outside the dates this tool works with (${DATE_MIN_YEAR} to ${DATE_MAX_YEAR}). Check the year.`);
  if (fault) throw new RangeError(`${d} is not a real calendar date. Check the month and the day.`);
  const p = ymd(d);
  return new Date(p.y, p.mo - 1, p.d);
}
function toISO(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function addDays(iso, days) { const d = parseISO(iso); d.setDate(d.getDate() + days); return toISO(d); }
function diffDays(a, b) { return Math.round((parseISO(a) - parseISO(b)) / 86400000); }

// EDD by Naegele = LMP + 280 days. GA today = (today - LMP) days.
export function eddFromLmp({ lmpIso, todayIso }) {
  if (!todayIso) todayIso = toISO(new Date());
  const edd = addDays(lmpIso, 280);
  const days = diffDays(todayIso, lmpIso);
  // spec-v1018: the EDD is arithmetic on the LMP and stands whenever the page is
  // opened; the gestational age is measured from TODAY and runs away. The worked
  // example pins an LMP in 2025, so months later the tile read a current GA of
  // 36w and a discordance of 172 days against the same ultrasound -- a
  // discordance that cannot happen. Past ~45 weeks the age is a date to check,
  // not a reading, and the redating comparison that depends on it is withheld
  // with it. Same threshold and same reason as naegele() in lib/clinical.js.
  const plausible = days >= 0 && days <= 45 * 7;
  return {
    edd,
    gaDays: days,
    gaWeeks: Math.floor(days / 7),
    gaRemainderDays: days % 7,
    gaPlausible: plausible,
  };
}

// GA from CRL (Robinson-Fleming): GA(days) ~= 8.052 * sqrt(CRL_mm * 1.037) + 23.73.
// Returns GA at the date of the ultrasound and the implied EDD.
export function gaFromCrl({ crlMm, ultrasoundDateIso }) {
  if (!(crlMm > 0)) throw new RangeError('crl mm must be positive');
  const gaDays = Math.round(8.052 * Math.sqrt(crlMm * 1.037) + 23.73);
  const today = ultrasoundDateIso || toISO(new Date());
  // EDD = US date + (280 - GA at US date).
  const edd = addDays(today, 280 - gaDays);
  return { gaDays, gaWeeks: Math.floor(gaDays / 7), gaRemainderDays: gaDays % 7, edd };
}

// Discordance flag between LMP-derived and CRL-derived GA.
// spec-v2010: the redating threshold is ACOG Committee Opinion 700 (2017, reaffirmed 2025), Table 1,
// "Guidelines for Redating Based on Ultrasonography", by gestational age based on LMP: up to 8 6/7 weeks
// more than 5 days; 9 0/7 to 13 6/7 more than 7; 14 0/7 to 15 6/7 more than 7; 16 0/7 to 21 6/7 more
// than 10; 22 0/7 to 27 6/7 more than 14; 28 0/7 and beyond more than 21. The tile used one figure per
// trimester (7 / 14 / 21), so a 6-day gap at 8 weeks read "within accepted limit" and a 12-day gap at
// 15 weeks did too.
const REDATE_ROWS = [[62, 5], [97, 7], [111, 7], [153, 10], [195, 14], [Infinity, 21]];
export function pregnancyDiscordance({ lmpGaDays, usGaDays }) {
  const diff = Math.abs(lmpGaDays - usGaDays);
  // Trimester 1 ~ <=97 days (13 6/7 weeks); trimester 2 ~ 98-195 (27 6/7); trimester 3 ~ 196+.
  const tri = lmpGaDays <= 97 ? 1 : lmpGaDays <= 195 ? 2 : 3;
  const limit = REDATE_ROWS.find(([maxDays]) => lmpGaDays <= maxDays)[1];
  return { differenceDays: diff, trimester: tri, discordant: diff > limit, redateThreshold: limit };
}

// --- spec-v12 wave 12-4 §3.4.1: FIB-4 Index (Sterling 2006) -----------
// FIB-4 = (age * AST) / (platelets * sqrt(ALT)).
// Sterling RK, et al. Hepatology. 2006;43(6):1317-1325. Cutoffs:
// <1.45 rules out advanced fibrosis (NPV 90%); >3.25 rules in advanced
// fibrosis (PPV 65%); 1.45-3.25 indeterminate.
export function fib4({ ageYears, ast, alt, plateletsK }) {
  const age = Number(ageYears);
  const a = Number(ast);
  const l = Number(alt);
  const p = Number(plateletsK);
  if (!(age > 0)) throw new RangeError('age years must be positive');
  if (!(a > 0)) throw new RangeError('ast must be positive');
  if (!(l > 0)) throw new RangeError('alt must be positive');
// spec-v1174: a platelet count is where the ×1000 unit confusion lives. A US
// lab report prints 150,000/uL for what this field wants as 150 (x10^9/L, which
// IS x10^3/uL), and platelets sit in the DENOMINATOR here -- so the wrong-unit
// figure drives the score toward zero, which is toward the RULE-OUT. Entered as
// the report reads it, this answered "rules out advanced fibrosis (NPV 90%)".
// The ceiling is BOUNDS.platelets in lib/bounds.js (2000, "values above ~2000
// are beyond recorded extremes"); no new clinical number is invented here.
  if (!(p > 0)) throw new RangeError('platelets K must be positive');
  if (p > BOUNDS.platelets.max) {
    throw new RangeError(`A platelet count of ${p} is above ~${BOUNDS.platelets.max}, beyond recorded extremes. This field is in x10^9/L (the same as x10^3/uL), so a lab report reading ${p}/uL is entered as ${p / 1000}.`);
  }
  // spec-v1406: the age envelope lib/bounds.js declares; an impossible age computed.
  const ageFault = boundsAdvisory('ageYears', age);
  if (ageFault) throw new RangeError(ageFault);
  // spec-v1734: the sourced ALT/AST/triglyceride envelopes in lib/bounds.js.
  const fib4LabFault = boundsAdvisory('ast', a) || boundsAdvisory('alt', l);
  if (fib4LabFault) throw new RangeError(fib4LabFault);
  const score = (age * a) / (p * Math.sqrt(l));
  let band;
  if (score < 1.45) band = 'FIB-4 <1.45: rules out advanced fibrosis (NPV 90% per Sterling 2006).';
  else if (score > 3.25) band = 'FIB-4 >3.25: rules in advanced fibrosis (PPV 65% per Sterling 2006).';
  else band = 'FIB-4 1.45-3.25: indeterminate; consider further evaluation per Sterling 2006.';
  // spec-v2011: McPherson 2017 (Am J Gastroenterol 112:740, abstract): FIB-4 "performed poorly ... in those aged
  // <=35 years" (AUROC 0.60), and at 65 or older its specificity fell to 35%, with 2.0 validated as the lower
  // cutoff there. A 30-year-old was told advanced fibrosis was ruled out.
  if (score < 1.45 && age <= 35) band = 'FIB-4 <1.45, but at age 35 or under FIB-4 did not reliably separate advanced fibrosis (AUROC 0.60 in NAFLD, McPherson 2017), so this does not rule it out.';
  if (age >= 65) band += ' At 65 or older these cutoffs give many false positives (specificity 35% in NAFLD, McPherson 2017); that study validated a lower cutoff of 2.0 for this age.';
  return { score, band };
}

// --- spec-v12 wave 12-4 §3.4.2: APRI (Wai 2003) -----------------------
// APRI = ((AST / AST_ULN) * 100) / platelets (x10^9/L).
// Wai CT, et al. Hepatology. 2003;38(2):518-526.
// Corrected October 10, 2026: the tile read >0.7 as "predicts significant fibrosis" and >1.0 as "predicts cirrhosis",
// both "per Wai 2003". Wai's scheme has a rule-out and a rule-in threshold for each, with an indeterminate range
// between: significant fibrosis 0.5 or below / above 1.5, cirrhosis 1.0 or below / above 2.0 (as restated in
// PMC5615978 Methods and PMC4587859). An APRI of 1.0 was called "predicts significant fibrosis"; it is indeterminate.
export function apri({ ast, astUln, plateletsK }) {
  const a = Number(ast);
  const u = Number(astUln);
  const p = Number(plateletsK);
  if (!(a > 0)) throw new RangeError('ast must be positive');
  if (!(u > 0)) throw new RangeError('ast uln must be positive');
  if (!(p > 0)) throw new RangeError('platelets K must be positive');
  // spec-v1174, as above: the same denominator, the same rule-out.
  if (p > BOUNDS.platelets.max) {
    throw new RangeError(`A platelet count of ${p} is above ~${BOUNDS.platelets.max}, beyond recorded extremes. This field is in x10^9/L (the same as x10^3/uL), so a lab report reading ${p}/uL is entered as ${p / 1000}.`);
  }
  // spec-v1734: the sourced ALT/AST/triglyceride envelopes in lib/bounds.js.
  const apriAstFault = boundsAdvisory('ast', a);
  if (apriAstFault) throw new RangeError(apriAstFault);
  const score = ((a / u) * 100) / p;
  let band;
  if (score > 2.0) band = 'APRI >2.0: above the Wai 2003 rule-in threshold for cirrhosis.';
  else if (score > 1.5) band = 'APRI >1.5: above the Wai 2003 rule-in threshold for significant fibrosis; indeterminate for cirrhosis (1.0-2.0).';
  else if (score > 1.0) band = 'APRI 1.0-1.5: indeterminate for significant fibrosis (0.5-1.5) and for cirrhosis (1.0-2.0) per Wai 2003.';
  else if (score > 0.5) band = 'APRI 0.5-1.0: indeterminate for significant fibrosis (0.5-1.5); at or below the Wai 2003 rule-out threshold for cirrhosis (1.0).';
  else band = 'APRI <=0.5: at or below the Wai 2003 rule-out threshold for significant fibrosis.';
  return { score, band };
}

// --- spec-v13 wave 13-5 §3.5.1: ROX Index (Roca 2019) ----------------
// ROX = (SpO2 / FiO2) / RR. Cutoffs at 2/6/12 hours predict HFNC
// success vs failure per Roca 2019 §Results.
export function rox({ spo2, fio2, rr, hoursAfterStart }) {
  const s = Number(spo2);
  const f = Number(fio2);
  const r = Number(rr);
  if (!(s > 0 && s <= 100)) throw new RangeError('spo2 must be between 0 and 100');
  if (!(f > 0 && f <= 1)) throw new RangeError('fio2 must be between 0 and 1');
  if (!(r > 0)) throw new RangeError('rr must be positive');
  // spec-v1742: the heart-rate / respiratory-rate envelope (lib/bounds.js); the map that finds these was blind to them.
  { const f = boundsAdvisory('rr', r); if (f) throw new RangeError(f); }
  const score = (s / f) / r;
  // Roca 2019 Figure 2 cutoffs: success cutoff >=4.88 at 2/6/12 h;
  // failure cutoffs <2.85 at 2 h, <3.47 at 6 h, <3.85 at 12 h.
  // spec-v59 §2.6 originally made a non-finite hour fall back to 12 h rather
  // than interpolate "NaN" into the band. Spec-v1256 now refuses every stated
  // value except the three published timepoints; only omission can fall through.
  // spec-v1131: `hoursAfterStart = 12` was a default parameter, so an unstated
  // timepoint became the 12-hour window -- and the reading NAMED it: "ROX 3.00:
  // failure-predicting at 12h; consider escalation", about an hour nobody gave
  // (rule 11). The same score at 2 h is "indeterminate; reassess".
  //
  // The hour only decides in one range. The success cutoff is >= 4.88 at every
  // timepoint, and a score under 2.85 is failure-predicting at every timepoint;
  // between them the three failure cutoffs (2.85 / 3.47 / 3.85) disagree. So the
  // guard is scoped to 2.85 <= score < 4.88 and the tile answers everywhere else
  // (rule 25: the unit of a guard is a reading, not a field).
  // A blank field reaches here as null or '', and `Number(null)` is 0 -- which is
  // finite, and would read as "the 2 h window". Ask for a value, not a number.
  const hourGiven = hoursAfterStart !== null && hoursAfterStart !== undefined
    && String(hoursAfterStart).trim() !== '';
  const hrRaw = Number(hoursAfterStart);
  if (hourGiven && ![2, 6, 12].includes(hrRaw)) {
    throw new RangeError('hoursAfterStart must be 2, 6, or 12');
  }
  const hourStated = hourGiven;
  const hr = hourStated ? hrRaw : 12;
  let failureCut;
  if (hr <= 2) failureCut = 2.85;
  else if (hr <= 6) failureCut = 3.47;
  else failureCut = 3.85;
  // Below 2.85 every published cutoff calls failure; at or above 4.88 every one
  // calls success. Between them the hour is the whole of the answer.
  const hourDecides = score >= 2.85 && score < 4.88;
  let band;
  if (score >= 4.88) band = `ROX ${score.toFixed(2)}: success-predicting (>=4.88 per Roca 2019).`;
  else if (!hourStated && hourDecides) {
    band = `ROX ${score.toFixed(2)}: enter the hours since high-flow was started. This score is `
      + 'failure-predicting under 2.85 at 2 h, under 3.47 at 6 h and under 3.85 at 12 h, so between '
      + '2.85 and 4.88 the timepoint is what decides between escalation and reassessment.';
  } else if (!hourStated) {
    // Under 2.85 the verdict holds at every published timepoint -- so it stands
    // (rule 13), and it must not name an hour nobody gave (rule 11).
    band = `ROX ${score.toFixed(2)}: failure-predicting at every published timepoint `
      + '(under 2.85, which is the 2 h cutoff and the lowest of the three); consider escalation.';
  } else if (score < failureCut) band = `ROX ${score.toFixed(2)}: failure-predicting at ${hr}h (<${failureCut} per Roca 2019 Figure 2); consider escalation.`;
  else band = `ROX ${score.toFixed(2)}: indeterminate at ${hr}h (between ${failureCut} and 4.88 per Roca 2019); reassess.`;
  return { score, hourStated, hourDecides, band };
}

// --- spec-v13 wave 13-6 §3.6.1: Vasoactive-Inotropic Score (Gaies 2010) ---
// VIS = dopamine + dobutamine + 100*epi + 100*norepi + 10*milrinone +
// 10000*vasopressin. Inputs in mcg/kg/min (vaso in units/kg/min).
// Also returns the simpler IS (dopamine + dobutamine + 100*epi) per
// Wernovsky 1995.
export function vis({ dopamine = 0, dobutamine = 0, epinephrine = 0,
  norepinephrine = 0, milrinone = 0, vasopressin = 0 }) {
  negativeMeasurementFault([
    ['Dopamine dose', dopamine], ['Dobutamine dose', dobutamine],
    ['Epinephrine dose', epinephrine], ['Norepinephrine dose', norepinephrine],
    ['Milrinone dose', milrinone], ['Vasopressin dose', vasopressin],
  ]);
  // spec-v59 §2.6: a non-finite dose contributes 0, not Infinity -- `x || 0`
  // alone passes Infinity through (it is truthy), which then leaks into the band.
  const fin = (x) => { const n = Number(x); return Number.isFinite(n) ? n : 0; };
  const d = fin(dopamine);
  const db = fin(dobutamine);
  const e = fin(epinephrine);
  const ne = fin(norepinephrine);
  const m = fin(milrinone);
  const v = fin(vasopressin);
  const visScore = d + db + 100 * e + 100 * ne + 10 * m + 10000 * v;
  const isScore = d + db + 100 * e;
  let band;
  if (visScore >= 20) band = `VIS ${visScore.toFixed(1)}: high vasoactive load per Gaies 2010 (>=20 associated with increased morbidity / mortality in the post-CPB cohort).`;
  else if (visScore >= 10) band = `VIS ${visScore.toFixed(1)}: moderate vasoactive load per Gaies 2010 Table 2.`;
  else band = `VIS ${visScore.toFixed(1)}: low vasoactive load per Gaies 2010 Table 2.`;
  return { vis: visScore, is: isScore, band };
}
