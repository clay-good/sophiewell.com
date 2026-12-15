// spec-v62 §3 Part B + §4 Part C: the bedside-necessary clinical computations
// in the confirmed ICU-infusion, med-surg, and OB/neonatal gaps, plus the two
// §3-converting reverse-table calculators (peds-dose, anticoag-reversal). Pure
// functions only. Citations live inline in lib/meta.js; renderers in
// views/group-f.js and views/group-v10.js wire these to the catalog.
//
// The two tiles named in spec-v62 §3.1 (norepi-equiv) and §3.3
// (neo-phototherapy) were deferred from wave 1 until their published constants
// could be pinned exactly; wave 2 (2026-06-10) ships them: `norepinephrineEquivalent`
// below encodes the Kotani 2023 proposed-standard conversion factors, and
// `neoPhototherapy` (lib/scoring-v6.js) reads the AAP-2022 phototherapy AND
// exchange-transfusion curves (Kemper 2022, Figs 5-6) at the same anchored
// fidelity already validated for `bhutani-bilirubin`.
//
// Contract (spec-v59 / spec-v53): every numeric field is validated through
// num() (lib/num.js), so a missing/non-finite/out-of-range value throws a
// TypeError/RangeError (caught by the renderer safe() wrapper) rather than
// producing NaN/Infinity. Every division guards its denominator. Enum-driven
// branches return null on an unrecognized selector (never a thrown bare Error,
// never a leaked token). Each dosing/replacement tile is a planning estimate,
// not an order; the renderer prints the "verify per local protocol" note
// (spec-v62 §5).

import { num, r1, r2, gradeFault } from './num.js';
import { BOUNDS, boundsAdvisory } from './bounds.js';

// --- 3.1 infusion-time-remaining — bag/syringe time-to-empty & rate-to-last --
// Utility-class arithmetic (like drip-rate): no clinical constant, just the
// most-asked bedside infusion question. ISMP smart-pump framing in meta.

export function infusionTimeRemaining({ volumeMl, rateMlHr }) {
  num('volumeMl', volumeMl, { min: 0, max: 100000 });
  num('rateMlHr', rateMlHr, { min: 0.001, max: 100000 });
  const hours = volumeMl / rateMlHr;
  return { hoursToEmpty: r2(hours), minutesToEmpty: Math.round(hours * 60) };
}

// Inverse: the rate (mL/hr) that makes a given volume last exactly N hours.
export function infusionRateToLast({ volumeMl, hours }) {
  num('volumeMl', volumeMl, { min: 0, max: 100000 });
  num('hours', hours, { min: 0.001, max: 1000 });
  return { rateMlHr: r1(volumeMl / hours) };
}

// --- 3.2 enteral-free-water — tube-feed free-water delivery & flush target ---
// ASPEN safe-practices framing. free water in formula = daily volume * fraction;
// flush = goal - formula-delivered (never negative), divided per shift.

export function enteralFreeWater({ dailyVolumeMl, freeWaterPct, goalMl }) {
  num('dailyVolumeMl', dailyVolumeMl, { min: 0, max: 20000 });
  num('freeWaterPct', freeWaterPct, { min: 0, max: 100 });
  num('goalMl', goalMl, { min: 0, max: 20000 });
  const fromFormula = dailyVolumeMl * (freeWaterPct / 100);
  const flush = Math.max(0, goalMl - fromFormula);
  return {
    freeWaterFromFormulaMl: r1(fromFormula),
    additionalFlushMl: r1(flush),
    flushPerShiftMlQ6h: r1(flush / 4),
  };
}

// --- 3.2 apap-24h-max — acetaminophen running total & ceiling ---------------
// Per-source contribution and a ceiling check. The renderer sums the sources
// and calls apapCeilingCheck against the selected ceiling.

export function apapSourceTotal({ doseMg, dosesPerDay }) {
  // spec-v1740: a negative dose or doses/day was skipped by the callers' `> 0` gate and the source read as not taken; refused now.
  const negFault = gradeFault([['the milligrams per dose', doseMg, 0, Infinity], ['the doses per day', dosesPerDay, 0, Infinity]]);
  if (negFault) throw new RangeError(negFault);
  num('doseMg', doseMg, { min: 0, max: 10000 });
  num('dosesPerDay', dosesPerDay, { min: 0, max: 48 });
  return { totalMg: r1(doseMg * dosesPerDay) };
}

