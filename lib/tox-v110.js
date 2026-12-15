// spec-v110 (fifth spec of Wave 2 of the spec-v100 MDCalc Parity Completion
// program): five deterministic toxicology dosing and dialysis-decision tools
// that fill confirmed gaps. None duplicates a live tile.
//
//   digifabDosing   - Digoxin immune Fab (DigiFab) vial count
//   nacDosing       - Acetaminophen N-acetylcysteine (NAC) IV regimen
//   hietDosing      - High-dose insulin euglycemia therapy (HIET) dosing
//   tcaBicarbonate  - TCA toxicity QRS risk band + sodium-bicarbonate target
//   lithiumExtrip   - Lithium dialysis decision (EXTRIP 2015)
//
// Pure functions only (spec-v29 §3 one-line test). Citations live inline in
// lib/meta.js; renderers in views/group-v35.js wire these to the home grid and
// render the spec-v11 §5.3 / spec-v100 §2 clause-5 second-check caveat on every
// dosing tile.
//
// FORMULAS / DECISION LIMBS RE-FETCHED, NEVER RECALLED (spec-v97 lesson), each
// cross-verified across >= 2 independent sources (original paper + product
// label / poison-center reference / MDCalc):
//   - DigiFab (Smith TW, et al, N Engl J Med 1982; carried into the product
//     label): by amount ingested, vials = amount(mg) x 0.8 bioavailability /
//     0.5 mg digoxin bound per vial; by steady-state serum level,
//     vials = level(ng/mL) x weight(kg) / 100; empiric acute 10-20, chronic
//     3-6. Vials are rounded UP to the next whole vial per the label. Class A.
//   - NAC (Prescott LF, et al, BMJ 1979 three-bag 21-hour regimen; two-bag SNAP
//     per Bateman DN, et al, Lancet 2014): three-bag = 150 mg/kg over 1 h ->
//     50 mg/kg over 4 h -> 100 mg/kg over 16 h; two-bag = 200 mg/kg over 4 h ->
//     100 mg/kg over 16 h. Dosing weight capped at 110 kg. Class A.
//   - HIET (Engebretsen KM, et al, Clin Toxicol 2011): regular-insulin bolus
//     1 unit/kg, infusion start 1 unit/kg/hr titratable to a 10 unit/kg/hr
//     ceiling, paired with a dextrose infusion to maintain euglycemia. Class A.
//   - TCA bicarbonate (Boehnert MT, Lovejoy FH, N Engl J Med 1985): QRS >= 100 ms
//     predicts seizures, QRS >= 160 ms predicts ventricular arrhythmias; sodium
//     bicarbonate 1-2 mEq/kg targeting serum pH 7.45-7.55. Class A.
//   - Lithium EXTRIP (Decker BS, et al; EXTRIP Workgroup, Clin J Am Soc Nephrol
//     2015): ECTR recommended if decreased consciousness / seizures / life-
//     threatening dysrhythmias (any level) OR impaired kidney function with
//     level > 4.0 mmol/L; suggested if level > 5.0 mmol/L OR confusion OR the
//     expected time to reduce the level < 1.0 mmol/L exceeds 36 h. Class B.
//
// Robustness (spec-v110 §3): the four dosing tiles guard weight/level domains
// (positive weight, non-negative level) and surface a valid:false fallback
// rather than a dose from a zero/blank/negative input; digifabDosing divides by
// fixed nonzero constants and rounds vials up; nacDosing applies the 110-kg cap
// as a Math.min and shows it; hietDosing clamps the titration rate to the 10
// unit/kg/hr ceiling; tcaBicarbonate bounds the bolus to 1-2 mEq/kg.
// lithiumExtrip walks the EXTRIP limbs and names the firing limb -- it is a
// decision, not a dialysis prescription. None authors an antidote, infusion, or
// dialysis order in Sophie's voice (spec-v11 §5.3); the give-it decision stays
// with the clinician, poison center, and local protocol.

import { boundsAdvisory } from './bounds.js';
import { gradeFault, grouped, plural } from './num.js';

const fin = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const onFlag = (v) => v === true || v === 'yes' || v === 'on' || v === 1 || v === '1';
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const r0 = (n) => Math.round(n);

