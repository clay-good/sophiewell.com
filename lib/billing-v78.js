// spec-v78 §2: the MPFS reimbursement engine -- five deterministic, cited
// Medicare Physician Fee Schedule calculators (spec-v77 billing & coding
// program, Group B "Billing & Reimbursement"). Each is a pure function over a
// handful of inputs: RVUs + GPCI + conversion factor for the base allowed
// amount, then the fixed-order reductions the line's modifiers and MPFS policy
// indicators trigger (multiple-procedure, bilateral, assistant/co/team surgeon,
// and the 2% sequestration cut).
//
// Money is integer cents end-to-end (spec-v78 §3): every compute works in cents
// and the renderer formats once at the edge through fmt() (lib/num.js), so no
// float toFixed leak and no NaN/Infinity can reach the DOM (spec-v59 output
// safety). Indicators GATE rather than guess: every not-payable / does-not-apply
// indicator path returns an explicit { payable: false, note } object, never a
// silent $0 or a wrong percentage. Bad numeric inputs throw TypeError/RangeError
// (caught by the view's safe() wrapper), never an Invalid Date or wrong number.
//
// Dated constants (the PFS conversion factor, the 2% sequestration rate, the
// 16% / 62.5% surgical percentages, the 100/50/50 and 150% reduction factors)
// are carried as named values here and ledger-tracked in pa-staleness-ledger.json
// (ruleFamily "billing-v78"); check-pa-staleness guards their currency in CI.

import { num, wholeFault } from './num.js';

// --- dated constants (ruleFamily billing-v78) --------------------------------
// CY2026 CMS PFS conversion factor (dollars per RVU), the nonqualifying-APM
// factor from the CY2026 PFS Final Rule (CMS-1832-F); qualifying APM
// participants get $33.5675. (This held the CY2024 $32.7442 until 2026-09-29.)
// Overridable per call to model a non-Medicare contract priced as a
// percentage of the fee schedule.
export const PFS_CONVERSION_FACTOR_CY2026 = 33.4009;
// The nonqualifying-APM factor by calendar year of service. CY2027: $32.6286 (qualifying APM $32.9548),
// CY 2027 PFS Final Rule, 91 FR 70992 (FR Doc. 2026-22743, November 9, 2026), read 2026-12-07; the same
// figures as the RVU27A file in data/mpfs.
export const PFS_CONVERSION_FACTOR_BY_YEAR = Object.freeze({ 2026: PFS_CONVERSION_FACTOR_CY2026, 2027: 32.6286 });
// The factor on file for a year: that year's, or the latest earlier one, with the year it belongs to, so a
// form can say which year it starts from. null before the first year on file.
export function conversionFactorFor(year, table = PFS_CONVERSION_FACTOR_BY_YEAR) {
  const on = Object.keys(table).map(Number).filter((y) => y <= year).sort((a, b) => b - a);
  return on.length ? { year: on[0], cf: table[on[0]] } : null;
}
// Medicare sequestration: 2% of the program-payment portion (Budget Control Act
// of 2011 §251A), applied AFTER deductible and coinsurance.
export const SEQUESTRATION_PCT = 2;
// CMS Pub. 100-04 Ch. 12 surgical payment percentages.
export const ASSISTANT_SURGEON_PCT = 16;   // mod 80/81/82/AS, of the primary fee
export const CO_SURGEON_PCT = 62.5;        // mod 62, to EACH co-surgeon
export const MULTIPLE_PROCEDURE_SUBSEQUENT_PCT = 50; // 100% highest, 50% each subsequent
export const BILATERAL_PCT = 150;          // indicator 1: 150% of the fee for the pair

// dollarsToCents(d) -> integer cents. Throws on a non-finite / negative dollar
// value so a bad fee can never become a silently-wrong amount.
export function dollarsToCents(dollars) {
  num('amount', dollars, { min: 0 });
  return Math.round(dollars * 100);
}

// roundCentsPct(cents, pct) -> integer cents of `pct` percent of `cents`. One
// rounding, at the edge, so composing reductions stays exact.
function roundCentsPct(cents, pct) {
  return Math.round((cents * pct) / 100);
}