// spec-v1639 backfill 4 / spec-v1641 row 9: the child mode. A child's ceiling is a dose count, not a
// milligram figure: OTC Monograph M013.50(d)(2) doses acetaminophen for children 2 to under 12 years by
// age, "not to exceed 5 doses in 24 hours". The milligrams per dose come from the age or weight chart.
export const APAP_CHILD_MAX_DOSES = 5;
export function apapChildDoseCheck({ doses }) {
  num('doses', doses, { min: 0, max: 1000 });
  return { over: doses > APAP_CHILD_MAX_DOSES, maxDoses: APAP_CHILD_MAX_DOSES, remainingDoses: APAP_CHILD_MAX_DOSES - doses };
}

export function apapCeilingCheck({ totalMg, ceilingMg }) {
  num('totalMg', totalMg, { min: 0, max: 1000000 });
  num('ceilingMg', ceilingMg, { min: 1, max: 1000000 });
  return {
    over: totalMg > ceilingMg,
    remainingMg: r1(ceilingMg - totalMg),
    pctOfCeiling: r1((totalMg / ceilingMg) * 100),
  };
}

// --- 3.1 icu-nutrition-target — ICU energy & protein target -----------------
// ASPEN/SCCM 2016: 25-30 kcal/kg/day; 1.2-2.0 g/kg/day protein. Banded range
// from the user's weight and (optionally adjusted) band.

export function icuNutritionTarget({ weightKg, kcalLow, kcalHigh, proteinLow, proteinHigh }) {
  num('weightKg', weightKg, { min: BOUNDS.weightKg.min, max: BOUNDS.weightKg.max }); // spec-v1762: the envelope, not a copy of it
  num('kcalLow', kcalLow, { min: 1, max: 100 });
  num('kcalHigh', kcalHigh, { min: 1, max: 100 });
  num('proteinLow', proteinLow, { min: 0.1, max: 10 });
  num('proteinHigh', proteinHigh, { min: 0.1, max: 10 });
  return {
    energyLowKcal: Math.round(weightKg * kcalLow),
    energyHighKcal: Math.round(weightKg * kcalHigh),
    proteinLowG: r1(weightKg * proteinLow),
    proteinHighG: r1(weightKg * proteinHigh),
  };
}

// --- 3.3 neonatal-feeding-volume — newborn enteral feeding volume -----------
// AAP Pediatric Nutrition: term newborn 120-180 mL/kg/day (typ. 150). Daily and
// per-feed volume for the selected frequency.

export function neonatalFeedingVolume({ weightKg, mlPerKgDay, feedsPerDay }) {
  num('weightKg', weightKg, { min: 0.3, max: 10 });
  num('mlPerKgDay', mlPerKgDay, { min: 1, max: 300 });
  num('feedsPerDay', feedsPerDay, { min: 1, max: 24 });
  const daily = weightKg * mlPerKgDay;
  return { dailyMl: r1(daily), perFeedMl: r1(daily / feedsPerDay) };
}

// --- 3.2 vte-prophylaxis-dose — enoxaparin by weight, indication, renal -----
// Lovenox US PI. Prophylaxis 40 mg q24h (30 mg q24h if CrCl <30); treatment
// 1 mg/kg q12h or 1.5 mg/kg q24h (1 mg/kg q24h if CrCl <30); hip or knee
// replacement, unstable angina and STEMI by age group (spec-v1632 backfill 4,
// label re-read October 11, 2026, version 33). Returns null on an unrecognized
// indication.
//
// spec-v1641 row 20: each row names where it comes from. The label was re-read
// on October 10, 2026 (DailyMed set id 5017a927-2a24-4f27-89f9-27c805bf7d59,
// version 33, May 29, 2026): every dose here is the label's (section 2.2, and
// Table 1 in section 2.3 for CrCl <30), and none is taken from CHEST 2012,
// which the citation used to name beside it.

