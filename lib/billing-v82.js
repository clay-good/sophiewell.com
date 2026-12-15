// spec-v82 §2: Patient responsibility & coordination of benefits -- four
// deterministic, cited calculators for the numbers on the statement the patient
// actually reads (spec-v77 billing & coding program, Group C "Patient Bill &
// Insurance Tools"). spec-v78 computes what the *payer* pays; this computes what
// the *patient* owes.
//
//   2.1 medicareCostShare -- Part A / Part B / SNF beneficiary liability
//   2.2 cobCalc           -- coordination of benefits / Medicare Secondary Payer
//   2.3 allowedAmount     -- contractual write-off vs patient balance
//   2.4 nsaCostShare      -- No Surprises Act QPA-based patient cost-share
//
// Money is integer cents end-to-end (spec-v82 §3): every function works in cents
// and the renderer formats once at the edge through fmt() (lib/num.js), so no
// float toFixed leak and no NaN/Infinity can reach the DOM (spec-v59 output
// safety). dollarsToCents is shared with lib/billing-v78.js. The
// deductible-then-coinsurance ordering is encoded once (deductible consumed
// first, coinsurance on the remainder) and never produces a negative balance:
// a charge below the deductible, a zero allowed, and a paid-exceeds-allowed
// input each return a note, never a negative number.
//
// The protection / coverage / network gate is HARD, not advisory (spec-v82 §3):
// nsaCostShare and allowedAmount refuse to apply the cap / contractual write-off
// when the service isn't protected / the provider isn't in network, rather than
// defaulting to the patient-favorable answer -- the wrong default here is a
// compliance problem in both directions. The four COB methods are four named
// code paths; the tool never silently picks one.
//
// Dated constants (the CY2026 Part A/B deductibles and coinsurance, the SNF
// daily amount, the 20% Part B coinsurance) are carried as named values here and
// ledger-tracked in pa-staleness-ledger.json (ruleFamily "billing-v82");
// check-pa-staleness guards their currency in CI. Every money input is
// overridable per call so a user can reconcile a prior-year claim.

import { num, money } from './num.js';
import { dollarsToCents } from './billing-v78.js';
import { todayUtc } from './pa/date.js';

export { dollarsToCents };

// --- dated constants (ruleFamily billing-v82) --------------------------------
// CMS CY2026 Medicare cost-sharing amounts (announced 2025-11-14), in integer
// cents. The day-banded Part A figures are the statutory fractions of the
// inpatient deductible (1/4 for days 61-90, 1/2 for lifetime-reserve, 1/8 for
// SNF days 21-100). Each is overridable per call for a prior-year reconciliation.
export const PART_A_INPATIENT_DEDUCTIBLE_CY2026 = 173600; // $1,736 per benefit period
export const PART_A_COINS_DAYS_61_90_CY2026 = 43400;      // $434/day, days 61-90
export const PART_A_COINS_LIFETIME_RESERVE_CY2026 = 86800; // $868/day, days 91+ (LRD)
export const SNF_COINS_DAYS_21_100_CY2026 = 21700;        // $217/day, SNF days 21-100
export const PART_B_DEDUCTIBLE_CY2026 = 28300;            // $283 annual
export const PART_B_COINSURANCE_PCT = 20;                 // 20% of the allowed

