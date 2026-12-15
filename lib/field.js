// Field-Medicine pure functions per spec-v3 section 5.1.
//
// spec-v59 §2.4: r2/r3/num now come from lib/num.js (single source of truth);
// the local copies are deleted. num.js's num() defaults min to -Infinity rather
// than 0, but every call site in this file passes an explicit { min }, so no
// result moves (spec-v59 §6 byte-identical requirement).

import { r2, r3, num } from './num.js';
import { boundsAdvisory } from './bounds.js';

// ---- Utility 64: Pediatric weight-to-dose ------------------------------
// Returns a per-medication standard dose in mg or units. Doses come from
// FDA labeling and standard prehospital pediatric resuscitation literature.
// Caller is expected to apply local protocol; this is math only.
export const PEDS_DOSE_RECIPES = {
  // dose: per-kg amount (mg/kg unless units says otherwise). cap: max single dose. units: 'mg'|'units'.
  'epinephrine-iv-io':       { label: 'Epinephrine 0.01 mg/kg IV/IO',           perKg: 0.01,  cap: 1,     units: 'mg' },
  'epinephrine-im-anaphyl':  { label: 'Epinephrine 0.01 mg/kg IM (anaphylaxis)',perKg: 0.01,  cap: 0.3,   units: 'mg' },
  'atropine':                { label: 'Atropine 0.02 mg/kg (min 0.1 mg)',       perKg: 0.02,  cap: 0.5,   units: 'mg', min: 0.1 },
  'amiodarone':              { label: 'Amiodarone 5 mg/kg IV/IO bolus',         perKg: 5,     cap: 300,   units: 'mg' },
  'naloxone':                { label: 'Naloxone 0.1 mg/kg IV/IM/IN',            perKg: 0.1,   cap: 2,     units: 'mg' },
  'dextrose-d10':            { label: 'Dextrose 0.5 g/kg as D10 (5 mL/kg)',     perKg: 5,     cap: null,  units: 'mL of D10' },
  'fluid-bolus-ns':          { label: 'Normal saline bolus 20 mL/kg',           perKg: 20,    cap: null,  units: 'mL' },
};

export function pedsDose({ weightKg, recipe }) {
  num('weightKg', weightKg, { min: 0.1, max: 250 });
  // spec-v1760: a value below the floor lib/bounds.js declares answered; no finder had driven a floor.
  { const f = boundsAdvisory('weightKg', weightKg); if (f) throw new RangeError(f); }
  const r = PEDS_DOSE_RECIPES[recipe];
  if (!r) throw new TypeError(`unknown recipe: ${recipe}`);
  let dose = weightKg * r.perKg;
  if (r.min != null && dose < r.min) dose = r.min;
  if (r.cap != null && dose > r.cap) dose = r.cap;
  return { dose: r3(dose), units: r.units, label: r.label, capped: r.cap != null && weightKg * r.perKg > r.cap };
}

// ---- Utility 67: Defibrillation energy ---------------------------------
// defibEnergy removed in spec-v29 wave 29-2 (Group I): "defib" was a
// 1-J/kg lookup, not a calculation.

// ---- Utility 68: Cincinnati Prehospital Stroke Scale -------------------
// Three signs, each scored as 0 normal or 1 abnormal. Any one positive sign
// is considered a positive screen.
export function cincinnatiStroke({ facialDroop, armDrift, abnormalSpeech }) {
  for (const [k, v] of Object.entries({ facialDroop, armDrift, abnormalSpeech })) num(k, v, { min: 0, max: 1 });
  const total = facialDroop + armDrift + abnormalSpeech;
  return { total, positive: total > 0, signs: { facialDroop, armDrift, abnormalSpeech } };
}