export const ENOX_SOURCE = {
  prophylaxis: 'Lovenox label, section 2.2: 40 mg once a day is the dose for abdominal surgery and for medical patients during acute illness. For hip or knee replacement the label gives 30 mg every 12 hours (40 mg once a day may be considered for hip replacement), which this result does not show.',
  prophylaxisRenal: 'Lovenox label, section 2.3, Table 1 (creatinine clearance below 30 mL/min): 30 mg once daily for prophylaxis in abdominal surgery, hip or knee replacement, and medical patients.',
  q12: 'Lovenox label, section 2.2: 1 mg/kg every 12 hours for acute deep vein thrombosis, inpatient or outpatient.',
  daily: 'Lovenox label, section 2.2: 1.5 mg/kg once a day is for inpatient treatment only; the outpatient regimen is 1 mg/kg every 12 hours.',
  treatmentRenal: 'Lovenox label, section 2.3, Table 1 (creatinine clearance below 30 mL/min): 1 mg/kg once daily for treatment of acute deep vein thrombosis.',
  hipKnee: 'Lovenox label, section 2.2: 30 mg every 12 hours for hip or knee replacement surgery, first dose 12 to 24 hours after surgery. For hip replacement the label adds that 40 mg once a day may be considered, for up to 3 weeks.',
  ua: 'Lovenox label, section 2.2: 1 mg/kg every 12 hours with oral aspirin (100 to 325 mg once daily) for unstable angina or non-Q-wave myocardial infarction.',
  uaRenal: 'Lovenox label, section 2.3, Table 1 (creatinine clearance below 30 mL/min): 1 mg/kg once daily for unstable angina and non-Q-wave myocardial infarction, with aspirin.',
  stemi: 'Lovenox label, section 2.2: a single 30 mg intravenous bolus plus a 1 mg/kg subcutaneous dose, then 1 mg/kg every 12 hours, with a maximum of 100 mg for the first two subcutaneous doses only.',
  stemiRenal: 'Lovenox label, section 2.3, Table 1 (creatinine clearance below 30 mL/min), under 75 years: a 30 mg single intravenous bolus plus a 1 mg/kg subcutaneous dose, then 1 mg/kg once daily. The table row does not repeat the 100 mg maximum.',
  stemi75: 'Lovenox label, section 2.4, age 75 or over: no initial intravenous bolus; 0.75 mg/kg every 12 hours, with a maximum of 75 mg for the first two doses only.',
  stemi75Renal: 'Lovenox label, section 2.3, Table 1 (creatinine clearance below 30 mL/min), age 75 or over: 1 mg/kg once daily, no initial bolus.',
  obesity: 'On obesity the label (section 8.9) says only that the safety and efficacy of prophylactic doses in obese patients (BMI >30 kg/m2) "has not been fully determined and there is no consensus for dose adjustment."',
};

export function enoxaparinDose({ weightKg, crcl, indication, regimen }) {
  num('weightKg', weightKg, { min: BOUNDS.weightKg.min, max: BOUNDS.weightKg.max }); // spec-v1762: the envelope, not a copy of it
  num('crcl', crcl, { min: 0, max: 300 });
  const renal = crcl < 30;
  const ind = String(indication);
  if (ind === 'prophylaxis') {
    return { doseMg: renal ? 30 : 40, interval: 'q24h', mgPerKg: null, renalAdjusted: renal, source: renal ? ENOX_SOURCE.prophylaxisRenal : ENOX_SOURCE.prophylaxis, labelNote: ENOX_SOURCE.obesity };
  }
  if (ind === 'treatment') {
    const reg = String(regimen);
    let mgPerKg;
    let interval;
    let source;
    if (renal) { mgPerKg = 1; interval = 'q24h'; source = ENOX_SOURCE.treatmentRenal; }
    else if (reg === 'daily') { mgPerKg = 1.5; interval = 'q24h'; source = ENOX_SOURCE.daily; }
    else { mgPerKg = 1; interval = 'q12h'; source = ENOX_SOURCE.q12; }
    return { doseMg: r1(weightKg * mgPerKg), interval, mgPerKg, renalAdjusted: renal, source };
  }
  // spec-v1632 backfill 4: the label's other adult indications. The STEMI choice carries the age
  // group, because the label's dose turns on it (section 2.4).
  if (ind === 'hip-knee') {
    return { doseMg: 30, interval: renal ? 'q24h' : 'q12h', mgPerKg: null, renalAdjusted: renal, source: renal ? ENOX_SOURCE.prophylaxisRenal : ENOX_SOURCE.hipKnee, labelNote: ENOX_SOURCE.obesity };
  }
  if (ind === 'ua-nstemi') {
    return { doseMg: r1(weightKg), interval: renal ? 'q24h' : 'q12h', mgPerKg: 1, renalAdjusted: renal, source: renal ? ENOX_SOURCE.uaRenal : ENOX_SOURCE.ua };
  }
  if (ind === 'stemi-under-75') {
    const doseMg = r1(weightKg);
    if (renal) return { doseMg, interval: 'q24h', mgPerKg: 1, bolusMg: 30, renalAdjusted: true, source: ENOX_SOURCE.stemiRenal };
    return { doseMg, interval: 'q12h', mgPerKg: 1, bolusMg: 30, firstTwoDosesMg: Math.min(doseMg, 100), firstTwoDosesMaxMg: 100, renalAdjusted: false, source: ENOX_SOURCE.stemi };
  }
  if (ind === 'stemi-75-plus') {
    if (renal) return { doseMg: r1(weightKg), interval: 'q24h', mgPerKg: 1, bolusMg: 0, renalAdjusted: true, source: ENOX_SOURCE.stemi75Renal };
    const doseMg = r1(weightKg * 0.75);
    return { doseMg, interval: 'q12h', mgPerKg: 0.75, bolusMg: 0, firstTwoDosesMg: Math.min(doseMg, 75), firstTwoDosesMaxMg: 75, renalAdjusted: false, source: ENOX_SOURCE.stemi75 };
  }
  return null;
}