// The same amounts by calendar year. The tool used the CY2026 figures for every date, so from
// January 1, 2027 it would have priced a 2027 claim on 2026 deductibles without saying so. The
// year comes from the input, or from today; a year with no published row asks for the amount
// rather than borrowing another year's. CY2027: CMS fact sheet "2027 Medicare Parts A & B
// Premiums and Deductibles", November 17, 2026, read 2026-12-07 ($1,776; $444; $888; $222; $292).
export const MEDICARE_COST_SHARE = {
  2026: { partADeductible: PART_A_INPATIENT_DEDUCTIBLE_CY2026, coins6190: PART_A_COINS_DAYS_61_90_CY2026, coinsLrd: PART_A_COINS_LIFETIME_RESERVE_CY2026, snfDaily: SNF_COINS_DAYS_21_100_CY2026, partBDeductible: PART_B_DEDUCTIBLE_CY2026 },
  2027: { partADeductible: 177600, coins6190: 44400, coinsLrd: 88800, snfDaily: 22200, partBDeductible: 29200 },
};
const COST_SHARE_LABEL = {
  partADeductible: 'Part A inpatient deductible', coins6190: 'Part A daily coinsurance for days 61-90',
  coinsLrd: 'Part A lifetime-reserve daily coinsurance', snfDaily: 'SNF daily coinsurance for days 21-100',
  partBDeductible: 'Part B deductible remaining',
};
function costShareYear(input, now) {
  const raw = input && input.year;
  if (raw === undefined || raw === null || String(raw).trim() === '') return todayUtc(now).getUTCFullYear();
  const y = Number(String(raw).trim());
  if (!Number.isInteger(y) || y < 1966 || y > 2100) throw new RangeError('Enter the year of service as a four-digit year.');
  return y;
}
// The entered amount when there is one, else the year's published amount, else a refusal naming it.
function costShareAmount(key, entered, year) {
  if (entered != null) return entered;
  const row = MEDICARE_COST_SHARE[year];
  if (!row) throw new RangeError(`CMS cost-sharing amounts for ${year} are not on file (2026 and 2027 are). Enter the ${COST_SHARE_LABEL[key]} for ${year}.`);
  return row[key];
}

// Round `pct` percent of `cents` to integer cents. One rounding, at the edge.
function roundCentsPct(cents, pct) {
  return Math.round((cents * pct) / 100);
}

// Apply a remaining deductible then coinsurance to an allowed amount, in cents.
// Deductible is consumed first (capped at the allowed -- a charge below the
// deductible never produces a negative coinsurance base), coinsurance is taken
// on the remainder, an optional flat copay is added, and the patient total is
// capped at the allowed so it can never exceed the recognized amount.
function deductibleThenCoinsurance(allowedCents, deductibleRemainingCents, coinsurancePct, copayCents) {
  const deductibleApplied = Math.min(deductibleRemainingCents, allowedCents);
  const afterDeductible = allowedCents - deductibleApplied;
  const coinsuranceCents = roundCentsPct(afterDeductible, coinsurancePct);
  const patientCents = Math.min(allowedCents, deductibleApplied + coinsuranceCents + copayCents);
  return { deductibleApplied, afterDeductible, coinsuranceCents, copayCents, patientCents };
}

// spec-v1142: a benefit term nobody entered is not a term of zero.
//
// Each of the three cost-share terms defaults to 0 because a real benefit design
// can genuinely have any ONE of them at zero -- a copay-only plan has no
// coinsurance, a met deductible has nothing remaining. A design with ALL THREE
// at zero is not a design: it is an empty form, and the answer it produced was
// "the patient owes $0.00" with the plan paying the whole allowed. That is the
// reassuring reading, and it is the one that can be wrong (rule 1 and rule 2,
// docs/product-decisions.md).
//
// So the terms stay individually optional and the SET is required: state one and
// the tool answers, state none and it says what it is missing rather than
// concluding a balance of zero from it.
const stated = (v) => v !== null && v !== undefined && v !== '';
function anyCostShareStated(input) {
  return stated(input.deductibleRemainingCents)
    || stated(input.coinsurancePct)
    || stated(input.copayCents);
}

const COST_SHARE_ASK = 'Enter the remaining deductible, the coinsurance percentage, or the copay: none of the three was entered, and a benefit design with no cost-share at all is not one -- the patient balance cannot be computed from it and is not zero.';