// --- 2.1 digifab-dosing - Digoxin immune Fab (DigiFab) dosing ----------------
const DIGIFAB_NOTE = 'Digoxin immune Fab (DigiFab) dosing (Smith TW, Butler VP Jr, Haber E, et al, N Engl J Med 1982; carried into the product label): the vial count by (a) known amount ingested -- vials = amount (mg) x 0.8 bioavailability / 0.5 mg digoxin bound per vial; (b) steady-state serum digoxin level -- vials = level (ng/mL) x weight (kg) / 100; or (c) empiric -- acute ingestion 10-20 vials, chronic toxicity 3-6 vials. Vials are rounded up to the next whole vial per the label. A dosing aid: confirm the indication, the level timing (a level drawn < 6 h post-ingestion overestimates body burden), and the dose against your institutional protocol and an independent second check before administration.';

export function digifabDosing(input = {}) {
  const mode = typeof input.mode === 'string' ? input.mode : 'level';
  if (mode === 'amount') {
    const amt = fin(input.amount);
    const amtFault = gradeFault([['the amount of digoxin ingested in mg', input.amount, null, Infinity]]);
    if (amtFault) return { valid: false, band: amtFault, note: DIGIFAB_NOTE };
    if (amt == null || amt <= 0) {
      return { valid: false, band: 'Enter the amount of digoxin ingested (mg) to compute the DigiFab vial count.', note: DIGIFAB_NOTE };
    }
    const vials = Math.ceil((amt * 0.8) / 0.5);
    return {
      valid: true, mode, vials,
      formula: `vials = ${amt} mg x 0.8 / 0.5 mg per vial, rounded up`,
      band: `DigiFab ${vials} ${plural(vials, 'vial')} by amount ingested (${amt} mg x 0.8 bioavailability / 0.5 mg bound per vial, rounded up).`,
      abnormal: false, note: DIGIFAB_NOTE,
    };
  }
  if (mode === 'empiric') {
    // spec-v1467: a blank setting is not an acute ingestion. The empiric dose is 10-20 vials for one
    // and 3-6 for the other, so it is asked for rather than assumed.
    if (input.timing !== 'acute' && input.timing !== 'chronic') {
      return { valid: false, band: 'Choose the empiric setting: the dose is 10-20 vials for an acute ingestion and 3-6 vials for chronic toxicity.', note: DIGIFAB_NOTE };
    }
    const timing = input.timing;
    const lo = timing === 'chronic' ? 3 : 10;
    const hi = timing === 'chronic' ? 6 : 20;
    return {
      valid: true, mode, timing, vialsLow: lo, vialsHigh: hi, vials: null,
      band: `DigiFab empiric dosing: ${lo}-${hi} ${plural(hi, 'vial')} for ${timing === 'chronic' ? 'chronic toxicity' : 'acute ingestion'} (give and titrate to clinical response).`,
      abnormal: false, note: DIGIFAB_NOTE,
    };
  }
  // default: steady-state serum level mode
  const level = fin(input.level);
  const weight = fin(input.weight);
  // spec-v1746: an entered value outside the range read as blank and was asked for again; told its range now.
  const fault = gradeFault([
    ['the steady-state serum digoxin level in ng/mL', input.level, 0, Infinity],
    ['the body weight in kg', input.weight, null, Infinity],
  ]);
  if (fault) return { valid: false, band: fault, note: DIGIFAB_NOTE };
  if (level == null || level < 0) {
    return { valid: false, band: 'Enter the steady-state serum digoxin level (ng/mL) and weight (kg).', note: DIGIFAB_NOTE };
  }
  if (weight == null || weight <= 0) {
    return { valid: false, band: 'Enter a positive body weight (kg) to compute the level-based DigiFab vial count.', note: DIGIFAB_NOTE };
  }
  // spec-v1741: a weight past the physiologic envelope answered with a dose.
  const weightFault = boundsAdvisory('weightKg', weight);
  if (weightFault) return { valid: false, band: weightFault, note: DIGIFAB_NOTE };
  const vials = Math.ceil((level * weight) / 100);
  return {
    valid: true, mode: 'level', vials,
    formula: `vials = ${level} ng/mL x ${weight} kg / 100, rounded up`,
    band: `DigiFab ${vials} ${plural(vials, 'vial')} by steady-state serum level (${level} ng/mL x ${weight} kg / 100, rounded up).`,
    abnormal: false, note: DIGIFAB_NOTE,
  };
}