// --- 2.1 rvu-payment ---------------------------------------------------------
// MPFS allowed = [ workRVU*workGPCI + peRVU*peGPCI + mpRVU*mpGPCI ] * CF.
// Computes both the non-facility and facility allowed amounts (the PE RVU
// differs by site of service) and the site-of-service differential (the dollars
// gained/lost moving the service into a facility). Money is integer cents.
export function rvuPayment({
  workRvu, peRvuNonFacility, peRvuFacility, mpRvu,
  workGpci, peGpci, mpGpci, conversionFactor, units = 1,
}) {
  num('workRvu', workRvu, { min: 0 });
  num('peRvuNonFacility', peRvuNonFacility, { min: 0 });
  num('peRvuFacility', peRvuFacility, { min: 0 });
  num('mpRvu', mpRvu, { min: 0 });
  num('workGpci', workGpci, { min: 0 });
  num('peGpci', peGpci, { min: 0 });
  num('mpGpci', mpGpci, { min: 0 });
  num('conversionFactor', conversionFactor, { min: 0 });
  num('units', units, { min: 1, max: 1000 });
  // spec-v1726: a fraction of a unit, minute or administration is refused, not rounded (owner decision 2026-11-15).
  const frac = wholeFault([['the units', units]]);
  if (frac) throw new RangeError(frac);
  const u = Math.round(units);

  const adjWork = workRvu * workGpci;
  const adjPeNonFacility = peRvuNonFacility * peGpci;
  const adjPeFacility = peRvuFacility * peGpci;
  const adjMp = mpRvu * mpGpci;

  const totalRvuNonFacility = adjWork + adjPeNonFacility + adjMp;
  const totalRvuFacility = adjWork + adjPeFacility + adjMp;

  const nonFacilityCents = Math.round(totalRvuNonFacility * conversionFactor * 100) * u;
  const facilityCents = Math.round(totalRvuFacility * conversionFactor * 100) * u;
  // Positive = the non-facility line pays more (PE is reduced in a facility).
  const siteDifferentialCents = nonFacilityCents - facilityCents;

  return {
    adjWork, adjPeNonFacility, adjPeFacility, adjMp,
    totalRvuNonFacility, totalRvuFacility,
    nonFacilityCents, facilityCents, siteDifferentialCents,
    units: u,
  };
}

// --- 2.2 mppr -- multiple-procedure payment reduction ------------------------
// Surgical: 100% of the highest-fee line, `subsequentPct` (default 50%) of each
// subsequent line, ranked by fee. Endoscopy base rule: highest paid full, each
// subsequent endoscopy = its fee minus the endoscopic base value. Returns the
// re-ranked lines with per-line and total expected allowed, and the dollars the
// reduction withholds. lines: [{ feeCents }]; feeCents is a non-negative integer.
// Surgical (Ch. 12 40.6, indicator 2, re-read October 7, 2026): the reduction covers the first five ranked
// procedures; the sixth and later are suspended for manual review and paid "by report", never below 50% of the
// full amount. Those lines carry `byReport: true` and their 50% is a floor, so the total is a minimum.
export function mppr({ lines, mode = 'surgical', subsequentPct = MULTIPLE_PROCEDURE_SUBSEQUENT_PCT, baseFeeCents = 0 }) {
  if (!Array.isArray(lines) || lines.length === 0) {
    throw new TypeError('mppr requires a non-empty lines array');
  }
  const fees = lines.map((l, i) => {
    const c = l && l.feeCents;
    num(`lines[${i}].feeCents`, c, { min: 0 });
    return Math.round(c);
  });
  num('subsequentPct', subsequentPct, { min: 0, max: 100 });
  num('baseFeeCents', baseFeeCents, { min: 0 });

  // Rank by fee, highest first; keep the original index so the caller can map back.
  const ranked = fees
    .map((feeCents, index) => ({ feeCents, index }))
    .sort((a, b) => b.feeCents - a.feeCents);

  const isEndoscopy = mode === 'endoscopy';
  const base = Math.round(baseFeeCents);

  const resultLines = ranked.map((r, rank) => {
    let allowedCents;
    let appliedPct;
    if (rank === 0) {
      allowedCents = r.feeCents;
      appliedPct = 100;
    } else if (isEndoscopy) {
      // Endoscopy base rule: pay the difference over the endoscopic base value.
      allowedCents = Math.max(0, r.feeCents - base);
      appliedPct = r.feeCents > 0 ? Math.round((allowedCents / r.feeCents) * 100) : 0;
    } else {
      allowedCents = roundCentsPct(r.feeCents, subsequentPct);
      appliedPct = subsequentPct;
    }
    const byReport = mode === 'surgical' && rank >= 5;
    return { rank: rank + 1, originalIndex: r.index, feeCents: r.feeCents, allowedCents, appliedPct, ...(byReport ? { byReport: true } : {}) };
  });

  const fullCents = fees.reduce((a, b) => a + b, 0);
  const allowedTotalCents = resultLines.reduce((a, l) => a + l.allowedCents, 0);
  const withheldCents = fullCents - allowedTotalCents;

  const byReportLines = resultLines.filter((l) => l.byReport).length;
  return {
    mode, lines: resultLines, fullCents, allowedTotalCents, withheldCents,
    ...(byReportLines ? { atLeast: true, note: `More than five procedures: ${byReportLines === 1 ? 'ranked line 6 is' : `ranked lines 6 to ${resultLines.length} are`} suspended for manual review and paid by report, never below 50% of the fee, so the total shown is a minimum (Ch. 12 40.6).` } : {}),
  };
}