// --- 3.3 oxytocin-titration — mU/min <-> mL/hr -------------------------------
// ACOG Induction of Labor. The pump runs mL/hr; the order is mU/min. Concentration
// is milliunits per mL (e.g. 30 units/500 mL = 60 mU/mL). Pure conversion, both
// directions.

export function oxytocinConvert({ milliunitsPerMl, doseMilliunitsMin, rateMlHr }) {
  num('milliunitsPerMl', milliunitsPerMl, { min: 0.001, max: 100000 });
  num('doseMilliunitsMin', doseMilliunitsMin, { min: 0, max: 100000 });
  num('rateMlHr', rateMlHr, { min: 0, max: 100000 });
  return {
    rateFromDoseMlHr: r2((doseMilliunitsMin * 60) / milliunitsPerMl),
    doseFromRateMuMin: r2((rateMlHr * milliunitsPerMl) / 60),
  };
}

// --- 3.1 norepi-equiv — norepinephrine-equivalent total vasopressor dose -----
// Kotani Y, et al. An updated "norepinephrine equivalent" score in intensive
// care as a marker of shock severity. Crit Care. 2023;27:29 (proposed standard);
// Goradia S, et al. J Crit Care. 2021;61:233-240. NEE (mcg/kg/min) is the sum of
// each agent's dose times its published factor. Each agent is entered in its
// native units (the factor carries the unit conversion): norepinephrine,
// epinephrine and dopamine in mcg/kg/min; phenylephrine in mcg/kg/min;
// vasopressin in units/min (not weight-keyed); angiotensin II in ng/kg/min.

export const NEE_FACTORS = Object.freeze({
  norepinephrine: 1,       // x mcg/kg/min
  epinephrine: 1,          // x mcg/kg/min
  dopamine: 1 / 100,       // x mcg/kg/min
  phenylephrine: 0.06,     // x mcg/kg/min
  vasopressin: 2.5,        // x units/min
  angiotensin2: 0.0025,    // x ng/kg/min
});

export function norepinephrineEquivalent(input = {}) {
  // spec-v930: default parameters fire only when the argument is ABSENT, so a blank infusion
  // field arrived as '' and threw while the same field left off entirely defaulted to 0. A drug
  // nobody entered is a drug that is not running.
  const zero = (v) => (v === null || v === undefined || (typeof v !== 'number' && String(v).trim() === '') ? 0 : v);
  const norepinephrine = zero(input.norepinephrine);
  const epinephrine = zero(input.epinephrine);
  const dopamine = zero(input.dopamine);
  const phenylephrine = zero(input.phenylephrine);
  const vasopressin = zero(input.vasopressin);
  const angiotensin2 = zero(input.angiotensin2);
  num('norepinephrine', norepinephrine, { min: 0, max: 100 });
  num('epinephrine', epinephrine, { min: 0, max: 100 });
  num('dopamine', dopamine, { min: 0, max: 100 });
  num('phenylephrine', phenylephrine, { min: 0, max: 100 });
  num('vasopressin', vasopressin, { min: 0, max: 10 });
  num('angiotensin2', angiotensin2, { min: 0, max: 1000 });
  const contributions = {
    norepinephrine: norepinephrine * NEE_FACTORS.norepinephrine,
    epinephrine: epinephrine * NEE_FACTORS.epinephrine,
    dopamine: dopamine * NEE_FACTORS.dopamine,
    phenylephrine: phenylephrine * NEE_FACTORS.phenylephrine,
    vasopressin: vasopressin * NEE_FACTORS.vasopressin,
    angiotensin2: angiotensin2 * NEE_FACTORS.angiotensin2,
  };
  const total = Object.values(contributions).reduce((a, b) => a + b, 0);
  return {
    totalNeeMcgKgMin: r2(total),
    contributions: Object.fromEntries(
      Object.entries(contributions).map(([k, v]) => [k, r2(v)]),
    ),
  };
}

// --- 4.2 peds-dose (converted) — weight-driven pediatric quick-dose panel ----
// Static-table → calculator. The same curated common-pediatric drugs the old
// reference table listed, computed to actual mg at the entered weight with the
// per-dose cap applied and a flag when the cap binds. Estimate, not an order.