// --- 2.2 nac-dosing - Acetaminophen N-acetylcysteine (NAC) IV dosing ---------
// spec-v1641 row 2 / spec-v1636 backfill 1, corrected October 10, 2026 on re-reading the Acetadote label (set id
// 472f158a-5ab9-4308-8e49-1116e6ea3d39, version 17, sections 2.4-2.5, Tables 2-3):
//   - The dose is FIXED at 100 kg and above (three-bag 15,000 / 5,000 / 10,000 mg; two-bag 20,000 / 10,000 mg). The
//     tile capped at 110 kg, 10% over the label there.
//   - The two-bag regimen (200 mg/kg over 4 h, then 100 mg/kg over 16 h) is the label's own alternative, for 41 kg
//     and over only. The tile called it "two-bag SNAP" and cited Bateman 2014, which tested a different 12-hour
//     protocol, and offered it at any weight.
//   - Diluent volumes by weight band, and no dosing under 5 kg (not studied), were missing.
const NAC_NOTE = 'IV acetylcysteine dosing for acetaminophen poisoning per the Acetadote label (sections 2.4-2.5). Three-bag: 150 mg/kg over 1 h, then 50 mg/kg over 4 h, then 100 mg/kg over 16 h (21 h in all). Two-bag alternative, for 41 kg and over only: 200 mg/kg over 4 h, then 100 mg/kg over 16 h (20 h in all); the label says it is not known whether it is comparable to the three-bag regimen in preventing hepatotoxicity. The dose is fixed at 100 kg and above. Dosing under 5 kg has not been studied. Dilute in sterile water, 0.45% sodium chloride or 5% dextrose. A dosing aid, not an order: confirm the indication with the nomogram or a poison center.';
const NAC_REGIMENS = {
  'three-bag': { label: 'three-bag (21 h)', bags: [{ rate: 150, hr: 1 }, { rate: 50, hr: 4 }, { rate: 100, hr: 16 }] },
  'two-bag': { label: 'two-bag (label alternative, 20 h)', bags: [{ rate: 200, hr: 4 }, { rate: 100, hr: 16 }] },
};
// spec-v1636 backfill 1 / spec-v1641 row 2: the 110 kg ceiling is the UK's authorised posology, kept only behind
// its own choice. MHRA Drug Safety Update, January 2017 ("Intravenous N-acetylcysteine (NAC) for paracetamol
// overdose: reminder of authorised dose regimen", gov.uk, read October 17, 2026): 150 mg/kg over 1 hour, 50 mg/kg
// over 4 hours, 100 mg/kg over 16 hours, and "A ceiling weight of 110 kg should be used when calculating the dose
// for obese patients". The page gives no diluent volumes, so none are printed for this choice.
const NAC_UK = { label: 'three-bag, UK authorised (MHRA 2017, 110 kg ceiling)', bags: NAC_REGIMENS['three-bag'].bags };
const NAC_UK_NOTE = 'UK authorised posology (MHRA Drug Safety Update, January 2017): 150 mg/kg over 1 h, 50 mg/kg over 4 h, 100 mg/kg over 16 h, with a ceiling weight of 110 kg for obese patients. Diluent volumes follow the UK product information and are not given here. The US Acetadote label fixes the dose at 100 kg instead.';
// Diluent volume in mL for each bag (Acetadote Tables 2 and 3).
function nacDiluent(key, weight) {
  if (key === 'two-bag') return [1000, 500];
  if (weight < 21) return [3, 7, 14].map((perKg) => r0(perKg * weight));
  if (weight < 41) return [100, 250, 500];
  return [200, 500, 1000];
}