// ---- Utility 69: FAST and BE-FAST --------------------------------------
// Boolean inputs. Any positive checkbox flips `positive` true. The BE-FAST
// extension is just two extra signs.
export function fast(answers, { extended = false } = {}) {
  const items = ['face', 'arms', 'speech'];
  if (extended) items.unshift('balance', 'eyes');
  const positive = items.some((k) => Boolean(answers[k]));
  return { positive, items, scored: Object.fromEntries(items.map((k) => [k, Boolean(answers[k])])) };
}

// ---- NEXUS low-risk cervical-spine criteria (Hoffman JR et al. NEJM 2000) ----
// Cervical-spine imaging is NOT required when ALL FIVE low-risk criteria are
// met. Each input is true when the reassuring (low-risk) finding is present
// (no posterior midline tenderness, no intoxication, normal alertness, no focal
// neurologic deficit, no painful distracting injury). Extracted verbatim from
// the group-i renderer so the browser tile and the MCP surface share one compute;
// the returned `band` is the exact string the renderer displays. This reports the
// rule's result, not an imaging order.
export function nexusCspine({ noTenderness, noIntoxication, normalAlertness, noFocalDeficit, noDistractingInjury } = {}) {
  const met = {
    noTenderness: Boolean(noTenderness),
    noIntoxication: Boolean(noIntoxication),
    normalAlertness: Boolean(normalAlertness),
    noFocalDeficit: Boolean(noFocalDeficit),
    noDistractingInjury: Boolean(noDistractingInjury),
  };
  const criteriaMet = Object.values(met).filter(Boolean).length;
  const allLowRiskMet = criteriaMet === 5;
  return {
    criteriaMet,
    criteriaTotal: 5,
    allLowRiskMet,
    imagingRequired: !allLowRiskMet,
    met,
    band: allLowRiskMet
      ? 'NEXUS: cervical spine imaging NOT required'
      : 'NEXUS: imaging IS required (one or more criteria not met)',
  };
}

// ---- Utility 70: National Field Triage Guideline (2021) -----------------
// spec-v2022: rewritten from the 2011 CDC steps to the 2021 guideline's Red and Yellow criteria (Newgard 2022,
// J Trauma Acute Care Surg 93(2):e49, PMID 35475939, Red/Yellow criteria figure). The 2011 set under-triaged:
// an adult fall of 10-20 ft and a rider thrown at under 20 mph met nothing, and "GCS <= 13" is not the 2021
// "unable to follow commands". The first group that triggers decides the destination.
export const FIELD_TRIAGE_STEPS = {
  1: ['cannot-follow-commands', 'rr-lt-10-or-gt-29-or-respiratory-distress', 'spo2-lt-90-room-air',
      'sbp-age-0-9', 'sbp-age-10-64', 'sbp-age-65-plus'],
  2: ['penetrating-head-neck-torso', 'open-or-depressed-skull', 'paralysis', 'chest-wall-instability',
      'pelvic-fracture-suspected', 'long-bone-fractures-multi', 'crushed-degloved',
      'amputation-proximal-wrist-ankle', 'active-bleeding-tourniquet-packing'],
  3: ['mvc-high-risk', 'rider-separated-significant-impact', 'ped-bicyclist-thrown-run-over-impact', 'fall-gt-10-ft'],
  4: ['low-level-fall-head-impact', 'anticoagulant-use', 'child-abuse-suspected', 'special-healthcare-needs',
      'pregnancy-gt-20wk', 'burns', 'pediatric'],
};
export function fieldTriage(answers) {
  const a = answers && typeof answers === 'object' ? answers : {};
  const has = (ids) => ids.some((id) => Boolean(a[id]));
  const S = FIELD_TRIAGE_STEPS;
  if (has(S[1])) return { destination: 'Highest-level trauma center available', step: 1, reason: 'Red criterion (mental status or vital signs): high risk for serious injury.' };
  if (has(S[2])) return { destination: 'Highest-level trauma center available', step: 2, reason: 'Red criterion (injury pattern): high risk for serious injury.' };
  if (has(S[3])) return { destination: 'Trauma center (need not be the highest level)', step: 3, reason: 'Yellow criterion (mechanism): moderate risk for serious injury.' };
  if (has(S[4])) return { destination: 'Trauma center if concerned (EMS judgment)', step: 4, reason: 'Yellow criterion (EMS judgment): weigh the risk factor; if concerned, take to a trauma center.' };
  return { destination: 'No red or yellow criterion: closest appropriate facility per local protocol', step: 0, reason: 'No triage criteria met.' };
}