export const PEDS_DOSE_PANEL = Object.freeze([
  { drug: 'Acetaminophen (PO/PR)', lowPerKg: 10, highPerKg: 15, maxSingleMg: 1000, freq: 'q4-6h', note: 'Not more than 5 doses in 24 hours (OTC label directions)' },
  { drug: 'Ibuprofen (PO)', lowPerKg: 5, highPerKg: 10, maxSingleMg: 400, freq: 'q6-8h', note: 'Avoid age <6 mo, dehydration' },
  // spec-v2007: this row's figures are per DAY, and it was capped at a 1,000 mg "per-dose max": a 30 kg child's
  // 50 mg/kg/day read "750-1000 mg divided/day (capped at per-dose max)", a third under the range it named. The
  // label (Amoxicillin capsules, DailyMed, Highlights and Table 1) gives 20 to 45 mg/kg/day over 3 months of age
  // and, from 40 kg, the adult 750 to 1,750 mg/day. AAP 2013 (Lieberthal, Pediatrics 2013;131:e964, Table 5):
  // high-dose 80 to 90 mg/kg/day for otitis media, not 80-100.
  { drug: 'Amoxicillin (PO)', lowPerKg: 20, highPerKg: 45, maxDailyMg: 1750, freq: 'per day, in divided doses every 8 to 12 hours', note: 'Label range over 3 months of age; 40 kg or more takes the adult 750 to 1,750 mg/day. High-dose for acute otitis media (AAP 2013): 80 to 90 mg/kg/day in 2 divided doses' },
  { drug: 'Dexamethasone (croup)', lowPerKg: 0.6, highPerKg: 0.6, maxSingleMg: 16, freq: 'once', note: 'Single dose PO/IM/IV' },
  { drug: 'Epinephrine IM (anaphylaxis)', lowPerKg: 0.01, highPerKg: 0.01, maxSingleMg: 0.5, freq: 'q5-15min PRN', note: '1 mg/mL concentration' },
  { drug: 'Ondansetron (PO/IV)', lowPerKg: 0.1, highPerKg: 0.15, maxSingleMg: 4, freq: 'q8h PRN', note: 'Max 4 mg/dose pediatric' },
]);

export function pedsDosePanel({ weightKg }) {
  num('weightKg', weightKg, { min: 0.3, max: 150 });
  return {
    weightKg,
    rows: PEDS_DOSE_PANEL.map((d) => {
      const cap = d.maxDailyMg ?? d.maxSingleMg;
      const low = Math.min(d.lowPerKg * weightKg, cap);
      const high = Math.min(d.highPerKg * weightKg, cap);
      return {
        drug: d.drug,
        lowMg: r2(low),
        highMg: r2(high),
        capped: d.highPerKg * weightKg > cap,
        perDay: d.maxDailyMg != null,
        freq: d.freq,
        note: d.note,
      };
    }),
  };
}

// --- 4.1 anticoag-reversal (converted) — weight/INR-driven reversal dose -----
// Static-table → calculator. Neurocritical Care Society / SCCM (Frontera 2016) +
// agent labels. 4F-PCC by INR band (Kcentra label: dosing weight capped at
// 100 kg; INR 2-<4 = 25 u/kg max 2500, 4-6 = 35 u/kg max 3500, >6 = 50 u/kg max
// 5000), idarucizumab fixed 5 g, andexanet (withdrawn from U.S. sale December 2025), protamine
// 1 mg/100 units (max 50 mg single dose). Estimate, not an order.