export function nacDosing(input = {}) {
  const weight = fin(input.weight);
  // spec-v1807: the weight envelope below never saw a NEGATIVE weight -- the guard above nulls it, the
  // same null a blank gives -- so the reader who typed one was told to enter a weight.
  { const f = typeof weight === 'number' && Number.isFinite(weight) ? boundsAdvisory('weightKg', weight) : null; if (f) return { valid: false, band: f, message: f, note: NAC_NOTE }; }
  if (weight == null || weight <= 0) {
    return { valid: false, band: 'Enter a positive body weight (kg) to compute the NAC regimen.', note: NAC_NOTE };
  }
  // spec-v1741: a weight past the physiologic envelope answered with a dose.
  const weightFault = boundsAdvisory('weightKg', weight);
  if (weightFault) return { valid: false, band: weightFault, note: NAC_NOTE };
  if (weight < 5) {
    return { valid: false, band: 'The Acetadote label gives no dose under 5 kg (not studied). Call a poison center.', note: NAC_NOTE };
  }
  if (input.regimen === 'uk-three-bag') {
    const dosingWt = Math.min(weight, 110);
    const capped = weight > 110;
    const bags = NAC_UK.bags.map((b, i) => ({ n: i + 1, mg: r0(b.rate * dosingWt), hr: b.hr, rate: b.rate, diluentMl: null }));
    const totalMg = bags.reduce((t, b) => t + b.mg, 0);
    const bagText = bags.map((b) => `bag ${b.n} ${grouped(b.mg)} mg over ${b.hr} h`).join(', ');
    return {
      valid: true, regimen: NAC_UK.label, capped, dosingWt, bags, totalMg, ceilingKg: 110,
      band: `NAC ${NAC_UK.label}, ${capped ? `dosed at the 110 kg ceiling (entered ${weight} kg)` : `dosing weight ${dosingWt} kg`}: ${bagText} (total ${grouped(totalMg)} mg).`,
      abnormal: false, note: NAC_UK_NOTE,
    };
  }
  const key = input.regimen === 'two-bag' ? 'two-bag' : 'three-bag';
  if (key === 'two-bag' && weight < 41) {
    return { valid: false, band: 'The two-bag regimen is for 41 kg and over. The label says patients 40 kg or less should receive the three-bag regimen.', note: NAC_NOTE };
  }
  const reg = NAC_REGIMENS[key];
  const capped = weight >= 100;
  const dosingWt = Math.min(weight, 100);
  const diluent = nacDiluent(key, weight);
  const bags = reg.bags.map((b, i) => ({ n: i + 1, mg: r0(b.rate * dosingWt), hr: b.hr, rate: b.rate, diluentMl: diluent[i] }));
  const totalMg = bags.reduce((s, b) => s + b.mg, 0);
  const bagText = bags.map((b) => `bag ${b.n} ${grouped(b.mg)} mg in ${b.diluentMl} mL over ${b.hr} h`).join(', ');
  const capText = capped ? `dose fixed at 100 kg and above (entered ${weight} kg)` : `dosing weight ${dosingWt} kg`;
  return {
    valid: true, regimen: reg.label, capped, dosingWt, bags, totalMg, ceilingKg: 100,
    band: `NAC ${reg.label}, ${capText}: ${bagText} (total ${grouped(totalMg)} mg).`,
    abnormal: false, note: NAC_NOTE,
  };
}

// --- 2.3 hiet-dosing - High-dose insulin euglycemia therapy (HIET) -----------
const HIET_NOTE = 'High-dose insulin euglycemia therapy (HIET) for beta-blocker or calcium-channel-blocker poisoning (Engebretsen KM, Kaczmarek KM, Morgan J, Holger JS, Clin Toxicol 2011): a regular-insulin bolus of 1 unit/kg, then an infusion starting at 1 unit/kg/hr titratable to a 10 unit/kg/hr ceiling, paired with a dextrose infusion (and frequent glucose and potassium monitoring) to maintain euglycemia. A dosing aid: confirm the indication, the dextrose/potassium coupling, and the dose against your institutional protocol and an independent second check before administration.';

