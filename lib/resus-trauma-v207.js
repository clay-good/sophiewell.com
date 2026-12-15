// spec-v207: resuscitation, cardiac-arrest & trauma-death prognosis instruments
// (Frontline & Bedside Decision Instruments program, spec-v204 §1.1). Every id
// was verified absent by a direct scan of app.js first (spec-v85 §6.2). None
// duplicates a live tile; v207 runs no AI and makes no runtime network call.
// These prognosticate and stratify — they are NOT a termination, rapid-response,
// transfusion, or care-limitation order (spec-v11 §5.3). Shipped one tile at a
// time per an active /goal.
//
//   torRule    - Termination-of-Resuscitation rule (BLS and ALS)
//   rems       - Rapid Emergency Medicine Score
//   cartScore  - Cardiac Arrest Risk Triage (CART) score
//   cahpScore  - Cardiac Arrest Hospital Prognosis (CAHP) score
//   crash2     - CRASH-2 prognostic model (death in traumatic bleeding)
//
// CRITERIA / POINT WEIGHTS RE-FETCHED, NEVER RECALLED (spec-v97), each
// cross-verified across >= 2 independent open sources at implementation:
//   - TOR rules (Morrison LJ, et al, N Engl J Med 2006;355(5):478-487 for BLS;
//     Resuscitation 2007;74(2):266-275 for ALS): the BLS rule allows terminating
//     resuscitation when ALL THREE are true — arrest not witnessed by EMS, no
//     ROSC before transport, and no shock delivered (specificity ~90%, PPV for
//     death ~99.5%). The ALS rule adds two — arrest not witnessed by ANYONE
//     (bystander or EMS) and no bystander CPR — so all FIVE positive facts must
//     be absent (100% specificity for death in the derivation). Non-traumatic
//     adult OHCA only.

import { num, gradeFault, r1, edgePct } from './num.js';
import { BOUNDS, boundsAdvisory } from './bounds.js';

function bool(v) { return v === true || v === 1 || v === '1' || v === 'true' || v === 'on' || v === 'yes'; }
function numIn(v, lo, hi) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < lo || n > hi) return null;
  return n;
}

// --- 2.3 Termination-of-Resuscitation rule ----------------------------------
const TOR_NOTE = 'Termination-of-Resuscitation rules (Morrison LJ, et al, N Engl J Med 2006;355(5):478-487 for BLS; Resuscitation 2007;74(2):266-275 for ALS): field decision support for non-traumatic adult out-of-hospital cardiac arrest. BLS TOR may be considered when the arrest was not witnessed by EMS, there was no ROSC before transport, and no shock was delivered (specificity ≈ 90%, PPV for death ≈ 99.5%). ALS TOR adds two more — not witnessed by anyone and no bystander CPR (100% specificity for death in the derivation). Decision support for a field crew — never a mandate to stop and never a disposition order.';

