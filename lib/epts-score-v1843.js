// spec-v1843 (transplant-allocation-scores tool 2): the Estimated Post-Transplant Survival (EPTS) score.
//
// Source: OPTN, A Guide to Calculating and Interpreting the Estimated Post-Transplant Survival (EPTS) Score, updated
// April 7, 2026 (SHA-256 a62d935a..., saved by hand and read December 1, 2026): the raw-EPTS formula below, stated
// in the guide as "Per OPTN policy, the EPTS score is derived from the following formula". The percentage comes from
// the OPTN EPTS mapping table (lib/optn-epts.js, 2025 reference population), which the guide says converts the raw
// value and is updated annually. Validated December 1, 2026 against the live OPTN EPTS calculator (hrsa.unos.org):
// three candidate profiles reproduce 28%, 48% and 19% exactly, which fixes the log base as natural (base 10 misplaces
// the score) and the [Years on dialysis = 0] indicator.
//
//   Raw EPTS = 0.047 * max(Age - 25, 0)
//            - 0.015 * D * max(Age - 25, 0)
//            + 0.398 * P
//            - 0.237 * D * P
//            + 0.315 * ln(Y + 1)
//            - 0.099 * D * ln(Y + 1)
//            + 0.130 * [Y = 0]
//            - 0.348 * D * [Y = 0]
//            + 1.262 * D
//
// D = 1 if the candidate currently has diabetes of any type (the type does not change the score), else 0.
// P = 1 if the candidate has had any prior solid organ transplant (the number does not change the score), else 0.
// Y = years on dialysis; [Y = 0] is 1 when the candidate has never been on dialysis.
//
// Pure: no DOM, no network; `now` is passed in (or the SOPHIEWELL_NOW pin) for the table's re-read date.

import { measured, gradeFault, orderFault } from './num.js';
import { todayUtc, parseDate, diffDays } from './pa/date.js';
import { EPTS_TABLE as T, UPPERS } from './optn-epts.js';

export const DIABETES_OPTIONS = [
  { value: 'none', text: 'Does not have diabetes' },
  { value: 'type1', text: 'Type I diabetes' },
  { value: 'type2', text: 'Type II diabetes' },
  { value: 'other', text: 'Other type of diabetes' },
];
const sig = (x, d = 4) => Number(x.toPrecision(d));

// rawEpts(candidate) -> the raw EPTS value from the guide's formula. diabetes and priorTransplant are 1/0; Y is years.
export function rawEpts({ age, diabetes, priorTransplant, yearsOnDialysis }) {
  const D = diabetes ? 1 : 0;
  const P = priorTransplant ? 1 : 0;
  const Y = yearsOnDialysis;
  const ageTerm = Math.max(age - 25, 0);
  const yZero = Y === 0 ? 1 : 0;
  const lnY = Math.log(Y + 1);
  return 0.047 * ageTerm
    - 0.015 * D * ageTerm
    + 0.398 * P
    - 0.237 * D * P
    + 0.315 * lnY
    - 0.099 * D * lnY
    + 0.130 * yZero
    - 0.348 * D * yZero
    + 1.262 * D;
}

// eptsPercentile(raw) -> the integer percentage: the first row whose inclusive upper bound holds the value.
export function eptsPercentile(raw) {
  if (!Number.isFinite(raw)) return null;
  for (let p = 0; p < UPPERS.length; p += 1) if (raw <= UPPERS[p]) return p;
  return 100;
}

const FENCES = {
  age: ['Candidate age', 18, 99, 'years'],
  yearsOnDialysis: ['Years on dialysis', 0, 90, 'years'],
  priorTransplants: ['Number of previous solid organ transplants', 0, 10, ''],
};

export function eptsScore(input = {}, now = undefined) {
  const o = input && typeof input === 'object' ? input : {};
  if (diffDays(todayUtc(now), parseDate(T.validThrough)) > 0) {
    return { valid: false, message: `The OPTN EPTS mapping table this tool holds (${T.referenceYear} reference population, read ${T.readOn}) is past its re-read date; OPTN updates it each spring. Use the OPTN EPTS calculator until it is read again.` };
  }
  const v = {};
  for (const [key, [name, lo, hi, unit]] of Object.entries(FENCES)) {
    const raw = o[key];
    const x = typeof raw === 'number' || typeof raw === 'string' ? measured(raw) : null;
    if (x === null) return { valid: false, message: `Enter the ${name.toLowerCase()}${unit ? ` (${unit})` : ''}.` };
    // The house refusal (lib/num.js), so a reader is told to check the value, not just that it is out of range.
    const fault = gradeFault([[unit && !name.toLowerCase().includes(unit) ? `${name} (${unit})` : name, x, lo, hi]]);
    if (fault) return { valid: false, message: fault };
    v[key] = x;
  }
  // Time on dialysis cannot exceed the candidate's age: 40 years at age 30 otherwise scored EPTS 18%, inside the
  // 20%-or-less longevity-matching group.
  const order = orderFault([['years on dialysis', v.yearsOnDialysis, 'candidate age', v.age, 'time on dialysis cannot be longer than the candidate has been alive.']]);
  if (order) return { valid: false, message: order };
  if (!Number.isInteger(v.priorTransplants)) return { valid: false, message: 'Enter the number of previous solid organ transplants as a whole number.' };

  const dmRaw = String(o.diabetes ?? '').trim();
  if (!DIABETES_OPTIONS.some((x) => x.value === dmRaw)) {
    return { valid: false, message: 'Choose the current diabetes status (none, Type I, Type II or other).' };
  }
  const hasDiabetes = dmRaw !== 'none';
  const hasPrior = v.priorTransplants >= 1;

  const raw = rawEpts({ age: v.age, diabetes: hasDiabetes, priorTransplant: hasPrior, yearsOnDialysis: v.yearsOnDialysis });
  const pct = eptsPercentile(raw);
  if (pct === null) return { valid: false, message: 'These values give no EPTS score; check them.' };

  const notes = [
    `Raw EPTS ${sig(raw, 6)}: from candidate age, current diabetes status, prior solid organ transplant and years on dialysis, by OPTN's formula.`,
    `EPTS ${pct}%: the raw score is higher than that of about ${pct}% of adult kidney candidates on the waiting list (OPTN ${T.referenceYear} reference population). A lower EPTS means more expected years of graft function.`,
  ];
  if (pct <= 20) {
    notes.push('EPTS 20% or less: these candidates receive increased priority for kidneys with KDPI 20% or less (longevity matching), within the allocation rules.');
  }
  if (hasDiabetes) notes.push('Diabetes of any type raises the EPTS score by the same amount; the type does not change it.');
  if (hasPrior) notes.push('A prior solid organ transplant raises the score; the number of prior transplants does not change it.');
  if (v.yearsOnDialysis === 0) notes.push('Years on dialysis entered as 0 (never on dialysis): the formula adds its not-on-dialysis term.');
  notes.push('EPTS sorts adult kidney candidates into two groups — 20% or less, and above 20% — for the highest-longevity kidneys only. It is not a waiting-list rank like MELD, and it is used in about 20% of kidney allocations (donors with KDPI 20% or less).');

  return {
    valid: true, epts: pct, rawEpts: sig(raw, 6), abnormal: false,
    band: `EPTS ${pct}%; raw ${sig(raw, 4)}.`,
    bandLabel: `EPTS ${pct}%`,
    notes,
    note: `The EPTS percentage from OPTN's guide (${T.guideEdition}) and its ${T.referenceYear} mapping table. A summary measure for adult kidney candidates, not an allocation or organ-acceptance decision.`,
  };
}