// =============================================================================
// 2.1 medicare-cost-share -- Part A & Part B patient liability
// =============================================================================
// SSA Title XVIII; the annual CMS Medicare cost-sharing amounts. Part B: annual
// deductible then 20% of the Medicare-approved amount. Part A inpatient: the
// per-benefit-period deductible (days 1-60), then $434/day (days 61-90), then
// the lifetime-reserve daily amount (days 91+, up to 60 LRD). SNF: the day-21-100
// daily coinsurance. The number a Medicare patient is actually charged, BEFORE
// any Medigap / secondary coverage (which cob-calc then applies).
export function medicareCostShare(input, now) {
  const part = String(input && input.part || '').trim().toUpperCase();
  if (part !== 'A' && part !== 'B' && part !== 'SNF') throw new TypeError('part must be one of: B, A, SNF');
  const year = costShareYear(input, now);
  const yearText = MEDICARE_COST_SHARE[year] ? `the CMS CY${year} amounts` : `the amounts entered for ${year}`;

  if (part === 'B') {
    const allowedCents = Math.round(num('allowedCents', input.allowedCents, { min: 0, max: 1e11 }));
    const deductibleRemainingCents = Math.round(num('deductibleRemainingCents',
      costShareAmount('partBDeductible', input.deductibleRemainingCents, year), { min: 0, max: 1e9 }));
    const coinsurancePct = num('coinsurancePct',
      input.coinsurancePct == null ? PART_B_COINSURANCE_PCT : input.coinsurancePct, { min: 0, max: 100 });
    const b = deductibleThenCoinsurance(allowedCents, deductibleRemainingCents, coinsurancePct, 0);
    // spec-v1940: say when the deductible was ASSUMED rather than entered. costShareAmount falls
    // back to the published annual figure by design, and the form's label says so -- but the label
    // is not in the answer, and an agent reads only the answer. The fallback was unreachable from
    // either surface until this chunk, because a blank arrived here as a stated 0 (mcp/fields.js
    // handed the field's `to` transform a null and usd(null) is 0), so the tile assumed the
    // deductible was MET. It now assumes the published figure, which is the sourced and
    // conservative direction, and this sentence is what keeps it from being a silent one.
    const dedAssumed = !stated(input.deductibleRemainingCents) && deductibleRemainingCents > 0;
    const dedFooting = dedAssumed
      ? ` The remaining deductible was not entered, so the full CY${year} Part B deductible of `
        + `$${money(deductibleRemainingCents / 100)} is assumed; enter what is left of it if some has been met.`
      : '';
    return {
      part: 'B',
      year,
      allowedCents,
      deductibleAppliedCents: b.deductibleApplied,
      coinsuranceCents: b.coinsuranceCents,
      patientCents: b.patientCents,
      programPaysCents: allowedCents - b.patientCents,
      note: allowedCents === 0
        ? 'Zero Medicare-approved amount: nothing to apportion -- enter the approved amount for the service.'
        : `Part B, ${year} (${yearText}): ${b.deductibleApplied > 0 ? 'apply the remaining deductible, then ' : ''}${coinsurancePct}% of the approved amount above the deductible. This is the patient share BEFORE any Medigap / secondary coverage -- run cob-calc to coordinate it.${dedFooting}`,
    };
  }

  if (part === 'A') {
    const lengthOfStay = Math.round(num('lengthOfStay', input.lengthOfStay, { min: 0, max: 1000 }));
    const deductibleApplies = input.deductibleApplies !== false; // default: not yet met this benefit period
    const lifetimeReserveElected = Math.round(num('lifetimeReserveElected',
      input.lifetimeReserveElected == null ? 0 : input.lifetimeReserveElected, { min: 0, max: 60 }));
    const deductibleCents = Math.round(num('inpatientDeductibleCents',
      costShareAmount('partADeductible', input.inpatientDeductibleCents, year), { min: 0, max: 1e9 }));
    const coins6190Cents = Math.round(num('coins6190Cents',
      costShareAmount('coins6190', input.coins6190Cents, year), { min: 0, max: 1e9 }));
    const coinsLrdCents = Math.round(num('coinsLrdCents',
      costShareAmount('coinsLrd', input.coinsLrdCents, year), { min: 0, max: 1e9 }));

    const deductible = (lengthOfStay >= 1 && deductibleApplies) ? deductibleCents : 0;
    const days6190 = Math.min(Math.max(lengthOfStay - 60, 0), 30);
    const coins6190 = days6190 * coins6190Cents;
    const daysBeyond90 = Math.max(lengthOfStay - 90, 0);
    const lrdUsed = Math.min(daysBeyond90, lifetimeReserveElected);
    const coinsLrd = lrdUsed * coinsLrdCents;
    const uncoveredDays = daysBeyond90 - lrdUsed; // patient pays ALL costs (not computable per-day here)
    const patientCents = deductible + coins6190 + coinsLrd;
    return {
      part: 'A',
      year,
      lengthOfStay,
      deductibleCents: deductible,
      days6190, coins6190Cents: coins6190,
      lrdUsed, coinsLrdCents: coinsLrd,
      uncoveredDays,
      patientCents,
      note: `Part A inpatient, ${lengthOfStay} day(s), ${year} (${yearText}): ${deductible > 0 ? 'the per-benefit-period deductible (days 1-60), ' : ''}${days6190 > 0 ? `${days6190} day(s) of $${(coins6190Cents / 100).toFixed(0)}/day coinsurance (days 61-90), ` : ''}${lrdUsed > 0 ? `${lrdUsed} lifetime-reserve day(s), ` : ''}plus any inpatient services not covered.${uncoveredDays > 0 ? ` WARNING: ${uncoveredDays} day(s) past day 90 with no lifetime-reserve days elected -- the patient is liable for ALL costs of those days (not computed here).` : ''}`,
    };
  }

  {
    // part === 'SNF' (checked on entry).
    const snfDays = Math.round(num('snfDays', input.snfDays, { min: 0, max: 1000 }));
    const snfDailyCents = Math.round(num('snfDailyCents',
      costShareAmount('snfDaily', input.snfDailyCents, year), { min: 0, max: 1e9 }));
    const eligibleDays = Math.min(Math.max(snfDays - 20, 0), 80); // days 21-100
    const patientCents = eligibleDays * snfDailyCents;
    const uncoveredDays = Math.max(snfDays - 100, 0);
    return {
      part: 'SNF',
      year,
      snfDays,
      coinsuranceDays: eligibleDays,
      snfDailyCents,
      uncoveredDays,
      patientCents,
      note: `SNF, ${snfDays} day(s), ${year} (${yearText}): days 1-20 are $0, days 21-100 are $${money(snfDailyCents / 100)}/day (${eligibleDays} day(s) here).${uncoveredDays > 0 ? ` WARNING: ${uncoveredDays} day(s) past day 100 -- Medicare covers nothing; the patient is liable for ALL costs of those days.` : ''}`,
    };
  }
}