export function torRule(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const rule = o.rule === 'als' ? 'als' : o.rule === 'bls' ? 'bls' : null;
  if (rule === null) {
    return { valid: false, message: 'Select the rule (BLS or ALS) and set the arrest facts.' };
  }
  // Positive facts (what happened); TOR requires each to be ABSENT.
  // spec-v2026: each fact was a checkbox read as "no" when unticked, so the page opened -- and the worked example
  // read -- "all criteria met; termination of resuscitation may be considered" from a form nobody had filled in.
  // Each fact is now a yes/no answer, and a fact left unanswered is asked for, never assumed absent.
  const yn = (v) => (bool(v) ? true : (v === false || v === 0 || v === '0' || v === 'false' || v === 'no' || v === 'off') ? false : null);
  const facts = [
    ['arrest witnessed by EMS', yn(o.emsWitnessed)],
    ['ROSC before transport', yn(o.rosc)],
    ['shock delivered', yn(o.shock)],
  ];
  if (rule === 'als') {
    facts.push(['arrest witnessed by a bystander', yn(o.bystanderWitnessed)]);
    facts.push(['bystander CPR provided', yn(o.bystanderCpr)]);
  }
  const unanswered = facts.filter((f) => f[1] === null).map((f) => f[0]);
  if (unanswered.length) {
    return { valid: false, message: `Choose yes or no for each fact the ${rule.toUpperCase()} rule needs: ${unanswered.join('; ')}.` };
  }
  const present = facts.filter((f) => f[1]).map((f) => f[0]);
  const met = present.length === 0;
  return {
    valid: true,
    met,
    abnormal: met,
    bandLabel: rule.toUpperCase() + (met ? ' TOR met' : ' continue'),
    band: met
      ? `${rule.toUpperCase()} TOR rule — all criteria met; termination of resuscitation may be considered.`
      : `${rule.toUpperCase()} TOR rule — not met; continue resuscitation / transport.`,
    detail: met
      ? 'None of the survival-favoring facts is present.'
      : `Continue because present: ${present.join('; ')}.`,
    note: TOR_NOTE,
  };
}

// --- 2.5 Rapid Emergency Medicine Score (REMS) ------------------------------
// POINT MAP RE-FETCHED, NEVER RECALLED (spec-v97): REMS (Olsson T, Terent A, Lind
// L, J Intern Med 2004;255(5):579-587) is the abbreviated-APACHE-II acute-
// physiology scheme plus age and SpO2. The structure — age 0-6, and MAP, heart
// rate, respiratory rate, SpO2, and GCS each 0-4 (maximum 26) — is confirmed
// across >= 3 open sources. MAP / heart rate / respiratory rate use the
// universally documented APACHE-II acute-physiology bands; SpO2 and the banded
// GCS are the REMS specifics. NOTE: one readable reproduction (PMC4024603 Table
// 1) is internally inconsistent — it compresses MAP/HR/SpO2 to a maximum of 3, so
// its columns sum to 23, contradicting the ≥ 3-source-confirmed maximum of 26;
// the APACHE-II-standard bands below (validated by that max-26 constraint) are
// used instead. Risk bands: low < 6, medium 6-13, high > 13 in-hospital mortality.
const REMS_NOTE = 'Rapid Emergency Medicine Score (Olsson T, Terent A, Lind L, J Intern Med 2004;255(5):579-587): an abbreviated-APACHE-II in-hospital-mortality score needing no labs — age, mean arterial pressure, heart rate, respiratory rate, SpO₂, and GCS (age 0-6, the five physiologic variables 0-4 each; total 0-26). Risk bands: low < 6, medium 6-13, high > 13; each 1-point rise carries an odds ratio ≈ 1.4 for in-hospital death. A rapid ED prognostic estimate, not a triage or disposition order.';

function remsAge(v) { return v < 45 ? 0 : v <= 54 ? 2 : v <= 64 ? 3 : v <= 74 ? 5 : 6; }
function remsMap(v) { return (v < 50 || v >= 160) ? 4 : v <= 69 ? 2 : v <= 109 ? 0 : v <= 129 ? 2 : 3; }
function remsHr(v) { return (v < 40 || v >= 180) ? 4 : v <= 54 ? 3 : v <= 69 ? 2 : v <= 109 ? 0 : v <= 139 ? 2 : 3; }
function remsRr(v) { return (v < 6 || v >= 50) ? 4 : v <= 9 ? 2 : v <= 11 ? 1 : v <= 24 ? 0 : v <= 34 ? 1 : 3; }
function remsSpo2(v) { return v < 75 ? 4 : v <= 85 ? 3 : v <= 89 ? 1 : 0; }
function remsGcs(v) { return v > 13 ? 0 : v >= 11 ? 1 : v >= 8 ? 2 : v >= 5 ? 3 : 4; }

