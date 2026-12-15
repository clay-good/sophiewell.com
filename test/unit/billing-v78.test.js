// spec-v78 §5 acceptance: the MPFS reimbursement engine. Each tile gets >=3
// boundary worked examples, including the indicator-0 not-payable gate, the
// facility / non-facility site differential, and a four-line MPPR chain. Money
// is integer cents; valid-input outputs are exact to the cent.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  rvuPayment, mppr, bilateralPay, multiSurgeonPay, sequestrationAdjust,
  dollarsToCents, PFS_CONVERSION_FACTOR_CY2026,
} from '../../lib/billing-v78.js';

const CF = PFS_CONVERSION_FACTOR_CY2026; // 33.4009

// ---- 2.1 rvu-payment --------------------------------------------------------
// 99214 at National Average GPCI (1/1/1), CY2026 CF. Bundled RVUs:
//   work 1.92, PE non-facility 1.5, PE facility 0.69, MP 0.13.
// non-facility = (1.92 + 1.5 + 0.13) * 33.4009 = 3.55 * 33.4009 = $118.57
// facility     = (1.92 + 0.69 + 0.13) * 33.4009 = 2.74 * 33.4009 = $91.52
test('rvu-payment: 99214 national, both sites, to the cent', () => {
  const r = rvuPayment({
    workRvu: 1.92, peRvuNonFacility: 1.5, peRvuFacility: 0.69, mpRvu: 0.13,
    workGpci: 1, peGpci: 1, mpGpci: 1, conversionFactor: CF,
  });
  assert.equal(r.nonFacilityCents, 11857); // $118.57
  assert.equal(r.facilityCents, 9152);     // $91.52
  // Site differential equals the PE-RVU delta * peGPCI * CF:
  // (1.5 - 0.69) * 1 * 33.4009 = $27.05
  assert.equal(r.siteDifferentialCents, 2705);
});

test('rvu-payment: GPCI override scales every component; units multiply', () => {
  const r = rvuPayment({
    workRvu: 1.92, peRvuNonFacility: 1.5, peRvuFacility: 0.69, mpRvu: 0.13,
    workGpci: 1.058, peGpci: 1.225, mpGpci: 1.483, conversionFactor: CF, units: 2,
  });
  // non-facility total RVU = 1.92*1.058 + 1.5*1.225 + 0.13*1.483 = 4.075339
  // * 33.4009 = $136.12 per unit, x2.
  const perUnit = Math.round((1.92 * 1.058 + 1.5 * 1.225 + 0.13 * 1.483) * CF * 100);
  assert.equal(r.nonFacilityCents, perUnit * 2);
  assert.equal(r.units, 2);
});

test('rvu-payment: zero PE facility never goes negative; bad input throws', () => {
  const r = rvuPayment({
    workRvu: 0, peRvuNonFacility: 0.1, peRvuFacility: 0, mpRvu: 0.01,
    workGpci: 1, peGpci: 1, mpGpci: 1, conversionFactor: CF,
  });
  assert.ok(r.facilityCents >= 0 && Number.isFinite(r.facilityCents));
  assert.throws(() => rvuPayment({
    workRvu: -1, peRvuNonFacility: 0, peRvuFacility: 0, mpRvu: 0,
    workGpci: 1, peGpci: 1, mpGpci: 1, conversionFactor: CF,
  }), RangeError);
  assert.throws(() => rvuPayment({
    workRvu: NaN, peRvuNonFacility: 0, peRvuFacility: 0, mpRvu: 0,
    workGpci: 1, peGpci: 1, mpGpci: 1, conversionFactor: CF,
  }), TypeError);
});

// ---- 2.2 mppr ---------------------------------------------------------------
test('mppr: four-line surgical 100/50/50/50 chain', () => {
  const r = mppr({ lines: [
    { feeCents: 100000 }, { feeCents: 60000 }, { feeCents: 40000 }, { feeCents: 20000 },
  ] });
  assert.deepEqual(r.lines.map((l) => l.allowedCents), [100000, 30000, 20000, 10000]);
  assert.equal(r.allowedTotalCents, 160000);
  assert.equal(r.fullCents, 220000);
  assert.equal(r.withheldCents, 60000);
  // Lines are re-ranked by fee, highest first, regardless of input order.
  const shuffled = mppr({ lines: [
    { feeCents: 20000 }, { feeCents: 100000 }, { feeCents: 40000 }, { feeCents: 60000 },
  ] });
  assert.equal(shuffled.lines[0].feeCents, 100000);
  assert.equal(shuffled.allowedTotalCents, 160000);
});

test('mppr: endoscopy base rule subtracts the base value from each subsequent', () => {
  // Highest endoscopy paid full; subsequent = fee - base ($200 base).
  const r = mppr({ mode: 'endoscopy', baseFeeCents: 20000, lines: [
    { feeCents: 50000 }, { feeCents: 40000 },
  ] });
  assert.equal(r.lines[0].allowedCents, 50000);           // full
  assert.equal(r.lines[1].allowedCents, 40000 - 20000);   // $200 over base
  assert.equal(r.allowedTotalCents, 70000);
});