// ---- Utility 71: START adult triage ------------------------------------
// Inputs are sequenced answers per the START algorithm.
export function startTriage({ canWalk, isBreathing, breathsAfterReposition, respiratoryRate, hasRadialPulseAndCapRefillUnder2s, followsCommands }) {
  // spec-v1758: an envelope lib/bounds.js already declares; the field was blank in the worked example, so no finder had driven it.
  // Ceiling only: the page reads a blank rate as 0, and apnea is entered through the breathing question, so the 3/min floor would refuse a blank.
  { const n = Number(respiratoryRate); if (respiratoryRate != null && String(respiratoryRate).trim() !== '' && n > 80) throw new RangeError(boundsAdvisory('rr', n)); }
  if (canWalk) return { category: 'Minor (green)', reason: 'Patient can walk.' };
  if (!isBreathing) {
    if (breathsAfterReposition === false) return { category: 'Expectant (black)', reason: 'No breathing after airway repositioning.' };
    if (breathsAfterReposition === true) return { category: 'Immediate (red)', reason: 'Breathing only after airway repositioning.' };
    // spec-v2022: START (CHEMM algorithm chart) tags Expectant only after the airway is positioned and apnea
    // persists. With the repositioning unanswered this said "Expectant (black): Not breathing."
    throw new TypeError('Not breathing: position the airway, then answer whether breathing returned.');
  }
  // spec-v2022: a blank rate read as 0 on the page, which is under 30, so a breathing patient went on to Delayed.
  if (respiratoryRate == null || String(respiratoryRate).trim() === '') throw new TypeError('Enter the respiratory rate (breaths/min).');
  num('respiratoryRate', respiratoryRate, { min: 0 });
  if (respiratoryRate > 30) return { category: 'Immediate (red)', reason: 'Respiratory rate > 30.' };
  if (!hasRadialPulseAndCapRefillUnder2s) return { category: 'Immediate (red)', reason: 'Absent radial pulse or capillary refill > 2s.' };
  if (!followsCommands) return { category: 'Immediate (red)', reason: 'Cannot follow simple commands.' };
  return { category: 'Delayed (yellow)', reason: 'Walking-no, breathing yes, RR <= 30, perfusion intact, follows commands.' };
}

// ---- Utility 72: JumpSTART pediatric triage (ages 1-8) -----------------
export function jumpStartTriage({ canWalk, isBreathing, breathsAfterRescue, respiratoryRate, palpablePulse, avpuAppropriate }) {
  // spec-v1758: an envelope lib/bounds.js already declares; the field was blank in the worked example, so no finder had driven it.
  // Ceiling only: the page reads a blank rate as 0, and apnea is entered through the breathing question, so the 3/min floor would refuse a blank.
  { const n = Number(respiratoryRate); if (respiratoryRate != null && String(respiratoryRate).trim() !== '' && n > 80) throw new RangeError(boundsAdvisory('rr', n)); }
  if (canWalk) return { category: 'Minor (green)', reason: 'Child can walk.' };
  if (!isBreathing) {
    // spec-v2022: JumpSTART (CHEMM algorithm chart): position the airway; still apneic, check a pulse; no pulse is
    // Expectant; with a pulse give 5 rescue breaths; apnea is Expectant, breathing is Immediate. Unanswered, this
    // had said "Expectant (black): Apnea persists after 5 rescue breaths" for breaths nobody had given.
    if (breathsAfterRescue === true) return { category: 'Immediate (red)', reason: 'Breathing returned after airway positioning or 5 rescue breaths.' };
    if (breathsAfterRescue === false) return { category: 'Expectant (black)', reason: 'Apnea persists after airway positioning (and 5 rescue breaths if a pulse is felt).' };
    throw new TypeError('Not breathing: position the airway; if still apneic and a pulse is felt, give 5 rescue breaths. Then answer whether breathing returned.');
  }
  // spec-v2022: a blank rate read as 0 on the page, which is under 15, so it tagged Immediate from an empty field.
  if (respiratoryRate == null || String(respiratoryRate).trim() === '') throw new TypeError('Enter the respiratory rate (breaths/min).');
  num('respiratoryRate', respiratoryRate, { min: 0 });
  if (respiratoryRate < 15 || respiratoryRate > 45) return { category: 'Immediate (red)', reason: 'Respiratory rate outside 15-45.' };
  if (!palpablePulse) return { category: 'Immediate (red)', reason: 'No palpable peripheral pulse.' };
  if (!avpuAppropriate) return { category: 'Immediate (red)', reason: 'AVPU inappropriate (P inappropriate or U).' };
  return { category: 'Delayed (yellow)', reason: 'Breathing, RR 15-45, pulse present, AVPU appropriate.' };
}

