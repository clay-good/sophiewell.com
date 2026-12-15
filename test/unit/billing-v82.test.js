// spec-v82 §5 acceptance: patient responsibility & coordination of benefits.
// Each of the four engines gets >=3 boundary worked examples, including the
// Part B deductible-then-20% boundary, a Part A day-banded stay, each of the
// four COB methods on one shared scenario (so their divergence is visible), the
// in-network balance-bill-prohibited flag, and the NSA protected/non-protected
// gate. All money is integer cents. One file, mirroring billing-v81.test.js.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  medicareCostShare, cobCalc, allowedAmount, nsaCostShare,
  COB_METHODS, NSA_CATEGORIES,
  PART_B_DEDUCTIBLE_CY2026, PART_A_INPATIENT_DEDUCTIBLE_CY2026,
} from '../../lib/billing-v82.js';

// ---- 2.1 medicare-cost-share ------------------------------------------------
test('medicare-cost-share Part B: annual deductible then 20% of the allowed; partial-deductible boundary', () => {
  // $500 approved, full $283 deductible remaining: pay $283 + 20% of the
  // remaining $217 = $326.40; Medicare pays $173.60.
  const r = medicareCostShare({ part: 'B', allowedCents: 50000, deductibleRemainingCents: PART_B_DEDUCTIBLE_CY2026 });
  assert.equal(r.deductibleAppliedCents, 28300);
  assert.equal(r.coinsuranceCents, 4340);
  assert.equal(r.patientCents, 32640);
  assert.equal(r.programPaysCents, 17360);
  // Deductible already met: flat 20% of the allowed.
  const met = medicareCostShare({ part: 'B', allowedCents: 50000, deductibleRemainingCents: 0 });
  assert.equal(met.patientCents, 10000);
  assert.equal(met.programPaysCents, 40000);
  // Allowed below the remaining deductible: patient owes the whole allowed, no
  // coinsurance, never a negative coinsurance base.
  const below = medicareCostShare({ part: 'B', allowedCents: 10000, deductibleRemainingCents: PART_B_DEDUCTIBLE_CY2026 });
  assert.equal(below.coinsuranceCents, 0);
  assert.equal(below.patientCents, 10000);
});

test('medicare-cost-share Part A: day-banded inpatient stay and SNF day-21-100 coinsurance', () => {
  // 95-day stay, deductible not yet met, 5 lifetime-reserve days elected:
  // $1,736 deductible + 30 x $434 (days 61-90) + 5 x $868 (LRD) = $19,096.
  const a = medicareCostShare({ part: 'A', year: 2026, lengthOfStay: 95, deductibleApplies: true, lifetimeReserveElected: 5 });
  assert.equal(a.deductibleCents, PART_A_INPATIENT_DEDUCTIBLE_CY2026);
  assert.equal(a.days6190, 30);
  assert.equal(a.coins6190Cents, 1302000);
  assert.equal(a.lrdUsed, 5);
  assert.equal(a.coinsLrdCents, 434000);
  assert.equal(a.patientCents, 1909600);
  // Day 91+ with no LRD elected -> uncovered days flagged, patient liable for all.
  const noLrd = medicareCostShare({ part: 'A', year: 2026, lengthOfStay: 95, deductibleApplies: true, lifetimeReserveElected: 0 });
  assert.equal(noLrd.uncoveredDays, 5);
  // SNF: days 1-20 free, days 21-100 at $217/day; 30 days -> 10 coinsurance days.
  const snf = medicareCostShare({ part: 'SNF', year: 2026, snfDays: 30 });
  assert.equal(snf.coinsuranceDays, 10);
  assert.equal(snf.patientCents, 217000);
  assert.equal(medicareCostShare({ part: 'SNF', snfDays: 15 }).patientCents, 0);
  assert.throws(() => medicareCostShare({ part: 'X', allowedCents: 100 }), TypeError);
});

