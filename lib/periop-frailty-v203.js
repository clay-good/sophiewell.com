// spec-v203: perioperative, fracture, cerebrovascular & frailty risk
// instruments (Deep Subspecialty Quantitation program, spec-v199 §1.1; this
// spec closes the program). Every id was verified absent by a direct scan of
// app.js first (spec-v85 §6.2). None duplicates a live tile; v203 runs no AI and
// makes no runtime network call. These estimate risk and screen — they are NOT a
// surgery, anticoagulation, imaging, bone-therapy, or disposition order
// (spec-v11 §5.3). Shipped one tile at a time per an active /goal.
//
//   dasi           - Duke Activity Status Index (functional capacity / peak VO2)
//   abcd3i         - ABCD3-I score (early stroke risk after TIA)
//   edmontonFrail  - Edmonton Frail Scale
//   sort           - Surgical Outcome Risk Tool (30-day mortality)
//   garvan         - Garvan fracture-risk calculator
//
// POINT WEIGHTS / COEFFICIENTS RE-FETCHED, NEVER RECALLED (spec-v97), each
// cross-verified across >= 2 independent open sources at implementation:
//   - DASI (Hlatky MA, Boineau RE, Higginbotham MB, et al, Am J Cardiol
//     1989;64(10):651-654): the 12 weighted yes/no activity items reproduced
//     identically across MDCalc and multiple clinical references — self-care
//     2.75, walk indoors 1.75, walk 1-2 blocks 2.75, climb stairs / walk uphill
//     5.50, run a short distance 8.00, light housework 2.70, moderate housework
//     3.50, heavy housework 8.00, yardwork 4.50, sexual relations 5.25, moderate
//     recreation 6.00, strenuous sports 7.50 (sum = 58.20, the published
//     maximum; MDCalc's stated "57.75" contradicts its own listed weights, which
//     sum to 58.20). Peak VO2 (mL/kg/min) = 0.43 x DASI + 9.6; METs = VO2 / 3.5.

import { num, r1, r2, gradeFault, orderFault } from './num.js';
import { BOUNDS } from './bounds.js';
import { dpSafe } from './cut-display.js';

function bool(v) { return v === true || v === 1 || v === '1' || v === 'true' || v === 'on' || v === 'yes'; }
function inRange(v, lo, hi) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < lo || n > hi) return null;
  return n;
}
// spec-v1236: the local reader above returns one `null` for a blank field, a
// non-number AND a value outside its own bounds, and every caller reads `null`
// as absent -- so a reader who typed an impossible number was told to *enter* it,
// retyped it, and got the same sentence. `gradeFault` (lib/num.js, spec-v1209)
// SKIPS a blank, so it goes BEFORE each function's own branch: a blank falls
// through to the caller's message, which still names every empty field at once,
// and only the out-of-range value is called out here.
//
// The bounds are the callers' own. The LABELS come from the field registry each
// tile already publishes to agents, read per CALCULATOR and never merged across
// the catalog -- two tiles can both have an arg called `pre`, and an arg name
// means nothing outside the tile it belongs to.


// --- 2.5 Duke Activity Status Index -----------------------------------------
const DASI_ITEMS = [
  ['selfCare', 'Personal care', 2.75],
  ['walkIndoors', 'Walk indoors', 1.75],
  ['walkBlocks', 'Walk 1–2 blocks', 2.75],
  ['stairs', 'Climb stairs / walk uphill', 5.5],
  ['run', 'Run a short distance', 8],
  ['lightWork', 'Light housework', 2.7],
  ['moderateWork', 'Moderate housework', 3.5],
  ['heavyWork', 'Heavy housework', 8],
  ['yardWork', 'Yardwork', 4.5],
  ['sexual', 'Sexual relations', 5.25],
  ['moderateRec', 'Moderate recreation', 6],
  ['strenuous', 'Strenuous sports', 7.5],
];
const DASI_NOTE = 'Duke Activity Status Index (Hlatky MA, Boineau RE, Higginbotham MB, et al, Am J Cardiol 1989;64(10):651-654): a 12-item self-report functional-capacity questionnaire. The affirmative activities are summed by their published METs weights (maximum 58.2); peak VO₂ (mL/kg/min) = 0.43 × DASI + 9.6 and METs = VO₂ / 3.5. A functional-capacity estimate used in preoperative and cardiac assessment — < 4 METs marks poor capacity linked to higher perioperative risk. Decision support, not a surgical or cardiac order.';