export function anticoagReversalDose({ weightKg, inr, agent }) {
  num('weightKg', weightKg, { min: BOUNDS.weightKg.min, max: BOUNDS.weightKg.max }); // spec-v1762: the envelope, not a copy of it
  const a = String(agent);
  // spec-v1155: the INR is read ONLY on the warfarin path, where it chooses the
  // 4F-PCC band (25, 35 or 50 units/kg). It was required of every agent, and a
  // blank one reaching the warfarin path as 0 produced "INR <2: 4F-PCC dosing not
  // defined by the label band" about a coagulation study nobody had run. Required
  // where it decides and optional where it is not read (rule 25).
  const inrStated = inr !== null && inr !== undefined && inr !== '' && Number.isFinite(Number(inr));
  if (a === 'warfarin' && !inrStated) {
    throw new RangeError('enter the INR: the 4F-PCC dose band is chosen by it (25, 35 or 50 units/kg), and a blank one is not an INR of zero');
  }
  // spec-v1801: the CEILING came from the envelope and the floor was 0, so an INR of 0.25 -- below
  // anything a coagulometer reports -- was reversed. Both edges are the envelope's.
  if (inrStated) num('inr', inr, { min: BOUNDS.inr.min, max: BOUNDS.inr.max }); // spec-v1765: the envelope, not a narrower copy
  const dosingW = Math.min(weightKg, 100);
  if (a === 'warfarin') {
    if (inr < 2) return { agent: a, product: '4F-PCC (Kcentra or Balfaxar)', units: null, note: 'INR <2: 4F-PCC dosing not defined by the label band; reassess indication.' };
    let unitsPerKg;
    let maxUnits;
    if (inr < 4) { unitsPerKg = 25; maxUnits = 2500; }
    else if (inr <= 6) { unitsPerKg = 35; maxUnits = 3500; }
    else { unitsPerKg = 50; maxUnits = 5000; }
    return {
      agent: a,
      product: '4F-PCC (Kcentra or Balfaxar)',
      units: Math.min(Math.round(unitsPerKg * dosingW), maxUnits),
      unitsPerKg,
      // spec-v1641 row 11: CHEST 2012 recommends 5 to 10 mg by slow IV injection; the 4F-PCC labels say to give
      // vitamin K concurrently and state no dose.
      adjunct: 'Vitamin K 5 to 10 mg by slow IV injection (CHEST 2012); the 4F-PCC labels say to give it concurrently and state no dose',
      capped: weightKg > 100,
      // spec-v1634 backfill 3: both labels re-read on DailyMed October 11, 2026 (Kcentra version 13, Balfaxar
      // version 4). The dose table is the same; the indications are not.
      labelNote: 'Kcentra and Balfaxar print the same dose table. Kcentra is indicated for acute major bleeding or an urgent surgery or invasive procedure; Balfaxar only for an urgent surgery or invasive procedure. Both labels say repeat dosing has not been established and "is not recommended".',
    };
  }
  if (a === 'dabigatran') {
    return { agent: a, product: 'Idarucizumab', doseG: 5, note: 'Fixed 5 g IV (two 2.5 g vials); hemodialysis as adjunct.' };
  }
  if (a === 'apixaban-rivaroxaban') {
    // spec-v1641 rows 3-4 / spec-v1634 backfills 1-2 (October 10, 2026, on reading the FDA safety communication of
    // December 18, 2025): andexanet is no longer made for or sold in the United States, and FDA considers its risks
    // to outweigh its benefits. The tile still offered it. The fallback "4F-PCC 50 units/kg" had no readable source
    // (neither 4F-PCC label has a factor Xa inhibitor indication; the guideline is paywalled), so the figure is
    // removed, as the spec directs, until it is re-read in a named guideline.
    return {
      agent: a,
      product: 'No reversal agent for apixaban or rivaroxaban is currently sold in the U.S.',
      andexanetWithdrawn: true,
      note: 'Andexanet alfa (Andexxa): the FDA safety communication of December 18, 2025 says FDA "considers the risks of the product to outweigh its benefits" and that it would no longer be manufactured for or sold in the U.S. after December 22, 2025. A label still listed online is not availability. For the record, its labeled regimens were 400 mg then 4 mg/min for 120 min, or 800 mg then 8 mg/min for 120 min. 4F-PCC is used off-label for factor Xa inhibitor bleeding under guidelines; neither 4F-PCC label (Kcentra, Balfaxar) carries that indication or a dose for it. Follow your hospital protocol and pharmacy.',
    };
  }
  return null;
}