// =============================================================================
// 2.2 cob-calc -- coordination of benefits / Medicare Secondary Payer
// =============================================================================
// 42 CFR Part 411 and CMS Pub. 100-05 (MSP Manual). The standard COB methods --
// lesser-of, come-out-whole (benefits-less-paid), non-duplication -- and the MSP
// calculation. Re-read October 7, 2026: the MSP branch is 42 CFR 411.33(a)'s lowest
// of three (its example (b) is a test); lesser-of is the NAIC COB model's secondary
// rule (what the plan would pay as primary, applied to the unpaid allowable expense,
// total at most 100% of it; N.D. Admin. Code 45-08-01.2-05), with the primary's
// allowed amount as the allowable expense on a claim contracted with the primary.
// Come-out-whole and non-duplication are plan-contract methods no regulation defines. Each is a NAMED code path; the tool never silently picks a method.
// On a contracted claim the patient responsibility after the primary is the
// primary allowed minus what the primary paid (the charge-minus-allowed gap is a
// contractual write-off, not patient debt -- see allowed-amount).
export const COB_METHODS = Object.freeze(['lesser-of', 'come-out-whole', 'non-duplication', 'msp']);

export function cobCalc(input) {
  const method = String(input && input.method || '').trim().toLowerCase();
  if (!COB_METHODS.includes(method)) {
    throw new TypeError(`method must be one of: ${COB_METHODS.join(', ')}`);
  }
  const billedChargeCents = Math.round(num('billedChargeCents', input.billedChargeCents, { min: 0, max: 1e11 }));
  const primaryAllowedCents = Math.round(num('primaryAllowedCents', input.primaryAllowedCents, { min: 0, max: 1e11 }));
  const primaryPaidCents = Math.round(num('primaryPaidCents', input.primaryPaidCents, { min: 0, max: 1e11 }));
  const secondaryAllowedCents = Math.round(num('secondaryAllowedCents', input.secondaryAllowedCents, { min: 0, max: 1e11 }));
  const secondaryWouldPayCents = Math.round(num('secondaryWouldPayCents',
    input.secondaryWouldPayCents == null ? 0 : input.secondaryWouldPayCents, { min: 0, max: 1e11 }));

  if (primaryPaidCents > primaryAllowedCents) {
    throw new RangeError('primary paid cents cannot exceed primary allowed cents');
  }
  if (secondaryWouldPayCents > secondaryAllowedCents) {
    throw new RangeError('secondary would pay cents cannot exceed secondary allowed cents');
  }

  // spec-v1142: three of the four methods are DEFINED by what the secondary
  // would have paid as primary -- lesser-of takes the lower of it and the
  // balance, non-duplication takes it minus the primary payment, MSP takes the
  // lowest of it and two caps. Defaulting it to 0 made all three pay $0 and
  // hand the patient the whole balance the primary left, from a field nobody
  // entered. Come-out-whole does not use it and stays optional.
  if (method !== 'come-out-whole' && !stated(input.secondaryWouldPayCents)) {
    throw new RangeError(`the ${method} method is defined by what the secondary would pay as primary -- enter it; a blank one is not a benefit of zero`);
  }

  // Patient responsibility left by the primary on the contracted claim.
  const patientAfterPrimaryCents = primaryAllowedCents - primaryPaidCents;

  let secondaryPaysCents;
  let methodNote;
  if (method === 'lesser-of') {
    // Lesser of the patient's remaining balance OR what the secondary would have
    // paid as primary.
    secondaryPaysCents = Math.min(patientAfterPrimaryCents, secondaryWouldPayCents);
    methodNote = 'Lesser-of: the secondary pays the lower of the balance the primary left or what it would have paid as the primary payer.';
  } else if (method === 'come-out-whole') {
    // Benefits-less-paid: up to its own allowed minus what the primary paid, but
    // never more than the patient's remaining balance (makes the patient whole
    // up to the secondary's allowed).
    secondaryPaysCents = Math.min(patientAfterPrimaryCents, Math.max(0, secondaryAllowedCents - primaryPaidCents));
    methodNote = 'Come-out-whole (benefits-less-paid): the secondary covers up to its allowed minus the primary payment, capped at the balance the primary left.';
  } else if (method === 'non-duplication') {
    // The amount the secondary's normal benefit exceeds the primary payment.
    secondaryPaysCents = Math.min(patientAfterPrimaryCents, Math.max(0, secondaryWouldPayCents - primaryPaidCents));
    methodNote = 'Non-duplication: the secondary pays only the amount by which its normal benefit exceeds what the primary already paid -- often $0 when the primary paid more than the secondary would have.';
  } else { // msp
    // Medicare Secondary Payer: the lower of what Medicare would pay as primary,
    // its obligated amount (the higher allowed minus the primary payment), and
    // the provider charge minus the primary payment.
    const obligatedCents = Math.max(0, Math.max(secondaryAllowedCents, primaryAllowedCents) - primaryPaidCents);
    secondaryPaysCents = Math.min(secondaryWouldPayCents, obligatedCents, Math.max(0, billedChargeCents - primaryPaidCents));
    methodNote = 'Medicare Secondary Payer: Medicare pays the lowest of what it would pay as primary, the gap to the higher allowed amount, and the charge minus the primary payment.';
  }

  secondaryPaysCents = Math.max(0, Math.min(secondaryPaysCents, patientAfterPrimaryCents));
  const patientResidualCents = Math.max(0, patientAfterPrimaryCents - secondaryPaysCents);
  const writeOffCents = Math.max(0, billedChargeCents - primaryAllowedCents);

  return {
    method,
    billedChargeCents,
    primaryAllowedCents, primaryPaidCents,
    patientAfterPrimaryCents,
    secondaryAllowedCents, secondaryWouldPayCents,
    secondaryPaysCents,
    patientResidualCents,
    writeOffCents,
    note: `${methodNote} The patient owes ${patientResidualCents === 0 ? '$0 -- both payers together cover the balance' : 'the residual after both payers'}.`,
  };
}