export function rems(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const age = numIn(o.age, 0, 120);
  const map = numIn(o.map, 0, 300);
  // spec-v1766: the envelope, not a narrower copy
  const hr = numIn(o.hr, 0, BOUNDS.hr.max);
  const rr = numIn(o.rr, 0, 120);
  const spo2 = numIn(o.spo2, 0, 100);
  const gcs = numIn(o.gcs, 3, 15);
  // spec-v1406: name the range of an entered value, rather than ask for it again.
  const rangeMsg = gradeFault([
    ['the age in years', o.age, 0, 120], ['the mean arterial pressure in mmHg', o.map, 0, 300],
    ['the heart rate', o.hr, 0, BOUNDS.hr.max], ['the respiratory rate', o.rr, 0, 120],
    ['the SpO2 in %', o.spo2, 0, 100],
    // spec-v1754: the GCS takes whole steps 3 to 15; a fraction such as 12.5 was scored between cutoffs.
    ['the Glasgow Coma Scale', o.gcs, 3, 15, true],
  ]);
  if (rangeMsg) return { valid: false, message: rangeMsg };
  if ([age, map, hr, rr, spo2, gcs].some((v) => v === null)) {
    return { valid: false, message: 'Enter age, mean arterial pressure (mmHg), heart rate, respiratory rate, SpO₂ (%), and GCS (3–15).' };
  }
  // spec-v1753: an envelope lib/bounds.js already declares; the tool refused ten times the ceiling but answered just past it.
  { const f = boundsAdvisory('rr', rr); if (f) return { valid: false, message: f }; }
  // spec-v1760: a value below the floor lib/bounds.js declares answered; no finder had driven a floor.
  { const f = boundsAdvisory('hr', hr); if (f) return { valid: false, message: f }; }
  const parts = [
    ['Age', remsAge(age)], ['MAP', remsMap(map)], ['Heart rate', remsHr(hr)],
    ['Respiratory rate', remsRr(rr)], ['SpO₂', remsSpo2(spo2)], ['GCS', remsGcs(gcs)],
  ];
  let total = 0;
  for (const [, pts] of parts) total += pts;
  total = num('REMS', total, { min: 0, max: 26 });
  let tier; let abnormal = true;
  if (total < 6) { tier = 'low-risk (< 6)'; abnormal = false; }
  else if (total <= 13) tier = 'medium-risk (6–13)';
  else tier = 'high-risk (> 13)';
  const active = parts.filter((p) => p[1] > 0).map((p) => `${p[0]} +${p[1]}`);
  return {
    valid: true,
    score: total,
    abnormal,
    bandLabel: `REMS ${total}`,
    band: `REMS ${total}/26 — ${tier} for in-hospital mortality.`,
    detail: active.length ? `Contributors: ${active.join('; ')}.` : 'All variables in their reference bands — REMS 0.',
    note: REMS_NOTE,
  };
}

// --- 2.4 Cardiac Arrest Risk Triage (CART) score ----------------------------
// POINT TABLE RE-FETCHED, NEVER RECALLED (spec-v97), cross-verified against the
// open-access review reproducing Churpek MM, et al, Crit Care Med
// 2012;40(7):2102-2108 Table 4 (PMC3673668) and the ≥ 57-maximum structural
// constraint: respiratory rate < 21 → 0, 21-23 → 8, 24-25 → 12, 26-29 → 15, > 29
// → 22; heart rate < 110 → 0, 110-139 → 4, > 139 → 13; diastolic BP > 49 → 0,
// 40-49 → 4, 35-39 → 6, < 35 → 13; age < 55 → 0, 55-69 → 4, > 69 → 9. Total 0-57
// (22+13+13+9). A score > 20 marks markedly elevated risk of ward cardiac arrest
// within 48 hours.
const CART_NOTE = 'Cardiac Arrest Risk Triage (Churpek MM, Yuen TC, Park SY, Gibbons R, Edelson DP, Crit Care Med 2012;40(7):2102-2108): a vital-sign early-warning model from four ward observations — respiratory rate, heart rate, diastolic BP, and age — banded to a total of 0-57. A score > 20 marks markedly elevated risk of ward cardiac arrest within 48 hours. It outperformed MEWS in its derivation for predicting in-hospital arrest. A deterioration-risk stratifier, not a rapid-response order.';