test('mppr: empty list throws; single line pays in full', () => {
  assert.throws(() => mppr({ lines: [] }), TypeError);
  const r = mppr({ lines: [{ feeCents: 12345 }] });
  assert.equal(r.allowedTotalCents, 12345);
  assert.equal(r.withheldCents, 0);
});

// ---- 2.3 bilateral-pay ------------------------------------------------------
test('bilateral-pay: indicators 1/2/3 -> 150/100/200%', () => {
  assert.equal(bilateralPay({ feeCents: 10000, indicator: 1 }).allowedCents, 15000);
  assert.equal(bilateralPay({ feeCents: 10000, indicator: 2 }).allowedCents, 10000);
  assert.equal(bilateralPay({ feeCents: 10000, indicator: 3 }).allowedCents, 20000);
});

// spec-v2013: indicator 0 is not a not-payable gate. RVU27A file layout ("Bilateral Surgery", position 117) and
// Pub. 100-04 Ch. 12 40.7.C.3: billed with 50 or RT/LT, both sides are paid at 100% of the single-code fee.
// The old expectation (payable false, null) was wrong by that source.
test('bilateral-pay: indicator 0 pays 100% of one fee for both sides; 9 is not used', () => {
  const r0 = bilateralPay({ feeCents: 10000, indicator: 0 });
  assert.equal(r0.payable, true);
  assert.equal(r0.allowedCents, 10000);
  assert.equal(r0.factorPct, 100);
  const r9 = bilateralPay({ feeCents: 10000, indicator: 9 });
  assert.equal(r9.payable, false);
  assert.equal(r9.allowedCents, null);
});

test('bilateral-pay: undefined indicators 4 to 8 are refused, not read as 0', () => {
  for (const indicator of [4, 5, 8]) assert.throws(() => bilateralPay({ feeCents: 10000, indicator }), RangeError);
});

test('bilateral-pay: out-of-range indicator throws', () => {
  assert.throws(() => bilateralPay({ feeCents: 10000, indicator: 12 }), RangeError);
});

// ---- 2.4 multi-surgeon-pay --------------------------------------------------
test('multi-surgeon-pay: assistant 16%, co-surgeon 62.5%, team by-report', () => {
  const a = multiSurgeonPay({ feeCents: 100000, role: 'assistant', indicator: 2 });
  assert.equal(a.allowedCents, 16000);
  const c = multiSurgeonPay({ feeCents: 100000, role: 'co', indicator: 2 });
  assert.equal(c.allowedCents, 62500);
  const t = multiSurgeonPay({ feeCents: 100000, role: 'team', indicator: 2 });
  assert.equal(t.byReport, true);
  assert.equal(t.allowedCents, null);
});

test('multi-surgeon-pay: indicator 0 gates co- and team surgeons to not-payable', () => {
  for (const role of ['co', 'team']) {
    const r = multiSurgeonPay({ feeCents: 100000, role, indicator: 0 });
    assert.equal(r.payable, false);
    assert.equal(r.allowedCents, null);
  }
});

// spec-v2013: the assistant-at-surgery indicator reads differently (RVU27A file layout, position 118): 0 = paid
// only with documentation, 1 = statutory restriction, never paid. The old test held 0 as not payable for every role.
test('multi-surgeon-pay: assistant indicator 1 is never paid; 0 is paid with documentation', () => {
  for (const role of ['assistant', 'npp-assistant']) {
    const r1 = multiSurgeonPay({ feeCents: 100000, role, indicator: 1 });
    assert.equal(r1.payable, false);
    assert.equal(r1.allowedCents, null);
    const r0 = multiSurgeonPay({ feeCents: 100000, role, indicator: 0 });
    assert.equal(r0.payable, true);
    assert.match(r0.note, /documentation/);
  }
  assert.equal(multiSurgeonPay({ feeCents: 100000, role: 'co', indicator: 1 }).allowedCents, 62500);
});

// Ch. 12 110.2 and 120.1: a PA, NP, or CNS assistant (modifier AS) is paid 85% of the physician's 16% = 13.6%.
test('multi-surgeon-pay: AS assistant is 13.6% of the fee, not 16%', () => {
  const r = multiSurgeonPay({ feeCents: 200000, role: 'npp-assistant', indicator: 2 });
  assert.equal(r.factorPct, 13.6);
  assert.equal(r.allowedCents, 27200);
});

test('multi-surgeon-pay: undefined indicators are refused', () => {
  assert.throws(() => multiSurgeonPay({ feeCents: 100000, role: 'co', indicator: 5 }), RangeError);
});