export function hietDosing(input = {}) {
  const weight = fin(input.weight);
  // spec-v1806: a NEGATIVE or out-of-range value read as blank -- the local `pos`/`nonneg` returns the
  // same null -- so the reader who typed one was told to enter it. The range comes first now.
  {
    const f1806 = gradeFault([['body weight', input.weight, 0, Infinity]]);
    if (f1806) return { valid: false, band: f1806, message: f1806, note: HIET_NOTE };
  }
  if (weight == null || weight <= 0) {
    return { valid: false, band: 'Enter a positive body weight (kg) to compute the HIET bolus and infusion.', note: HIET_NOTE };
  }
  // spec-v1741: a weight past the physiologic envelope answered with a dose.
  const weightFault = boundsAdvisory('weightKg', weight);
  if (weightFault) return { valid: false, band: weightFault, note: HIET_NOTE };
  // spec-v1759: a negative bolus or rate override answered exactly as 0 (the clamp floor): -1 unit/kg printed
  // "bolus 0 units". A blank override keeps the 1 unit/kg default.
  { const f = gradeFault([['the bolus dose override in units/kg', fin(input.bolus), 0, Infinity], ['the starting infusion override in units/kg/hr', fin(input.rate), 0, Infinity]]);
    if (f) return { valid: false, band: f, message: f, note: HIET_NOTE }; }
  const rateRaw = fin(input.rate);
  const ratePerKg = clamp(rateRaw == null ? 1 : rateRaw, 0.5, 10);
  const rateClamped = rateRaw != null && rateRaw > 10;
  // spec-v2007: an override below 0.5 unit/kg/hr was raised to 0.5, and a bolus over 1 unit/kg lowered to 1, with
  // nothing on the page -- 0.2 unit/kg/hr entered printed a start rate 2.5 times that. Each clamp is now said.
  const rateRaised = rateRaw != null && rateRaw < 0.5;
  const bolusRaw = fin(input.bolus);
  const bolusPerKg = clamp(bolusRaw == null ? 1 : bolusRaw, 0, 1);
  const bolusClamped = bolusRaw != null && bolusRaw > 1;
  const bolus = r0(bolusPerKg * weight);
  const startRate = r0(ratePerKg * weight);
  const ceiling = r0(10 * weight);
  return {
    valid: true, bolus, startRate, ceiling, ratePerKg, bolusPerKg, rateClamped, rateRaised, bolusClamped,
    band: `HIET: bolus ${bolus} ${plural(bolus, 'unit')} (${bolusPerKg} unit/kg${bolusClamped ? `; ${bolusRaw} unit/kg was entered and this tool caps the bolus at 1 unit/kg` : ''}), starting infusion ${startRate} ${plural(startRate, 'unit')}/hr (${ratePerKg} unit/kg/hr${rateClamped ? ', clamped to the 10 unit/kg/hr ceiling' : ''}${rateRaised ? `; ${rateRaw} unit/kg/hr was entered and this tool does not start below 0.5 unit/kg/hr` : ''}), titration ceiling ${ceiling} ${plural(ceiling, 'unit')}/hr (10 unit/kg/hr); pair with a dextrose infusion to maintain euglycemia.`,
    abnormal: false, note: HIET_NOTE,
  };
}

// --- 2.4 tca-bicarbonate - TCA QRS risk + sodium-bicarbonate target ----------
const TCA_NOTE = 'Tricyclic-antidepressant (TCA) toxicity QRS risk and sodium-bicarbonate target (Boehnert MT, Lovejoy FH Jr, N Engl J Med 1985): a maximal limb-lead QRS >= 100 ms predicts seizures and a QRS >= 160 ms predicts ventricular arrhythmias after an acute TCA overdose. Treat QRS widening with a sodium-bicarbonate bolus of 1-2 mEq/kg, repeated to a target serum pH of 7.45-7.55. A dosing aid: confirm the indication, the serum-pH ceiling, and the bolus against your institutional protocol and an independent second check before administration.';

export function tcaBicarbonate(input = {}) {
  // spec-v1746: an entered value outside the range read as blank and was asked for again; told its range now.
  { const f = gradeFault([['the body weight in kg', input.weight, null, Infinity], ['the maximal QRS duration in ms', input.qrs, 0, Infinity]]);
    if (f) return { valid: false, band: f, message: f, note: TCA_NOTE }; }
  const weight = fin(input.weight);
  if (weight == null || weight <= 0) {
    return { valid: false, band: 'Enter a positive body weight (kg) to compute the sodium-bicarbonate bolus.', note: TCA_NOTE };
  }
  // spec-v1741: a weight past the physiologic envelope answered with a dose.
  const weightFault = boundsAdvisory('weightKg', weight);
  if (weightFault) return { valid: false, band: weightFault, note: TCA_NOTE };
  const qrs = fin(input.qrs);
  if (qrs == null || qrs < 0) {
    return { valid: false, band: 'Enter the maximal QRS duration (ms) to band the TCA-toxicity risk.', note: TCA_NOTE };
  }
  const bicarbLow = r0(1 * weight);
  const bicarbHigh = r0(2 * weight);
  const risk = qrs >= 160 ? 'ventricular-arrhythmia risk' : qrs >= 100 ? 'seizure risk' : 'below the 100 ms risk threshold';
  const thresh = qrs >= 160 ? '>= 160 ms' : qrs >= 100 ? '>= 100 ms' : '< 100 ms';
  const give = qrs >= 100
    ? ` -- give sodium bicarbonate 1-2 mEq/kg = ${bicarbLow}-${bicarbHigh} mEq, target serum pH 7.45-7.55.`
    : `; sodium bicarbonate 1-2 mEq/kg = ${bicarbLow}-${bicarbHigh} mEq is indicated if the QRS widens, target serum pH 7.45-7.55.`;
  return {
    valid: true, qrs, risk, bicarbLow, bicarbHigh,
    abnormal: qrs >= 100,
    band: `QRS ${qrs} ms (${thresh}): ${risk}${give}`,
    note: TCA_NOTE,
  };
}