// Protamine reversal of heparin (UFH): 1 mg per 100 units, single-dose max 50 mg.
//
// spec-v1634 backfill 5, on re-reading two sources October 11, 2026:
//   - The protamine sulfate label (Fresenius Kabi, set id c76876da-..., version 1): each mg "neutralizes not less
//     than 100 USP Heparin Units"; "very slow intravenous injection over a 10-minute period in doses not to
//     exceed 50 mg"; given 30 minutes after the heparin, "one-half the usual dose may be sufficient". It applies
//     to every patient and is always printed.
//   - CHEST 2012, Monagle, Table 4, which is in the NEONATES AND CHILDREN guideline and counts the heparin
//     received in the previous 2 hours: under 30 min 1.0 mg per 100 units; 30-60, 0.5-0.75; 60-120, 0.375-0.5;
//     over 120, 0.25-0.375; maximum 50 mg; a 10 mg/mL solution no faster than 5 mg/min. It is shown only when the
//     time is entered, and labeled pediatric. Exactly 60 minutes is printed in two rows, so both are given.
// [upper minute of the row, low mg per 100 units, high, the row as printed]
const PROTAMINE_PEDS_ROWS = [[29.999, 1, 1, 'under 30 minutes'], [60, 0.5, 0.75, '30 to 60 minutes'], [120, 0.375, 0.5, '60 to 120 minutes'], [Infinity, 0.25, 0.375, 'over 120 minutes']];
export const PROTAMINE_LABEL_NOTE = 'Protamine label: each mg neutralizes not less than 100 USP heparin units; give by very slow IV injection over 10 minutes, in doses not to exceed 50 mg. Heparin clears quickly, so the dose needed falls with time: 30 minutes after an IV heparin dose, "one-half the usual dose may be sufficient".';
export function protamineDose({ heparinUnits, minutesSince }) {
  num('heparinUnits', heparinUnits, { min: 0, max: 1000000 });
  const raw = heparinUnits / 100;
  const out = { protamineMg: r1(Math.min(raw, 50)), capped: raw > 50, labelNote: PROTAMINE_LABEL_NOTE };
  if (minutesSince === null || minutesSince === undefined || minutesSince === '') return out;
  num('minutesSince', minutesSince, { min: 0, max: 1440 });
  const m = Number(minutesSince);
  const rows = m === 60 ? [PROTAMINE_PEDS_ROWS[1], PROTAMINE_PEDS_ROWS[2]] : [PROTAMINE_PEDS_ROWS.find((r) => m <= r[0])];
  const low = Math.min(...rows.map((r) => r[1])); const high = Math.max(...rows.map((r) => r[2]));
  return {
    ...out,
    pediatric: {
      row: rows.map((r) => r[3]).join(' and '),
      onBoundary: rows.length > 1,
      lowMg: r1(Math.min(raw * low, 50)),
      highMg: r1(Math.min(raw * high, 50)),
      perHundredUnits: low === high ? `${low}` : `${low} to ${high}`,
      note: 'CHEST 2012 table for neonates and children, counting the heparin received in the previous 2 hours: maximum 50 mg; a 10 mg/mL solution no faster than 5 mg/min. It is a pediatric table and is not a label dose.',
    },
  };
}

// --- spec-v65 §2.1 o2-cylinder-duration — oxygen cylinder time-to-empty ------
// Usable volume = (gauge psi - safe residual psi) x cylinder factor (L/psi);
// minutes to residual = usable volume / flow. Cylinder factors are physical
// constants of the cylinder geometry (Egan's Fundamentals of Respiratory Care,
// 12th ed.), not a derived clinical constant -- utility-class arithmetic, the
// respiratory-safety analog of infusion-time-remaining (which is liquid IV-bag
// arithmetic). Every denominator is guarded; a gauge at or below the residual
// yields a zero usable volume and an explicit flag rather than a negative
// duration.
export const O2_CYLINDER_FACTORS = Object.freeze({
  D: 0.16, E: 0.28, M: 1.56, G: 2.41, H: 3.14,
});

export function o2CylinderDuration({
  factorLPsi, gaugePsi, flowLpm, residualPsi = 200, targetMinutes = 0,
}) {
  num('factorLPsi', factorLPsi, { min: 0.001, max: 100 });
  num('gaugePsi', gaugePsi, { min: 0, max: 10000 });
  num('flowLpm', flowLpm, { min: 0, max: 100 });
  num('residualPsi', residualPsi, { min: 0, max: 10000 });
  num('targetMinutes', targetMinutes, { min: 0, max: 100000 });
  const usableVolumeL = Math.max(0, (gaugePsi - residualPsi) * factorLPsi);
  const atOrBelowResidual = gaugePsi <= residualPsi;
  const minutesRemaining = flowLpm > 0 ? Math.floor(usableVolumeL / flowLpm) : null;
  const maxFlowLpm = targetMinutes > 0 ? usableVolumeL / targetMinutes : null;
  return {
    usableVolumeL: r1(usableVolumeL),
    minutesRemaining,
    atOrBelowResidual,
    maxFlowLpm: maxFlowLpm == null ? null : r2(maxFlowLpm),
  };
}