// ---- Utility 73: Burn surface area -------------------------------------
// Rule of Nines: standard adult percentages.
export const RULE_OF_NINES_ADULT = {
  head:                    9,
  'arm-left':              9,
  'arm-right':             9,
  'leg-left':              18,
  'leg-right':             18,
  'trunk-anterior':        18,
  'trunk-posterior':       18,
  perineum:                1,
};
export function ruleOfNines(selected) {
  let total = 0;
  for (const [k, v] of Object.entries(RULE_OF_NINES_ADULT)) {
    if (selected && selected[k]) total += v;
  }
  return { tbsa: Math.min(100, total) };
}

// Lund-Browder: takes a map of region -> percent affected (caller has
// already adjusted by age via the chart). Sums the entered percentages.
export function lundBrowder(percents) {
  let total = 0;
  for (const v of Object.values(percents || {})) {
    if (typeof v === 'number' && Number.isFinite(v) && v > 0) total += v;
  }
  return { tbsa: r2(Math.min(100, total)) };
}

// ---- Utility 74: Burn fluid resuscitation ------------------------------
// Parkland: 4 mL/kg/% over 24h, half in first 8h. Modified Brooke: 2 mL/kg/%.
// hoursSinceInjury optional; if given, computes remaining-in-first-8h.
export function burnFluid({ weightKg, tbsaPercent, hoursSinceInjury }) {
  num('weightKg', weightKg, { min: 0.1, max: 400 });
  // spec-v1760: a value below the floor lib/bounds.js declares answered; no finder had driven a floor.
  { const f = boundsAdvisory('weightKg', weightKg); if (f) throw new RangeError(f); }
  num('tbsaPercent', tbsaPercent, { min: 0, max: 100 });
  const parkland24 = 4 * weightKg * tbsaPercent;
  const brooke24 = 2 * weightKg * tbsaPercent;
  const out = {
    parkland: { total24h: r2(parkland24), first8h: r2(parkland24 / 2), remaining16h: r2(parkland24 / 2) },
    brooke:   { total24h: r2(brooke24),   first8h: r2(brooke24 / 2),   remaining16h: r2(brooke24 / 2) },
  };
  if (Number.isFinite(hoursSinceInjury) && hoursSinceInjury >= 0 && hoursSinceInjury < 8) {
    const remaining = 8 - hoursSinceInjury;
    out.parkland.remainingInFirst8h = r2((parkland24 / 2) * (remaining / 8));
    out.brooke.remainingInFirst8h   = r2((brooke24   / 2) * (remaining / 8));
    out.parkland.ratePerHourRemainingFirst8h = r2(out.parkland.remainingInFirst8h / remaining);
    out.brooke.ratePerHourRemainingFirst8h   = r2(out.brooke.remainingInFirst8h   / remaining);
  }
  return out;
}

