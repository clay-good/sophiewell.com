// spec-v905: the criteria for resolution of diabetic ketoacidosis.
//
// Source (spec-v2029):
//   Umpierrez GE, Davis GM, ElSayed NA, et al. Hyperglycemic crises in adults with diabetes: a
//   consensus report. Diabetes Care. 2024;47(8):1257-1275 (ADA, EASD, JBDS, AACE, DTS),
//   section "Criteria for Resolution of DKA and HHS":
//
//     DKA is resolved at a plasma ketone below 0.6 mmol/L AND a venous pH of 7.3 or more OR a
//     bicarbonate of 18 mmol/L or more. Ideally the glucose is also below 200 mg/dL.
//     The anion gap should not be used as a criterion: large volumes of 0.9% saline leave a
//     hyperchloremic acidosis that makes it misleading.
//
//   It replaced the 2009 definition this tile shipped with (Kitabchi 2009: glucose below 200
//   with two of bicarbonate >= 15, venous pH > 7.30, anion gap <= 12). Under the 2009 rule a
//   bicarbonate of 15 to 17 with a closed gap read "resolved" with no ketone measured at all.
//
// THE KETONE IS THE CRITERION NOW, NOT THE GLUCOSE AND NOT THE GAP. A blood beta-hydroxybutyrate
// is required: without it the tile asks rather than answering. Urine ketones are not a substitute
// (nitroprusside misses beta-hydroxybutyrate, which converts to acetoacetate as the patient
// improves).
//
// THE INFUSION IS NOT STOPPED AT RESOLUTION EITHER. Basal-bolus insulin is started 1 to 2 hours
// before the intravenous insulin is stopped (2024 consensus, Figure 5).
//
// Pure: no DOM, no clock, no network.

import { BOUNDS, boundsAdvisory } from './bounds.js';

export const DKA_NOTE = 'Diabetic ketoacidosis is resolved when the blood ketone (beta-hydroxybutyrate) is below 0.6 mmol/L and either the venous pH is 7.3 or more or the bicarbonate is 18 mmol/L or more (ADA/EASD/JBDS consensus, Diabetes Care, 2024). Ideally the glucose is also below 200 mg/dL. The anion gap is no longer a criterion: large volumes of 0.9% saline leave a hyperchloremic acidosis that keeps it misleading. Urine ketones are not a substitute for a blood ketone, because beta-hydroxybutyrate converts to acetoacetate as the acidosis improves. Resolution is not the moment the infusion stops: basal-bolus insulin is started 1 to 2 hours before the intravenous insulin is stopped. This compares values already measured against a published definition. It does not manage an infusion, and it does not decide when to transition.';
export const KETONE_MAX = 0.6;
export const PH_MIN = 7.3;
export const BICARB_MIN = 18;
export const GLUCOSE_MAX = 200;
export const OVERLAP_HOURS = '1 to 2';