// --- 2.5 lithium-extrip - Lithium dialysis decision (EXTRIP 2015) -------------
const LITHIUM_NOTE = 'Lithium extracorporeal-treatment (ECTR) decision (Decker BS, Goldfarb DS, Dargan PI, et al; EXTRIP Workgroup, Clin J Am Soc Nephrol 2015): ECTR is recommended if there is a decreased level of consciousness, seizures, or life-threatening dysrhythmias (irrespective of level), OR if kidney function is impaired and the lithium level is > 4.0 mmol/L. ECTR is suggested if the level is > 5.0 mmol/L, OR significant confusion is present, OR the expected time to reduce the level below 1.0 mmol/L exceeds 36 hours. A decision aid, not a dialysis prescription: the modality, duration, and prescription stay with the nephrology and toxicology team and local protocol.';

export function lithiumExtrip(input = {}) {
  // spec-v1746: an entered value outside the range read as blank and was asked for again; told its range now.
  const fault = gradeFault([['the serum lithium level in mmol/L', input.level, 0, Infinity]]);
  if (fault) return { valid: false, band: fault, note: LITHIUM_NOTE };
  const level = fin(input.level);
  if (level == null || level < 0) {
    return { valid: false, band: 'Enter the serum lithium level (mmol/L) to walk the EXTRIP decision.', note: LITHIUM_NOTE };
  }
  const renal = onFlag(input.renalImpaired);
  const consciousness = onFlag(input.decreasedConsciousness);
  const seizures = onFlag(input.seizures);
  const dysrhythmias = onFlag(input.dysrhythmias);
  const confusion = onFlag(input.confusion);
  const slowClearance = onFlag(input.slowClearance);

  const recommendLimbs = [];
  if (consciousness || seizures || dysrhythmias) {
    const features = [];
    if (consciousness) features.push('decreased consciousness');
    if (seizures) features.push('seizures');
    if (dysrhythmias) features.push('life-threatening dysrhythmias');
    recommendLimbs.push(`life-threatening features (${features.join(', ')}), irrespective of level`);
  }
  if (renal && level > 4.0) recommendLimbs.push('impaired kidney function with a lithium level > 4.0 mmol/L');

  const suggestLimbs = [];
  if (level > 5.0) suggestLimbs.push('lithium level > 5.0 mmol/L');
  if (confusion) suggestLimbs.push('significant confusion');
  if (slowClearance) suggestLimbs.push('expected time to a level < 1.0 mmol/L exceeds 36 h');

  let recommendation, limbs;
  if (recommendLimbs.length) { recommendation = 'recommended'; limbs = recommendLimbs; }
  else if (suggestLimbs.length) { recommendation = 'suggested'; limbs = suggestLimbs; }
  else { recommendation = 'not indicated'; limbs = []; }

  const verdict = recommendation === 'not indicated'
    ? 'no EXTRIP limb fired'
    : `${recommendation === 'recommended' ? 'RECOMMENDED' : 'suggested'} -- ${limbs.join('; ')}`;
  return {
    valid: true, level, recommendation, limbs,
    abnormal: recommendation !== 'not indicated',
    band: `Lithium ${level} mmol/L: extracorporeal treatment (ECTR) ${recommendation === 'not indicated' ? 'not indicated by the EXTRIP rule (no limb fired)' : verdict}.`,
    note: LITHIUM_NOTE,
  };
}