// ---- 2.2 cob-calc -----------------------------------------------------------
test('cob-calc: the four methods diverge on one shared dual-coverage scenario', () => {
  // Charge $1,000; primary allowed $600, paid $480 -> patient balance $120.
  // Secondary allowed $500, would-pay $400 as primary.
  const base = {
    billedChargeCents: 100000, primaryAllowedCents: 60000, primaryPaidCents: 48000,
    secondaryAllowedCents: 50000, secondaryWouldPayCents: 40000,
  };
  const lesser = cobCalc({ ...base, method: 'lesser-of' });
  assert.equal(lesser.patientAfterPrimaryCents, 12000);
  assert.equal(lesser.secondaryPaysCents, 12000);
  assert.equal(lesser.patientResidualCents, 0);
  const whole = cobCalc({ ...base, method: 'come-out-whole' });
  assert.equal(whole.secondaryPaysCents, 2000);   // $500 allowed - $480 primary paid
  assert.equal(whole.patientResidualCents, 10000); // $100 left
  const nondup = cobCalc({ ...base, method: 'non-duplication' });
  assert.equal(nondup.secondaryPaysCents, 0);     // would-pay $400 < primary paid $480
  assert.equal(nondup.patientResidualCents, 12000);
  const msp = cobCalc({ ...base, method: 'msp' });
  assert.equal(msp.secondaryPaysCents, 12000);    // gap to higher allowed, $0 residual
  assert.equal(msp.patientResidualCents, 0);
  assert.deepEqual(COB_METHODS, ['lesser-of', 'come-out-whole', 'non-duplication', 'msp']);
});

test('cob-calc: guards reject a method it does not know and paid-exceeds-allowed', () => {
  assert.throws(() => cobCalc({ method: 'split', billedChargeCents: 100, primaryAllowedCents: 100, primaryPaidCents: 0, secondaryAllowedCents: 0 }), TypeError);
  assert.throws(() => cobCalc({ method: 'lesser-of', billedChargeCents: 100, primaryAllowedCents: 50, primaryPaidCents: 60, secondaryAllowedCents: 0 }), RangeError);
});

// ---- 2.3 allowed-amount -----------------------------------------------------
test('allowed-amount: in-network write-off + cost-share + payer payment, with the balance-bill flag', () => {
  // Charge $1,000, allowed $600, $100 deductible left, 20% coinsurance.
  const inn = allowedAmount({ billedChargeCents: 100000, allowedCents: 60000, deductibleRemainingCents: 10000, coinsurancePct: 20, inNetwork: true });
  assert.equal(inn.contractualWriteOffCents, 40000);      // $400 written off
  assert.equal(inn.patientResponsibilityCents, 20000);    // $100 ded + 20% of $500
  assert.equal(inn.payerPaymentCents, 40000);             // $400
  assert.equal(inn.balanceBillProhibited, true);
  // allowed = payer + patient; charge = allowed + write-off.
  assert.equal(inn.payerPaymentCents + inn.patientResponsibilityCents, inn.allowedCents);
  assert.equal(inn.allowedCents + inn.contractualWriteOffCents, inn.billedChargeCents);
  // Out-of-network: NO contractual write-off; the gap may be balance-billed.
  const oon = allowedAmount({ billedChargeCents: 100000, allowedCents: 60000, deductibleRemainingCents: 10000, coinsurancePct: 20, inNetwork: false });
  assert.equal(oon.contractualWriteOffCents, 0);
  assert.equal(oon.balanceBillProhibited, false);
  assert.equal(oon.patientResponsibilityCents, 20000);
});

// ---- 2.4 nsa-cost-share -----------------------------------------------------
test('nsa-cost-share: protected emergency caps at the QPA; non-protected refuses the cap', () => {
  // Emergency, QPA $800, billed $2,000, 20% coinsurance, deductible met.
  const prot = nsaCostShare({ serviceCategory: 'emergency', qpaCents: 80000, billedChargeCents: 200000, coinsurancePct: 20 });
  assert.equal(prot.protected, true);
  assert.equal(prot.patientCostShareCents, 16000);          // 20% of the $800 QPA
  assert.equal(prot.planPaysCents, 64000);
  assert.equal(prot.prohibitedBalanceBillCents, 120000);    // $1,200 may NOT be billed
  // Non-protected: the cap does not apply, no patient cost-share computed.
  const non = nsaCostShare({ serviceCategory: 'non-protected', qpaCents: 80000, billedChargeCents: 200000, coinsurancePct: 20 });
  assert.equal(non.protected, false);
  assert.equal(non.patientCostShareCents, null);
  assert.equal(non.prohibitedBalanceBillCents, 0);
  assert.deepEqual(NSA_CATEGORIES, ['emergency', 'ancillary-in-network-facility', 'non-protected']);
  assert.throws(() => nsaCostShare({ serviceCategory: 'dental', qpaCents: 100, billedChargeCents: 200 }), TypeError);
});