// --- 2.3 bilateral-pay -- modifier 50 by MPFS BILAT SURG indicator -----------
// 0 = the 150% adjustment does not apply: both sides together are paid at 100% of the single-code fee;
// 1 = 150% of the fee for the pair; 2 = already priced as bilateral (100%); 3 = pay each side at full (200%);
// 9 = concept does not apply. 4 to 8 are not defined and are refused.
// spec-v2013: indicator 0 read "modifier 50 not payable" with no amount, but the RVU27A file layout (field
// "Bilateral Surgery", position 117) and Pub. 100-04 Ch. 12 40.7.C.3 both pay a 0-indicator code billed with 50 or
// RT/LT at the lower of the total charge or 100% of the fee for a single code.
export function bilateralPay({ feeCents, indicator }) {
  num('feeCents', feeCents, { min: 0 });
  const ind = Math.round(num('indicator', indicator, { min: 0, max: 9 }));
  if (![0, 1, 2, 3, 9].includes(ind)) throw new RangeError('The bilateral indicator is 0, 1, 2, 3, or 9.');
  const fee = Math.round(feeCents);
  if (ind === 0) {
    return { payable: true, indicator: ind, factorPct: 100, allowedCents: fee,
      note: 'Indicator 0: the 150% bilateral adjustment does not apply. If the code is billed with modifier 50 (or RT and LT), both sides together are paid at the lower of the total charge or 100% of the fee for one code. Codes in this group are usually not bilateral, so modifier 50 is normally not used.' };
  }
  if (ind === 1) {
    return { payable: true, indicator: ind, factorPct: 150, allowedCents: roundCentsPct(fee, 150),
      note: 'Indicator 1: pay 150% of the fee schedule for the bilateral pair (bill one line, modifier 50, one unit).' };
  }
  if (ind === 2) {
    return { payable: true, indicator: ind, factorPct: 100, allowedCents: fee,
      note: 'Indicator 2: the fee is already adjusted for the bilateral procedure; pay 100% (do not add 50% on top).' };
  }
  if (ind === 3) {
    return { payable: true, indicator: ind, factorPct: 200, allowedCents: roundCentsPct(fee, 200),
      note: 'Indicator 3: pay each side at the full fee (200% total); the bilateral reduction does not apply.' };
  }
  return { payable: false, indicator: ind, factorPct: null, allowedCents: null,
    note: 'Indicator 9: the bilateral concept does not apply to this code -- modifier 50 is not used.' };
}