// =============================================================================
// 2.3 allowed-amount -- contractual write-off vs patient balance
// =============================================================================
// Standard third-party-payer contract accounting: on an IN-NETWORK claim the
// patient owes only the benefit cost-share (deductible/coinsurance/copay) on the
// ALLOWED amount, and the charge-minus-allowed gap is a CONTRACTUAL ADJUSTMENT
// (write-off), not patient debt -- billing the patient that gap is balance
// billing and is prohibited. OUT-OF-NETWORK the write-off is NOT contractually
// required, so the gap may be balance-billed; the tool refuses to invent a
// write-off there (spec-v82 §3 hard gate).
export function allowedAmount(input) {
  const billedChargeCents = Math.round(num('billedChargeCents', input.billedChargeCents, { min: 0, max: 1e11 }));
  const allowedCents = Math.round(num('allowedCents', input.allowedCents, { min: 0, max: 1e11 }));
  const deductibleRemainingCents = Math.round(num('deductibleRemainingCents',
    input.deductibleRemainingCents == null ? 0 : input.deductibleRemainingCents, { min: 0, max: 1e9 }));
  const coinsurancePct = num('coinsurancePct',
    input.coinsurancePct == null ? 0 : input.coinsurancePct, { min: 0, max: 100 });
  const copayCents = Math.round(num('copayCents',
    input.copayCents == null ? 0 : input.copayCents, { min: 0, max: 1e9 }));
  const inNetwork = input.inNetwork !== false; // default: in network

  const b = deductibleThenCoinsurance(allowedCents, deductibleRemainingCents, coinsurancePct, copayCents);
  const patientResponsibilityCents = b.patientCents;
  const payerPaymentCents = allowedCents - patientResponsibilityCents;
  const chargeMinusAllowedCents = Math.max(0, billedChargeCents - allowedCents);
  const costShareStated = anyCostShareStated(input);

  // spec-v1733: one term left blank among the others was applied as $0 / 0%
  // without a word -- a blank remaining deductible took the patient share from
  // $200 to $120. Say which terms were not entered, as site-of-care-compare does.
  const unstated = [['remaining deductible', input.deductibleRemainingCents], ['coinsurance', input.coinsurancePct], ['copay', input.copayCents]]
    .filter(([, v]) => !stated(v)).map(([n]) => n);
  const footing = unstated.length
    ? ` The ${unstated.join(' and ')} ${unstated.length === 1 ? 'was' : 'were'} not entered, so none is applied.`
    : '';

  // The write-off is contract arithmetic and does not depend on the benefit
  // terms, so it is still reported; the patient's share is not.
  if (!costShareStated) {
    return {
      inNetwork,
      costShareStated: false,
      billedChargeCents, allowedCents,
      contractualWriteOffCents: inNetwork ? chargeMinusAllowedCents : 0,
      deductibleAppliedCents: null,
      coinsuranceCents: null,
      copayCents: null,
      patientResponsibilityCents: null,
      payerPaymentCents: null,
      balanceBillProhibited: inNetwork && chargeMinusAllowedCents > 0,
      note: `${inNetwork
        ? `In-network: the $${money(chargeMinusAllowedCents / 100)} above the allowed is a contractual write-off${chargeMinusAllowedCents > 0 ? ' that may NOT be billed to the patient (balance billing is prohibited)' : ''}.`
        : `Out-of-network: there is NO contractual write-off -- the $${money(chargeMinusAllowedCents / 100)} above the allowed MAY be balance-billed to the patient.`} ${COST_SHARE_ASK}`,
    };
  }

  if (inNetwork) {
    return {
      inNetwork: true,
      costShareStated: true,
      billedChargeCents, allowedCents,
      contractualWriteOffCents: chargeMinusAllowedCents,
      deductibleAppliedCents: b.deductibleApplied,
      coinsuranceCents: b.coinsuranceCents,
      copayCents,
      patientResponsibilityCents,
      payerPaymentCents,
      balanceBillProhibited: chargeMinusAllowedCents > 0,
      note: `In-network: the patient owes the cost-share on the allowed amount; the $${money(chargeMinusAllowedCents / 100)} above the allowed is a contractual write-off${chargeMinusAllowedCents > 0 ? ' that may NOT be billed to the patient (balance billing is prohibited)' : ''}. allowed = write-off + payer payment + patient responsibility.${footing}`,
    };
  }
  // Out of network: no contractual write-off required.
  return {
    inNetwork: false,
    costShareStated: true,
    billedChargeCents, allowedCents,
    contractualWriteOffCents: 0,
    deductibleAppliedCents: b.deductibleApplied,
    coinsuranceCents: b.coinsuranceCents,
    copayCents,
    patientResponsibilityCents,
    payerPaymentCents,
    balanceBillProhibited: false,
    note: `Out-of-network: there is NO contractual write-off -- the $${money(chargeMinusAllowedCents / 100)} above the allowed MAY be balance-billed to the patient (unless an NSA protection applies -- see nsa-cost-share). The cost-share shown is only the in-benefit portion on the allowed.${footing}`,
  };
}