test('multi-surgeon-pay: unknown role throws', () => {
  assert.throws(() => multiSurgeonPay({ feeCents: 100000, role: 'nope', indicator: 2 }), TypeError);
});

// ---- 2.5 sequestration-adjust -----------------------------------------------
test('sequestration-adjust: 2% on the program-payment portion only', () => {
  // allowed $100, patient owes $20 (20% coinsurance) -> program payment $80.
  // 2% of $80 = $1.60 withheld; net Medicare check $78.40.
  const r = sequestrationAdjust({ allowedCents: 10000, patientResponsibilityCents: 2000 });
  assert.equal(r.programPaymentCents, 8000);
  assert.equal(r.sequestrationCents, 160);
  assert.equal(r.netPaymentCents, 7840);
});

test('sequestration-adjust: overridable rate; patient > allowed throws', () => {
  const r = sequestrationAdjust({ allowedCents: 10000, patientResponsibilityCents: 0, seqPct: 0 });
  assert.equal(r.sequestrationCents, 0);
  assert.equal(r.netPaymentCents, 10000);
  assert.throws(() => sequestrationAdjust({ allowedCents: 1000, patientResponsibilityCents: 2000 }), RangeError);
});

// ---- helper -----------------------------------------------------------------
test('dollarsToCents: rounds to the cent and rejects negatives', () => {
  assert.equal(dollarsToCents(116.245), 11625);
  assert.equal(dollarsToCents(0), 0);
  assert.throws(() => dollarsToCents(-1), RangeError);
});

// ---- spec-v1143: a silent default is the defect, not the default -------------
test('sequestration-adjust: an unstated cost-share is named in the reading', () => {
  const blank = sequestrationAdjust({ allowedCents: 10000 });
  assert.equal(blank.patientStated, false);
  assert.match(blank.note, /were not entered/);
  // The whole allowed became the program-payment portion, so the cut is larger.
  assert.equal(blank.programPaymentCents, 10000);
  assert.equal(blank.sequestrationCents, 200);
  const stated = sequestrationAdjust({ allowedCents: 10000, patientResponsibilityCents: 2000 });
  assert.equal(stated.patientStated, true);
  assert.equal(stated.note, null);
  assert.equal(stated.sequestrationCents, 160);
  // A typed 0 is an answer: same arithmetic as the blank, without the disclosure.
  const zeroed = sequestrationAdjust({ allowedCents: 10000, patientResponsibilityCents: 0 });
  assert.equal(zeroed.patientStated, true);
  assert.equal(zeroed.note, null);
  assert.equal(zeroed.sequestrationCents, 200);
});

test('mppr: past five surgical procedures, the sixth and later are by report with a 50% floor, and the total is a minimum (Ch. 12 40.6)', () => {
  const r = mppr({ lines: [1000, 900, 800, 700, 600, 500, 400].map((d) => ({ feeCents: d * 100 })) });
  assert.deepEqual(r.lines.map((l) => Boolean(l.byReport)), [false, false, false, false, false, true, true]);
  assert.equal(r.atLeast, true);
  assert.equal(r.note, 'More than five procedures: ranked lines 6 to 7 are suspended for manual review and paid by report, never below 50% of the fee, so the total shown is a minimum (Ch. 12 40.6).');
  assert.equal(mppr({ lines: [{ feeCents: 100000 }, { feeCents: 50000 }] }).atLeast, undefined);
  assert.equal(mppr({ lines: Array.from({ length: 6 }, () => ({ feeCents: 1000 })), mode: 'endoscopy' }).atLeast, undefined, 'the endoscopy rule has no five-procedure cap');
});

test('conversion factor on file follows the year of service (CY 2027 PFS Final Rule)', async () => {
  const { conversionFactorFor, PFS_CONVERSION_FACTOR_BY_YEAR } = await import('../../lib/billing-v78.js');
  const { ANESTHESIA_CF_BY_YEAR } = await import('../../lib/billing-v80.js');
  assert.deepEqual(conversionFactorFor(2026), { year: 2026, cf: 33.4009 });
  assert.deepEqual(conversionFactorFor(2027), { year: 2027, cf: 32.6286 });
  // A later year starts from the latest factor on file, and says which year that is.
  assert.deepEqual(conversionFactorFor(2028), { year: 2027, cf: 32.6286 });
  assert.equal(conversionFactorFor(2025), null);
  assert.deepEqual(conversionFactorFor(2027, ANESTHESIA_CF_BY_YEAR), { year: 2027, cf: 20.1056 });
  // The 2027 factor is the one the RVU27A file carries.
  const { readFileSync } = await import('node:fs');
  const shipped = JSON.parse(readFileSync(new URL('../../data/mpfs/conversion-factor.json', import.meta.url), 'utf8'));
  assert.equal(PFS_CONVERSION_FACTOR_BY_YEAR[2027], shipped.conversionFactor);
});