// ---- spec-v1142: a benefit term nobody entered is not a term of zero --------
// The three cost-share terms each default to 0 because a real design can have
// any ONE of them at zero. With ALL THREE blank the tools answered "the patient
// owes $0.00" and "the plan pays the whole QPA" -- the reassuring reading, from
// an empty form. Each assertion below is the harmful default, stated.
test('allowed-amount: no benefit term entered does not make the patient balance zero', () => {
  const blank = allowedAmount({ billedChargeCents: 100000, allowedCents: 60000 });
  assert.equal(blank.costShareStated, false);
  assert.notEqual(blank.patientResponsibilityCents, 0);   // the defect, stated
  assert.equal(blank.patientResponsibilityCents, null);
  assert.equal(blank.payerPaymentCents, null);
  assert.match(blank.note, /Enter the remaining deductible/);
  // The write-off is contract arithmetic and does not need the benefit terms.
  assert.equal(blank.contractualWriteOffCents, 40000);
  assert.equal(blank.balanceBillProhibited, true);
  // Any ONE of the three is a real design and the tool answers.
  for (const term of [{ deductibleRemainingCents: 10000 }, { coinsurancePct: 20 }, { copayCents: 2500 }]) {
    const r = allowedAmount({ billedChargeCents: 100000, allowedCents: 60000, ...term });
    assert.equal(r.costShareStated, true);
    assert.equal(typeof r.patientResponsibilityCents, 'number');
  }
  // A copay-only design with a stated 0% coinsurance still answers zero, because
  // a typed 0 is an answer (rule 1).
  const zeroed = allowedAmount({ billedChargeCents: 100000, allowedCents: 60000, coinsurancePct: 0 });
  assert.equal(zeroed.costShareStated, true);
  assert.equal(zeroed.patientResponsibilityCents, 0);
});

test('nsa-cost-share: no benefit term entered does not make the plan pay the whole QPA', () => {
  const blank = nsaCostShare({ serviceCategory: 'emergency', qpaCents: 80000, billedChargeCents: 200000 });
  assert.equal(blank.costShareStated, false);
  assert.notEqual(blank.patientCostShareCents, 0);        // the defect, stated
  assert.equal(blank.patientCostShareCents, null);
  assert.equal(blank.planPaysCents, null);
  assert.match(blank.note, /Enter the remaining deductible/);
  // The NSA protection itself does not depend on the benefit terms.
  assert.equal(blank.prohibitedBalanceBillCents, 120000);
  const stated = nsaCostShare({ serviceCategory: 'emergency', qpaCents: 80000, billedChargeCents: 200000, copayCents: 5000 });
  assert.equal(stated.costShareStated, true);
  assert.equal(stated.patientCostShareCents, 5000);
});

test('cob-calc: the three methods defined by the secondary would-pay refuse without it', () => {
  const partial = {
    billedChargeCents: 100000, primaryAllowedCents: 60000, primaryPaidCents: 48000,
    secondaryAllowedCents: 50000,
  };
  for (const method of ['lesser-of', 'non-duplication', 'msp']) {
    assert.throws(() => cobCalc({ ...partial, method }), RangeError, method);
  }
  // Come-out-whole is benefits-less-paid and never reads the would-pay.
  const whole = cobCalc({ ...partial, method: 'come-out-whole' });
  assert.equal(whole.secondaryPaysCents, 2000);
  // A typed $0 would-pay is an answer, not a blank.
  const zeroed = cobCalc({ ...partial, method: 'lesser-of', secondaryWouldPayCents: 0 });
  assert.equal(zeroed.secondaryPaysCents, 0);
  assert.equal(zeroed.patientResidualCents, 12000);
});

test('cob-calc msp: 42 CFR 411.33(b)\'s own example -- charge $175, primary allowed $150 and paid $120, Medicare would pay $100 -- pays $30', () => {
  const r = cobCalc({ method: 'msp', billedChargeCents: 17500, primaryAllowedCents: 15000, primaryPaidCents: 12000, secondaryAllowedCents: 12500, secondaryWouldPayCents: 10000 });
  assert.equal(r.secondaryPaysCents, 3000);
  assert.equal(r.patientResidualCents, 0);
});