// --- 2.4 multi-surgeon-pay -- assistant / co-surgeon / team-surgeon ----------
// role: 'assistant' (mod 80/81/82, a physician) = 16% of the primary fee; 'npp-assistant' (mod AS, a PA, NP or
// CNS) = 85% of that 16%, i.e. 13.6% (Ch. 12 110.2 and 120.1); 'co' (mod 62) = 62.5% to each co-surgeon;
// 'team' (mod 66) = by report (carrier-priced). The code's matching surgical indicator gates whether the role is
// payable at all, and the assistant field reads differently from the co- and team-surgeon fields
// (RVU27A file layout, positions 118 to 120, read 2026-12-15):
//   ASST SURG: 0 = paid only with documentation of medical necessity; 1 = statutory restriction, never paid;
//              2 = may be paid; 9 = concept does not apply.
//   CO SURG / TEAM SURG: 0 = not permitted; 1 = paid with documentation; 2 = permitted; 9 = does not apply.
// spec-v2013: the assistant role used the co/team reading, so a statutory-restricted (1) code read "payable with
// documentation" and a 0 code read "not payable"; and AS was paid the physician 16%.
export const NPP_ASSISTANT_SURGEON_PCT = 13.6;
export function multiSurgeonPay({ feeCents, role, indicator }) {
  num('feeCents', feeCents, { min: 0 });
  const ind = Math.round(num('indicator', indicator, { min: 0, max: 9 }));
  if (![0, 1, 2, 9].includes(ind)) throw new RangeError('The surgical indicator is 0, 1, 2, or 9.');
  const fee = Math.round(feeCents);
  const r = String(role);
  if (!['assistant', 'npp-assistant', 'co', 'team'].includes(r)) {
    throw new TypeError('role must be one of: assistant, npp-assistant, co, team');
  }
  const isAssistant = r === 'assistant' || r === 'npp-assistant';

  if (ind === 9) {
    return { payable: false, role: r, factorPct: null, allowedCents: null, byReport: false,
      note: 'Indicator 9: the concept does not apply to this code -- this role is not used here.' };
  }
  if (isAssistant && ind === 1) {
    return { payable: false, role: r, factorPct: null, allowedCents: null, byReport: false,
      note: 'Assistant indicator 1: the statutory payment restriction applies -- an assistant at surgery is never paid for this code.' };
  }
  if (!isAssistant && ind === 0) {
    return { payable: false, role: r, factorPct: null, allowedCents: null, byReport: false,
      note: `Indicator 0: ${r === 'co' ? 'co-surgeons are' : 'a surgical team is'} not permitted for this code.` };
  }
  const docNote = (isAssistant ? ind === 0 : ind === 1)
    ? ` Indicator ${ind}: payable only with supporting documentation of medical necessity.` : '';

  if (r === 'assistant') {
    return { payable: true, role: r, factorPct: ASSISTANT_SURGEON_PCT, allowedCents: roundCentsPct(fee, ASSISTANT_SURGEON_PCT), byReport: false,
      note: `Physician assistant at surgery (modifier 80, 81, or 82): ${ASSISTANT_SURGEON_PCT}% of the primary fee.` + docNote };
  }
  if (r === 'npp-assistant') {
    return { payable: true, role: r, factorPct: NPP_ASSISTANT_SURGEON_PCT, allowedCents: roundCentsPct(fee, NPP_ASSISTANT_SURGEON_PCT), byReport: false,
      note: `PA, NP, or CNS assistant at surgery (modifier AS): 85% of the physician's 16%, which is ${NPP_ASSISTANT_SURGEON_PCT}% of the primary fee.` + docNote };
  }
  if (r === 'co') {
    return { payable: true, role: r, factorPct: CO_SURGEON_PCT, allowedCents: roundCentsPct(fee, CO_SURGEON_PCT), byReport: false,
      note: `Co-surgeon (modifier 62): ${CO_SURGEON_PCT}% of the fee to EACH of the two surgeons.` + docNote };
  }
  return { payable: true, role: r, factorPct: null, allowedCents: null, byReport: true,
    note: 'Team surgeon (modifier 66): by report -- carrier-priced from the operative documentation; no fixed percentage.' + docNote };
}

// --- 2.5 sequestration-adjust -- the 2% Medicare sequestration cut -----------
// The 2% reduction applies to the program-payment portion (allowed minus the
// beneficiary's deductible + coinsurance), NEVER to the allowed amount or the
// patient's cost-share. The last reduction in the chain. seqPct overridable to
// model the suspended/phased rates Congress has set in the past.
// spec-v1143: the beneficiary cost-share defaulted to 0, which makes the WHOLE
// allowed the program-payment portion and the 2% cut proportionally larger --
// silently. Zero is a real case (a preventive service with no cost-share), so
// the default stays and the reading names it (rule 21).
export function sequestrationAdjust({ allowedCents, patientResponsibilityCents, seqPct = SEQUESTRATION_PCT }) {
  const patientStated = patientResponsibilityCents !== null && patientResponsibilityCents !== undefined && patientResponsibilityCents !== '';
  if (!patientStated) patientResponsibilityCents = 0;
  num('allowedCents', allowedCents, { min: 0 });
  num('patientResponsibilityCents', patientResponsibilityCents, { min: 0 });
  num('seqPct', seqPct, { min: 0, max: 100 });
  const allowed = Math.round(allowedCents);
  const patient = Math.round(patientResponsibilityCents);
  if (patient > allowed) {
    throw new RangeError('patient responsibility cents cannot exceed allowed cents');
  }
  const programPaymentCents = allowed - patient;
  const sequestrationCents = roundCentsPct(programPaymentCents, seqPct);
  const netPaymentCents = programPaymentCents - sequestrationCents;
  return {
    allowedCents: allowed, patientResponsibilityCents: patient, patientStated,
    programPaymentCents, sequestrationCents, netPaymentCents, seqPct,
    note: patientStated ? null
      : 'The beneficiary deductible and coinsurance were not entered, so the whole allowed is treated as the program-payment portion -- the 2% cut is taken on all of it, and any cost-share on this line would make it smaller.',
  };
}