export function dasi(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  let total = 0;
  const can = []; const cannot = [];
  for (const [key, label, wt] of DASI_ITEMS) {
    if (bool(o[key])) { total += wt; can.push(label); } else cannot.push(label);
  }
  const score = num('DASI', r2(total), { min: 0, max: 58.2 });
  // spec-v2028: the 4-MET line is read from the unrounded METs. Rounded twice first, a DASI of 10 (3.97 METs)
  // printed "4 METs" and read "at or above the 4-MET threshold"; so did 9.95 and 10.2.
  const metsRaw = (0.43 * score + 9.6) / 3.5;
  const vo2 = r1(0.43 * score + 9.6);
  const mets = dpSafe(metsRaw, [4], 1);
  const abnormal = metsRaw < 4;
  return {
    valid: true,
    score,
    vo2,
    mets,
    abnormal,
    bandLabel: `DASI ${score}`,
    band: `DASI ${score} — peak VO₂ ${vo2} mL/kg/min (≈ ${mets} METs); ${abnormal ? 'below the 4-MET functional-capacity threshold' : 'at or above the 4-MET functional-capacity threshold'}.`,
    detail: can.length ? `Can: ${can.join(', ')}.${cannot.length ? ` Cannot: ${cannot.join(', ')}.` : ''}` : 'No activities affirmed — DASI 0.',
    note: DASI_NOTE,
  };
}

// --- 2.3 ABCD3-I score ------------------------------------------------------
// WEIGHTS RE-FETCHED, NEVER RECALLED (spec-v97), cross-verified across the
// neurology.org stroke-unit study (WNL 2016) and AHA Stroke validation
// (STROKEAHA.113.000969): the ABCD² base (Johnston 2007) — Age ≥60 +1, BP
// ≥140/90 +1, Clinical (unilateral weakness +2, speech disturbance without
// weakness +1), Duration (≥60 min +2, 10-59 min +1), Diabetes +1 — plus the
// ABCD3-I additions: dual TIA (a second TIA within 7 days) +2, ipsilateral ≥50%
// carotid stenosis +2, and acute DWI hyperintensity +2. Total 0-13. Strata: low
// 0-3, medium 4-7, high 8-13 (early-stroke risk rises with the total).
const ABCD3I_NOTE = 'ABCD3-I score (Merwick Á, Albers GW, Amarenco P, et al, Lancet Neurol 2010;9(11):1060-1069): the imaging-augmented refinement of ABCD² for early stroke risk after TIA. The ABCD² items (age ≥ 60, BP ≥ 140/90, clinical features, duration, diabetes) plus dual TIA within 7 days (+2), ipsilateral ≥ 50% carotid stenosis (+2), and abnormal DWI (+2), total 0–13. Strata: low 0–3, medium 4–7, high 8–13. A triage aid, not an imaging or anticoagulation order.';

export function abcd3i(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const age = inRange(o.age, 0, 130);
  // spec-v1766: the envelope, not a narrower copy
  const sbp = inRange(o.sbp, BOUNDS.sbp.min, BOUNDS.sbp.max);
  const dbp = inRange(o.dbp, BOUNDS.dbp.min, BOUNDS.dbp.max);
  const dur = inRange(o.durationMinutes, 0, 1440);
  const clinical = ['weakness', 'speech', 'other'].includes(o.clinical) ? o.clinical : null;
  const fault = gradeFault([
    ['Age (years)', o.age, 0, 130],
    ['Systolic BP (mmHg)', o.sbp, BOUNDS.sbp.min, BOUNDS.sbp.max],
    ['Diastolic BP (mmHg)', o.dbp, BOUNDS.dbp.min, BOUNDS.dbp.max],
    ['TIA duration (minutes)', o.durationMinutes, 0, 1440],
  ]) || orderFault([['diastolic pressure', o.dbp, 'systolic pressure', o.sbp, 'the diastolic is the lowest pressure of the cardiac cycle and the systolic the highest, so it cannot be higher.']]);  // spec-v1737: a diastolic above the systolic is not a blood pressure (lib/num.js orderFault).
  if (fault) return { valid: false, message: fault };
  if (age === null || sbp === null || dbp === null || dur === null || clinical === null) {
    return { valid: false, message: 'Enter age, systolic and diastolic BP, and TIA duration (minutes); select the clinical feature; set diabetes and the ABCD3-I imaging items.' };
  }
  const a = age >= 60 ? 1 : 0;
  const b = (sbp >= 140 || dbp >= 90) ? 1 : 0;
  const c = clinical === 'weakness' ? 2 : clinical === 'speech' ? 1 : 0;
  const d1 = dur >= 60 ? 2 : dur >= 10 ? 1 : 0;
  const d2 = bool(o.diabetes) ? 1 : 0;
  const dual = bool(o.dualTia) ? 2 : 0;
  const carotid = bool(o.carotidStenosis) ? 2 : 0;
  const dwi = bool(o.dwiAbnormal) ? 2 : 0;
  const total = num('ABCD3-I', a + b + c + d1 + d2 + dual + carotid + dwi, { min: 0, max: 13 });
  let tier; let abnormal = true;
  if (total <= 3) { tier = 'low-risk (0–3)'; abnormal = false; }
  else if (total <= 7) tier = 'medium-risk (4–7)';
  else tier = 'high-risk (8–13)';
  const parts = [];
  if (a) parts.push('Age ≥60 (+1)');
  if (b) parts.push('BP ≥140/90 (+1)');
  if (c) parts.push(`Clinical (+${c})`);
  if (d1) parts.push(`Duration (+${d1})`);
  if (d2) parts.push('Diabetes (+1)');
  if (dual) parts.push('Dual TIA (+2)');
  if (carotid) parts.push('Carotid ≥50% (+2)');
  if (dwi) parts.push('Abnormal DWI (+2)');
  return {
    valid: true,
    score: total,
    abnormal,
    bandLabel: `ABCD3-I ${total}`,
    band: `ABCD3-I ${total}/13 — ${tier} for early stroke after TIA.`,
    detail: parts.length ? `Contributors: ${parts.join('; ')}.` : 'No items scored — ABCD3-I 0.',
    note: ABCD3I_NOTE,
  };
}