function cartRr(v) { return v < 21 ? 0 : v <= 23 ? 8 : v <= 25 ? 12 : v <= 29 ? 15 : 22; }
function cartHr(v) { return v < 110 ? 0 : v <= 139 ? 4 : 13; }
function cartDbp(v) { return v > 49 ? 0 : v >= 40 ? 4 : v >= 35 ? 6 : 13; }
function cartAge(v) { return v < 55 ? 0 : v <= 69 ? 4 : 9; }

export function cartScore(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const rr = numIn(o.rr, 0, 120);
  // spec-v1766: the envelope, not a narrower copy
  const hr = numIn(o.hr, 0, BOUNDS.hr.max);
  const dbp = numIn(o.dbp, 0, BOUNDS.dbp.max);
  const age = numIn(o.age, 0, 120);
  const fault = gradeFault([
    ['Respiratory rate (breaths/min)', o.rr, 0, 120],
    ['Heart rate (bpm)', o.hr, 0, BOUNDS.hr.max],
    ['Diastolic blood pressure (mmHg)', o.dbp, 0, BOUNDS.dbp.max],
    ['Age (years)', o.age, 0, 120],
  ]);
  if (fault) return { valid: false, message: fault };
  if ([rr, hr, dbp, age].some((v) => v === null)) {
    return { valid: false, message: 'Enter respiratory rate, heart rate, diastolic blood pressure (mmHg), and age.' };
  }
  // spec-v1753: an envelope lib/bounds.js already declares; the tool refused ten times the ceiling but answered just past it.
  { const f = boundsAdvisory('rr', rr); if (f) return { valid: false, message: f }; }
  // spec-v1760: a value below the floor lib/bounds.js declares answered; no finder had driven a floor.
  { const f = boundsAdvisory('hr', hr) || boundsAdvisory('dbp', dbp); if (f) return { valid: false, message: f }; }
  const parts = [['Respiratory rate', cartRr(rr)], ['Heart rate', cartHr(hr)], ['Diastolic BP', cartDbp(dbp)], ['Age', cartAge(age)]];
  let total = 0;
  for (const [, pts] of parts) total += pts;
  total = num('CART', total, { min: 0, max: 57 });
  const abnormal = total > 20;
  const active = parts.filter((p) => p[1] > 0).map((p) => `${p[0]} +${p[1]}`);
  return {
    valid: true,
    score: total,
    abnormal,
    bandLabel: `CART ${total}`,
    band: `CART ${total}/57 — ${abnormal ? 'markedly elevated risk of ward cardiac arrest within 48 h (> 20)' : 'below the > 20 high-risk threshold'}.`,
    detail: active.length ? `Contributors: ${active.join('; ')}.` : 'All variables in their reference bands — CART 0.',
    note: CART_NOTE,
  };
}