function num(v) {
  if (v === null || v === undefined || String(v).trim() === '') return null; // whitespace is blank, not 0
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

const SCOPE_NOTE = 'This compares values already measured against a published definition. It does not manage an infusion, and it does not decide when to transition.';
const KETONE_NOTE = 'The blood ketone is the criterion, not the anion gap and not urine ketones. Saline leaves a hyperchloremic acidosis that keeps the gap misleading, and urine ketones can appear to rise as a patient improves.';

export function dkaResolution(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const glucose = num(o.glucoseMgDl);
  const ketone = num(o.betaHydroxybutyrate);
  const bicarb = num(o.bicarbonate);
  const ph = num(o.venousPh);
  // spec-v1766: the envelope, not a narrower copy (the glucose floor of 1 and bicarbonate floor of 0 were already wider)
  for (const [label, v, lo, hi] of [
    ['blood beta-hydroxybutyrate in mmol/L', ketone, 0, 30],
    ['glucose in mg/dL', glucose, 1, BOUNDS.glucose.max],
    ['serum bicarbonate in mmol/L', bicarb, 0, BOUNDS.bicarbonate.max],
    ['venous pH', ph, BOUNDS.pH.min, BOUNDS.pH.max],
  ]) {
    if (v !== null && (v < lo || v > hi)) {
      return { valid: false, message: `Enter the ${label} between ${lo} and ${hi}.` };
    }
  }
  // spec-v1760: a value below the floor lib/bounds.js declares answered; no finder had driven a floor. A blank stays blank.
  { const f = bicarb === null ? null : boundsAdvisory('bicarbonate', bicarb); if (f) return { valid: false, message: f }; }

  const refuse = (message) => ({ valid: false, message, ketoneNote: KETONE_NOTE, scopeNote: SCOPE_NOTE, note: DKA_NOTE });
  if (ketone === null) {
    return refuse(`Enter the blood beta-hydroxybutyrate in mmol/L. Resolution needs it below ${KETONE_MAX}, with a venous pH of ${PH_MIN} or more or a bicarbonate of ${BICARB_MIN} mmol/L or more.`);
  }
  const ketoneMet = ketone < KETONE_MAX;
  const phMet = ph !== null && ph >= PH_MIN;
  const bicarbMet = bicarb !== null && bicarb >= BICARB_MIN;
  // A ketone at or above 0.6 decides "not resolved" by itself. Below it, the acid-base half is
  // still needed, and a blank pH and bicarbonate are not a met one.
  if (ketoneMet && ph === null && bicarb === null) {
    return refuse(`Enter the venous pH or the serum bicarbonate. With a ketone below ${KETONE_MAX}, resolution also needs a pH of ${PH_MIN} or more or a bicarbonate of ${BICARB_MIN} mmol/L or more.`);
  }
  const acidBaseMet = phMet || bicarbMet;
  const resolved = ketoneMet && acidBaseMet;

  const metParts = [];
  if (ketoneMet) metParts.push(`a ketone of ${ketone} mmol/L, below ${KETONE_MAX}`);
  if (phMet) metParts.push(`a venous pH of ${ph}, at or above ${PH_MIN}`);
  if (bicarbMet) metParts.push(`a bicarbonate of ${bicarb} mmol/L, at or above ${BICARB_MIN}`);

  let action;
  if (resolved) {
    action = `Resolved: ${metParts[0]}, with ${metParts.slice(1).join(' and ')}.`;
  } else if (!ketoneMet) {
    action = `Not resolved: the ketone of ${ketone} mmol/L is not below ${KETONE_MAX}.`;
  } else {
    const shown = [ph !== null ? `the venous pH of ${ph} is below ${PH_MIN}` : null, bicarb !== null ? `the bicarbonate of ${bicarb} mmol/L is below ${BICARB_MIN}` : null].filter(Boolean).join(' and ');
    action = `Not resolved: the ketone is below ${KETONE_MAX}, but ${shown}.`;
  }

  // One of the pair blank and the other unmet: the blank one could still meet it.
  const missingNote = ketoneMet && !acidBaseMet && (ph === null || bicarb === null)
    ? `The ${ph === null ? 'venous pH' : 'bicarbonate'} is not entered. Either one is enough, so it could still meet the definition; a value that is missing is not a value that is met.`
    : null;
  const glucoseNote = glucose === null
    ? `The glucose is not part of the definition, but the consensus adds that it should ideally also be below ${GLUCOSE_MAX} mg/dL.`
    : glucose < GLUCOSE_MAX
      ? `The glucose of ${glucose} mg/dL is below ${GLUCOSE_MAX}, as the consensus would ideally have it.`
      : `The glucose of ${glucose} mg/dL is not below ${GLUCOSE_MAX}. It does not decide resolution, but the consensus would ideally have it there too.`;
  const overlapNote = resolved
    ? `Resolution is not the moment the infusion stops. Basal-bolus insulin is started ${OVERLAP_HOURS} hours before the intravenous insulin is stopped.`
    : null;

  return {
    valid: true,
    glucoseMgDl: glucose,
    betaHydroxybutyrate: ketone,
    bicarbonate: bicarb,
    venousPh: ph,
    ketoneMet,
    phMet,
    bicarbMet,
    resolved,
    action,
    missingNote,
    glucoseNote,
    ketoneNote: KETONE_NOTE,
    overlapNote,
    scopeNote: SCOPE_NOTE,
    abnormal: !resolved,
    bandLabel: resolved ? 'Resolved' : 'Not resolved',
    band: action,
    detail: `Resolution is a blood ketone below ${KETONE_MAX} mmol/L together with a venous pH of ${PH_MIN} or more or a bicarbonate of ${BICARB_MIN} mmol/L or more. The anion gap is not used, and basal-bolus insulin is started before the infusion comes down.`,
    note: DKA_NOTE,
  };
}