// --- 2.1 Surgical Outcome Risk Tool (SORT) ----------------------------------
// COEFFICIENTS RE-FETCHED, NEVER RECALLED (spec-v97), cross-verified verbatim
// across the open-access development paper (Protopapa KL, Simpson JC, Smith NCE,
// Moonesinghe SR, Br J Surg 2014;101(13):1774-1783, Table 4 = PMC4240514) and an
// independent reproduction of the full equation. logit = −7.366 + 1.411·[ASA III]
// + 2.388·[ASA IV] + 4.081·[ASA V] + 1.236·[expedited] + 1.657·[urgent]
// + 2.452·[immediate] + 0.712·[high-risk specialty] + 0.381·[severity major/
// complex] + 0.667·[cancer] + 0.777·[age 65-79] + 1.591·[age ≥80]; ASA I/II,
// elective urgency, minor/intermediate severity, and age <65 are the reference
// (0). Predicted 30-day mortality = 1/(1+e^−logit).
const SORT_NOTE = 'Surgical Outcome Risk Tool (Protopapa KL, Simpson JC, Smith NCE, Moonesinghe SR, Br J Surg 2014;101(13):1774-1783): a preoperative 30-day-mortality estimate from six routine variables — ASA physical status, urgency, high-risk specialty (GI / thoracic / vascular), surgical severity, cancer, and age. logit = −7.366 + weighted terms; predicted mortality = 1/(1+e^−logit). A preoperative risk estimate from routinely available variables — decision support, not a surgical order.';

const SORT_ASA = { I: 0, II: 0, III: 1.411, IV: 2.388, V: 4.081 };
const SORT_URGENCY = { elective: 0, expedited: 1.236, urgent: 1.657, immediate: 2.452 };

export function sort(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const asa = Object.prototype.hasOwnProperty.call(SORT_ASA, o.asa) ? o.asa : null;
  const urgency = Object.prototype.hasOwnProperty.call(SORT_URGENCY, o.urgency) ? o.urgency : null;
  const age = inRange(o.age, 0, 130);
  const fault = gradeFault([
    ['Age (years)', o.age, 0, 130],
  ]);
  if (fault) return { valid: false, message: fault };
  if (asa === null || urgency === null || age === null) {
    return { valid: false, message: 'Select ASA class and urgency, enter age, and set high-risk specialty, surgical severity, and cancer.' };
  }
  const ageTerm = age >= 80 ? 1.591 : age >= 65 ? 0.777 : 0;
  const highRisk = bool(o.highRiskSpecialty) ? 0.712 : 0;
  const severity = bool(o.majorComplex) ? 0.381 : 0;
  const cancer = bool(o.cancer) ? 0.667 : 0;
  const logit = -7.366 + SORT_ASA[asa] + SORT_URGENCY[urgency] + ageTerm + highRisk + severity + cancer;
  const clamped = Math.max(-40, Math.min(40, logit));
  const pct = r2(Math.max(0, Math.min(100, (1 / (1 + Math.exp(-clamped))) * 100)));
  const score = num('SORT', pct, { min: 0, max: 100 });
  const abnormal = score >= 5;
  const parts = [`ASA ${asa} (+${r2(SORT_ASA[asa])})`, `urgency ${urgency} (+${r2(SORT_URGENCY[urgency])})`];
  if (ageTerm) parts.push(`age ${age >= 80 ? '≥80' : '65–79'} (+${ageTerm})`);
  if (highRisk) parts.push('high-risk specialty (+0.712)');
  if (severity) parts.push('major/complex (+0.381)');
  if (cancer) parts.push('cancer (+0.667)');
  return {
    valid: true,
    score,
    abnormal,
    bandLabel: `SORT ${score}%`,
    band: `SORT ${score}% — estimated 30-day postoperative mortality.`,
    detail: `Contributors: ${parts.join('; ')}; logit ${r2(logit)}.`,
    note: SORT_NOTE,
  };
}