// --- 2.2 crash2-mortality - CRASH-2 simple prognostic model ------------------
// spec-v1993. Perel P, Prieto-Merino D, Shakur H, et al, BMJ 2012;345:e5166 (open access, PMC3419468).
// The equation is the simplified model in the paper's web appendix (fixed effects, average country, no
// tranexamic acid): log odds = -4.333 + 0.742 MIC + 1.224 LIC + 0.289 AGE - 0.085 AGE^2 + 0.015 AGE^3
// - 0.128 SBP + 0.028 SBP^2 + 0.002 SBP^3 - 0.231 GCS + 0.005 GCS^2, with SBP = (sbp - 120)/10 and
// GCS = gcs - 15. The appendix prints the age term as -0.289 and never states how AGE is scaled; both
// were settled against the paper's own chart (figure 4), whose 300 cells are colored by the model at
// each cell's midpoint: AGE = (age - 20)/10 with +0.289 reproduces 175 of the 180 interior cells, and
// each of the other 5 lies within 2.5 points of a band edge (the chart used unrounded coefficients).
// -0.289 misses 117 of them. Ages 15 to 81 are the chart's; above 200 mmHg the cubic term rises
// steeply (an alert 30-year-old at 240 mmHg reads 86%), and the chart's top column is "over 190".
export const CRASH2_AGES = { min: 15, max: 81 };
export const CRASH2_SBP_MAX = 200;
export const CRASH2_INCOME = ['high', 'middle', 'low'];
const crash2Group = (pct) => (pct < 6 ? 'under 6%' : pct <= 20 ? '6 to 20%' : pct <= 50 ? '21 to 50%' : 'over 50%');
const CRASH2_NOTE = 'CRASH-2 prognostic model (Perel P, Prieto-Merino D, Shakur H, et al, BMJ 2012;345:e5166), the simple version for the point of care: the risk of death in hospital within 4 weeks for a trauma patient with, or at risk of, significant bleeding, seen within 8 hours of injury, from age, systolic blood pressure, Glasgow Coma Scale and the income level of the country (World Bank). Derived in 20,127 patients of the CRASH-2 trial in 40 countries and validated in 14,220 from the UK Trauma Audit and Research Network. The estimate is for an average hospital in that income group and assumes no tranexamic acid. The four groups are the color bands of the paper\'s own chart. A prognosis, not a transfusion or treatment-limitation order.';

export function crash2(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const income = CRASH2_INCOME.includes(o.income) ? o.income : null;
  const rangeMsg = gradeFault([
    ['the systolic blood pressure in mmHg', o.sbp, BOUNDS.sbp.min, CRASH2_SBP_MAX],
    ['the Glasgow Coma Scale', o.gcs, 3, 15, true],
  ]);
  const blank = (v) => v === null || v === undefined || String(v).trim() === '';
  if ([o.age, o.sbp, o.gcs].some(blank) || income === null) {
    return { valid: false, message: rangeMsg || 'Enter age, systolic blood pressure (mmHg) and Glasgow Coma Scale (3 to 15), and choose the country income level.', note: CRASH2_NOTE };
  }
  const age = Number(o.age), sbp = Number(o.sbp), gcs = Number(o.gcs);
  const ageMsg = (Number.isFinite(age) && (age < CRASH2_AGES.min || age > CRASH2_AGES.max))
    ? `The CRASH-2 chart covers ages ${CRASH2_AGES.min} to ${CRASH2_AGES.max}; ${age} is outside that range, and the model is not extrapolated.` : null;
  const fault = gradeFault([['the age in years', o.age, 0, BOUNDS.ageYears.max]]) || ageMsg || rangeMsg;
  if (fault) return { valid: false, message: fault, note: CRASH2_NOTE };
  const A = (age - 20) / 10, S = (sbp - 120) / 10, G = gcs - 15;
  const logit = -4.333 + (income === 'middle' ? 0.742 : income === 'low' ? 1.224 : 0)
    + 0.289 * A - 0.085 * A * A + 0.015 * A ** 3
    - 0.128 * S + 0.028 * S * S + 0.002 * S ** 3
    - 0.231 * G + 0.005 * G * G;
  const fraction = 1 / (1 + Math.exp(-logit));
  const pct = r1(fraction * 100);
  const group = crash2Group(fraction * 100);
  return {
    valid: true,
    risk: pct,
    fraction,
    group,
    bandLabel: 'Death within 4 weeks',
    band: `CRASH-2 (${income}-income country): risk of death in hospital within 4 weeks ${edgePct(pct, fraction)}%, in the chart's ${group} group.`,
    note: CRASH2_NOTE,
  };
}