// ---- Utility 80: Naloxone dosing ---------------------------------------
// Returns the standard initial dose, redose interval, and notes by patient
// size and route. Doses come from FDA labeling; CDC opioid overdose guidance
// recommends repeating until response or max escalation.
export function naloxoneDose({ population, route, weightKg }) {
  // spec-v1758: an envelope lib/bounds.js already declares; the field was blank in the worked example, so no finder had driven it.
  { const f = weightKg == null || String(weightKg).trim() === '' ? null : boundsAdvisory('weightKg', Number(weightKg)); if (f) throw new RangeError(f); }
  const r = (s) => s;
  if (population === 'adult') {
    const m = {
      iv:  { initial: '0.4-2 mg IV', redose: 'Repeat q2-3 min as needed; titrate to adequate respirations.', max: 'Higher doses (10 mg) may be required with synthetic opioids; if no response after 10 mg, reconsider diagnosis.' },
      im:  { initial: '0.4-2 mg IM', redose: 'Repeat q2-3 min as needed.', max: 'Higher doses with synthetic opioids per CDC guidance.' },
      in:  { initial: '4 mg intranasal (1 spray each nostril)', redose: 'Repeat q2-3 min until response; alternate nostrils.', max: 'No fixed maximum; titrate to respirations.' },
      sc:  { initial: '0.4-2 mg SC', redose: 'Repeat q2-3 min as needed.', max: 'Less reliable absorption; prefer IV/IM/IN.' },
    };
    if (!m[route]) throw new TypeError(`unknown route: ${route}`);
    return { population, route, dose: m[route].initial, redose: m[route].redose, max: m[route].max };
  }
  if (population === 'pediatric') {
    num('weightKg', weightKg, { min: 1, max: 80 });
    const perKg = 0.1;
    const cap = 2;
    const computed = Math.min(weightKg * perKg, cap);
    return {
      population, route, weightKg,
      dose: `${r3(computed)} mg ${route.toUpperCase()} (0.1 mg/kg, max ${cap} mg adult dose)`,
      redose: 'Repeat q2-3 min as needed.',
      max: 'Higher cumulative doses may be required with synthetic opioids.',
    };
  }
  throw new TypeError(`unknown population: ${population}`);
}

// ---- Utility 81: EMS documentation checklist ---------------------------
// bank: parsed contents of data/workflow/ems-runtypes.json.
export function selectEmsChecklist(bank, runTypeId) {
  const rt = (bank.runTypes || []).find((r) => r.id === runTypeId);
  if (!rt) return null;
  return { id: rt.id, name: rt.name, items: rt.items.slice() };
}

// ---- Utility 77: Pediatric ETT size ------------------------------------
// Cuffed: age/4 + 3.5. Uncuffed: age/4 + 4. Depth: 3 * tube size cm.
// spec-v2010: the age formulas start at age 2. Under 2 the AHA PALS guideline
// (Kleinman ME, et al. Circulation 2010;122:S876, "Endotracheal Tube Size")
// gives fixed sizes: uncuffed 3.5 mm under 1 year and 4.0 mm from 1 to 2;
// cuffed 3.0 mm under 1 year and 3.5 mm from 1 to 2. The formula answered a
// newborn with a 4.0 mm uncuffed tube.
export function pediatricEtt({ ageYears, cuffed }) {
  num('ageYears', ageYears, { min: 0, max: 18 });
  const sizeMm = ageYears < 1 ? (cuffed ? 3.0 : 3.5)
    : ageYears < 2 ? (cuffed ? 3.5 : 4.0)
      : (ageYears / 4) + (cuffed ? 3.5 : 4);
  const depthCm = sizeMm * 3;
  return { sizeMm: r2(sizeMm), depthCm: r2(depthCm), cuffed: !!cuffed };
}