// --- spec-v65 §2.2 minute-ventilation — V̇E & target-PaCO2 rate adjustment ----
// V̇E = respiratory rate x tidal volume (Marino, The ICU Book, 4th ed.). When
// ideal body weight is given, alveolar ventilation subtracts anatomic dead space
// (~2.2 mL/kg IBW; West, Respiratory Physiology). Since PaCO2 is proportional to
// 1 / alveolar ventilation at a fixed CO2 production, the rate that reaches a
// target PaCO2 at the current tidal volume scales with the current/target PaCO2
// ratio: requiredRate = RR x (currentPaCO2 / targetPaCO2). Physiology/utility-
// class. Zero respiratory rate or zero target PaCO2 returns null for the rate
// adjustment rather than dividing by zero.
export function minuteVentilation({
  respiratoryRate, tidalVolumeMl, ibwKg = 0, currentPaco2 = 0, targetPaco2 = 0,
}) {
  num('respiratoryRate', respiratoryRate, { min: 0, max: 80 });
  num('tidalVolumeMl', tidalVolumeMl, { min: 0, max: 3000 });
  num('the ideal body weight', ibwKg, { min: 0, max: 250, computed: true });
  num('currentPaco2', currentPaco2, { min: 0, max: 300 });
  num('targetPaco2', targetPaco2, { min: 0, max: 300 });
  // spec-v1753: an envelope lib/bounds.js already declares; the tool refused ten times the ceiling but answered just past it.
  if (currentPaco2 > 0) { const b = boundsAdvisory('paCO2', currentPaco2); if (b) throw new RangeError(b); }
  // spec-v1760: a value below the floor lib/bounds.js declares answered; no finder had driven a floor.
  // A 0 keeps its meaning (the page passes 0 for a blank rate or ideal body weight); only a positive value is checked.
  { const f = (respiratoryRate > 0 ? boundsAdvisory('rr', respiratoryRate) : null) || (ibwKg > 0 ? boundsAdvisory('weightKg', ibwKg) : null); if (f) throw new RangeError(f); }
  const minuteVentilationLMin = (respiratoryRate * tidalVolumeMl) / 1000;
  let alveolarVentilationLMin = null;
  if (ibwKg > 0) {
    const effectiveVt = Math.max(0, tidalVolumeMl - (2.2 * ibwKg));
    alveolarVentilationLMin = (respiratoryRate * effectiveVt) / 1000;
  }
  const requiredRate = (currentPaco2 > 0 && targetPaco2 > 0 && respiratoryRate > 0)
    ? respiratoryRate * (currentPaco2 / targetPaco2)
    : null;
  return {
    minuteVentilationLMin: r2(minuteVentilationLMin),
    alveolarVentilationLMin: alveolarVentilationLMin == null ? null : r2(alveolarVentilationLMin),
    requiredRate: requiredRate == null ? null : r1(requiredRate),
  };
}

// --- spec-v65 §2.3 cerebral-perfusion-pressure — CPP = MAP - ICP -------------
// Carney N, et al. Guidelines for the Management of Severe Traumatic Brain
// Injury, 4th ed. Neurosurgery 2017;80(1):6-15. CPP = MAP - ICP; recommended
// target band 60-70 mmHg. MAP is taken directly when measured, else computed
// from SBP/DBP by the same ((2*DBP)+SBP)/3 formula as the `map` tile. A negative
// CPP (ICP > MAP) is reported with an explicit critical-low flag, never hidden.
export function cerebralPerfusionPressure({ map = 0, sbp = 0, dbp = 0, icp }) {
  num('map', map, { min: 0, max: 300 });
  num('sbp', sbp, { min: 0, max: BOUNDS.sbp.max }); // spec-v1766: the envelope, not a narrower copy
  num('dbp', dbp, { min: 0, max: BOUNDS.dbp.max }); // spec-v1766: the envelope, not a narrower copy
  num('icp', icp, { min: 0, max: 200 });
  // spec-v1758: an envelope lib/bounds.js already declares; the field was blank in the worked example, so no finder had driven it.
  // A dbp of 0 is the blank default (the view passes 0 for an empty field).
  { const f = dbp !== 0 ? boundsAdvisory('dbp', dbp) : null; if (f) throw new RangeError(f); }
  // spec-v1760: a value below the floor lib/bounds.js declares answered; no finder had driven a floor.
  // A 0 systolic is the blank default; only the floor is checked here; the ceiling is the num() limit above.
  { const f = sbp > 0 && sbp <= 300 ? boundsAdvisory('sbp', sbp) : null; if (f) throw new RangeError(f); }
  let mapVal = map > 0 ? map : null;
  if (mapVal == null && sbp > 0 && dbp > 0) mapVal = ((2 * dbp) + sbp) / 3;
  if (mapVal == null) return null;
  const cpp = mapVal - icp;
  let band;
  if (cpp < 60) band = 'Below the 60-70 mmHg target: cerebral ischemia risk -- raise MAP or lower ICP.';
  else if (cpp <= 70) band = '60-70 mmHg: recommended Brain Trauma Foundation 2017 target band.';
  else band = 'Above the 60-70 mmHg target: caution maintaining with aggressive fluids/pressors (ARDS risk).';
  return {
    map: r1(mapVal),
    cpp: r1(cpp),
    band,
    critical: cpp < 60,
    negative: cpp < 0,
  };
}