// =============================================================================
// 2.4 nsa-cost-share -- No Surprises Act QPA-based patient cost-share
// =============================================================================
// No Surprises Act (PHSA §2799A-1/§2799A-2; 45 CFR Part 149): for protected
// out-of-network EMERGENCY services and certain non-emergency ANCILLARY services
// at in-network facilities, the patient's cost-share is computed as if IN-NETWORK
// off the Qualifying Payment Amount (QPA), and balance billing is PROHIBITED. The
// gate is hard: a non-protected service gets a flat refusal, never the
// patient-favorable cap. Computes the cost-share number only -- not an NSA/IDR
// eligibility tree.
export const NSA_CATEGORIES = Object.freeze(['emergency', 'ancillary-in-network-facility', 'non-protected']);

export function nsaCostShare(input) {
  const category = String(input && input.serviceCategory || '').trim().toLowerCase();
  if (!NSA_CATEGORIES.includes(category)) {
    throw new TypeError(`serviceCategory must be one of: ${NSA_CATEGORIES.join(', ')}`);
  }
  const qpaCents = Math.round(num('qpaCents', input.qpaCents, { min: 0, max: 1e11 }));
  // spec-v1155: the protected cost-share is computed off the QPA and never reads
  // the billed charge -- the charge decides only the prohibited balance-bill
  // figure. Requiring it refused every call that wanted the cost-share alone.
  const chargeStated = input.billedChargeCents !== null && input.billedChargeCents !== undefined && input.billedChargeCents !== '';
  const billedChargeCents = Math.round(num('billedChargeCents', chargeStated ? input.billedChargeCents : 0, { min: 0, max: 1e11 }));
  const deductibleRemainingCents = Math.round(num('deductibleRemainingCents',
    input.deductibleRemainingCents == null ? 0 : input.deductibleRemainingCents, { min: 0, max: 1e9 }));
  const coinsurancePct = num('coinsurancePct',
    input.coinsurancePct == null ? 0 : input.coinsurancePct, { min: 0, max: 100 });
  const copayCents = Math.round(num('copayCents',
    input.copayCents == null ? 0 : input.copayCents, { min: 0, max: 1e9 }));

  if (category === 'non-protected') {
    const chargeMinusQpa = Math.max(0, billedChargeCents - qpaCents);
    return {
      protected: false,
      serviceCategory: category,
      qpaCents,
      patientCostShareCents: null,
      prohibitedBalanceBillCents: 0,
      note: `NOT an NSA-protected service: the No Surprises Act cap does NOT apply. The provider may bill the full out-of-network amount (here $${money(chargeMinusQpa / 100)} above the QPA is NOT shielded). Use allowed-amount for the out-of-network projection.`,
    };
  }

  // Protected: cost-share computed as if in-network off the QPA.
  //
  // spec-v1142: the prohibited balance bill is the NSA protection itself and
  // does not depend on the benefit terms, so it is still reported. The
  // cost-share is what the terms decide, and with none of them entered the
  // answer was "the patient owes $0.00, the plan pays the whole QPA".
  if (!anyCostShareStated(input)) {
    return {
      protected: true,
      costShareStated: false,
      serviceCategory: category,
      qpaCents,
      deductibleAppliedCents: null,
      coinsuranceCents: null,
      copayCents: null,
      patientCostShareCents: null,
      planPaysCents: null,
      prohibitedBalanceBillCents: Math.max(0, billedChargeCents - qpaCents),
      note: `NSA-protected (${category === 'emergency' ? 'emergency' : 'ancillary at an in-network facility'}): balance billing is PROHIBITED -- the $${money(Math.max(0, billedChargeCents - qpaCents) / 100)} above the QPA may NOT be charged to the patient. ${COST_SHARE_ASK}`,
    };
  }

  // spec-v2027: the cost-share base is the RECOGNIZED amount, which (absent a specified State law
  // or an All-Payer Model Agreement) is the LESSER of the QPA and the billed charge (45 CFR 149.30).
  // A charge below the QPA was costed on the QPA, so the patient's coinsurance ran on money nobody billed.
  const chargeBelowQpa = chargeStated && billedChargeCents < qpaCents;
  const recognizedCents = chargeBelowQpa ? billedChargeCents : qpaCents;
  const b = deductibleThenCoinsurance(recognizedCents, deductibleRemainingCents, coinsurancePct, copayCents);
  const patientCostShareCents = b.patientCents;
  const prohibitedBalanceBillCents = Math.max(0, billedChargeCents - qpaCents);
  return {
    protected: true,
    costShareStated: true,
    serviceCategory: category,
    qpaCents,
    recognizedAmountCents: recognizedCents,
    deductibleAppliedCents: b.deductibleApplied,
    coinsuranceCents: b.coinsuranceCents,
    copayCents,
    patientCostShareCents,
    planPaysCents: recognizedCents - patientCostShareCents,
    prohibitedBalanceBillCents,
    chargeStated,
    note: `NSA-protected (${category === 'emergency' ? 'emergency' : 'ancillary at an in-network facility'}): the patient's cost-share is capped at the in-network amount on the ${chargeBelowQpa ? `billed charge, which is below the QPA (the recognized amount is the lesser of the two, 45 CFR 149.30)` : 'QPA'}. Balance billing is PROHIBITED${chargeStated ? ` -- the $${money(prohibitedBalanceBillCents / 100)} above the QPA may NOT be charged to the patient` : '. The provider billed charge is not entered, so how much sits above the QPA is not shown -- that figure is the prohibited balance bill, not the cost-share'}.`,
  };
}