test('cob-calc lesser-of is the NAIC model\'s secondary rule: its normal benefit, capped so both plans total at most the allowable expense', () => {
  const base = { billedChargeCents: 20000, primaryAllowedCents: 10000, secondaryAllowedCents: 12000 };
  assert.equal(cobCalc({ ...base, method: 'lesser-of', primaryPaidCents: 8000, secondaryWouldPayCents: 9600 }).secondaryPaysCents, 2000, 'capped at the allowable expense left unpaid');
  assert.equal(cobCalc({ ...base, method: 'lesser-of', primaryPaidCents: 5000, secondaryWouldPayCents: 3000 }).secondaryPaysCents, 3000, 'never more than its own benefit');
});

// spec-v1733: a cost-share term left blank among the others was applied as zero
// without a word (a blank deductible took the patient share from $200 to $120).
test('allowedAmount names the cost-share terms that were not entered', () => {
  const r = allowedAmount({ billedChargeCents: 100000, allowedCents: 60000, coinsurancePct: 20 });
  assert.equal(r.patientResponsibilityCents, 12000);
  assert.match(r.note, /The remaining deductible and copay were not entered, so none is applied\.$/);
  const full = allowedAmount({ billedChargeCents: 100000, allowedCents: 60000, deductibleRemainingCents: 10000, coinsurancePct: 20, copayCents: 0 });
  assert.doesNotMatch(full.note, /not entered/);
});

// The amounts follow the year of service; CY2027 from CMS's fact sheet of November 17, 2026.
test('medicare-cost-share: the year of service picks the CMS amounts, and a year not on file asks', () => {
  const d26 = new Date(Date.UTC(2026, 11, 7)); const d27 = new Date(Date.UTC(2027, 0, 2));
  const a = (now, extra = {}) => medicareCostShare({ part: 'A', lengthOfStay: 95, deductibleApplies: true, lifetimeReserveElected: 5, ...extra }, now);
  assert.equal(a(d26).patientCents, 173600 + 30 * 43400 + 5 * 86800);
  assert.equal(a(d27).patientCents, 177600 + 30 * 44400 + 5 * 88800);
  assert.equal(a(d27, { year: '2026' }).patientCents, a(d26).patientCents, 'an entered year overrides today');
  assert.equal(medicareCostShare({ part: 'SNF', snfDays: 30 }, d27).patientCents, 10 * 22200);
  const b = medicareCostShare({ part: 'B', allowedCents: 50000 }, d27);
  assert.equal(b.patientCents, 29200 + Math.round((50000 - 29200) * 0.2));
  assert.equal(b.year, 2027);
  assert.match(b.note, /CMS CY2027 amounts/);
  assert.throws(() => medicareCostShare({ part: 'SNF', snfDays: 30, year: 2025 }, d27), /2025 are not on file.*SNF daily coinsurance/);
  assert.equal(medicareCostShare({ part: 'SNF', snfDays: 30, year: 2025, snfDailyCents: 20950 }, d27).patientCents, 10 * 20950);
  assert.throws(() => medicareCostShare({ part: 'B', allowedCents: 100, year: '20x6' }, d27), /four-digit year/);
});


// ---- spec-v2027: the NSA cost-share base is the recognized amount -----------
// 45 CFR 149.30 "Recognized amount" (2): with no specified State law, "the lesser of
// (i) ... the qualifying payment amount ... or (ii) The amount billed". A charge below
// the QPA was costed on the QPA, so 20% of an $800 QPA ($160) was charged on a $500 bill.
test('nsa-cost-share: a billed charge below the QPA is the cost-share base (45 CFR 149.30)', () => {
  const r = nsaCostShare({ serviceCategory: 'emergency', qpaCents: 80000, billedChargeCents: 50000, coinsurancePct: 20 });
  assert.equal(r.recognizedAmountCents, 50000);
  assert.equal(r.patientCostShareCents, 10000);   // 20% of $500, not of $800
  assert.equal(r.planPaysCents, 40000);
  assert.equal(r.prohibitedBalanceBillCents, 0);
  assert.match(r.note, /lesser of the two/);
  // Above the QPA, and with no charge entered, the QPA stays the base.
  assert.equal(nsaCostShare({ serviceCategory: 'emergency', qpaCents: 80000, billedChargeCents: 200000, coinsurancePct: 20 }).patientCostShareCents, 16000);
  assert.equal(nsaCostShare({ serviceCategory: 'emergency', qpaCents: 80000, coinsurancePct: 20 }).patientCostShareCents, 16000);
});
