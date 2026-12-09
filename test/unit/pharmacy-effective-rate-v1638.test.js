// spec-v1638 tool 24: effective rate against a guarantee.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pharmacyEffectiveRate } from '../../lib/pharmacy-effective-rate-v1638.js';

test('achieved rate is one minus ingredient cost paid over AWP', () => {
  const r = pharmacyEffectiveRate({ awp: 1000000, ingredientPaid: 180000 });
  assert.deepEqual([r.achievedDiscountPercent, r.flag], [82, 'achieved-rate']);
});

test('a shallower discount than the guarantee is a true-up the pharmacy would owe', () => {
  // Guarantee AWP - 85%, achieved AWP - 82%: 3 points of $1,000,000 is $30,000.
  const r = pharmacyEffectiveRate({ awp: 1000000, ingredientPaid: 180000, guaranteedDiscountPercent: 85 });
  assert.deepEqual([r.trueUpExposure, r.flag], [30000, 'true-up-would-take-back']);
  const under = pharmacyEffectiveRate({ awp: 1000000, ingredientPaid: 140000, guaranteedDiscountPercent: 85 });
  assert.deepEqual([under.trueUpExposure, under.flag], [-10000, 'true-up-would-pay-pharmacy']);
  assert.equal(pharmacyEffectiveRate({ awp: 1000000, ingredientPaid: 150000, guaranteedDiscountPercent: 85 }).flag, 'at-the-guarantee');
});

test('net reimbursement and margin per prescription, before and after the true-up', () => {
  const r = pharmacyEffectiveRate({ awp: 1000000, ingredientPaid: 180000, guaranteedDiscountPercent: 85, prescriptions: 10000, dispensingFees: 5000, concessions: 9000, acquisitionCost: 120000 });
  // (180,000 + 5,000 - 9,000) / 10,000 = 17.60; less 12.00 acquisition = 5.60; less 3.00 true-up = 2.60.
  assert.deepEqual([r.netReimbursementPerRx, r.netMarginPerRx, r.netMarginPerRxAfterTrueUp, r.concessionPercentOfIngredient], [17.6, 5.6, 2.6, 5]);
});

test('nothing is defaulted', () => {
  assert.match(pharmacyEffectiveRate({}).message, /^Enter the sum of AWP/);
  assert.match(pharmacyEffectiveRate({ awp: 100, ingredientPaid: 20, prescriptions: 5 }).message, /^Enter the dispensing fees paid/);
  assert.equal(pharmacyEffectiveRate({ awp: 0, ingredientPaid: 20 }).valid, false);
  assert.match(pharmacyEffectiveRate({ awp: 100, ingredientPaid: 20 }).notes.join(' '), /No guaranteed rate was entered/);
});

// spec-v1638 tool 24, claims mode: brand and generic summed separately, the generic dispensing rate, and
// claims where the patient paid more than the pharmacy kept.
test('claims list: each type against its guarantee, the generic dispensing rate, and patient pay above what was kept', () => {
  const claims = ['Claim,Type,AWP,Ingredient cost paid,Dispensing fee,Concessions,Patient pay',
    'C1,generic,100,10,1,0,5', 'C2,generic,100,20,1,0,40', 'C3,brand,1000,820,1,0,30', 'C4,other,50,5,0,0,0'].join('\n');
  const r = pharmacyEffectiveRate({ claims, guaranteedGenericPercent: 88, guaranteedBrandPercent: 19 });
  assert.deepEqual([r.generic.claims, r.generic.achievedDiscountPercent, r.generic.trueUpExposure], [2, 85, 6]);
  assert.deepEqual([r.brand.achievedDiscountPercent, r.brand.trueUpExposure], [18, 10]);
  assert.equal(r.genericDispensingRatePercent, 66.67);
  assert.equal(r.patientPaidMoreThanKept, 1);
  const t = r.notes.join(' ');
  assert.match(t, /C2: patient paid \$40\.00, the pharmacy kept \$21\.00/);
  assert.match(t, /1 row was left out/);
  assert.equal(r.abnormal, true);
  assert.match(pharmacyEffectiveRate({ claims: 'Type,AWP\ngeneric,10' }).message, /names the ingredient cost paid column/);
  assert.match(pharmacyEffectiveRate({ claims: 'Type,AWP,Ingredient cost paid\ngeneric,10,2' }).notes.join(' '), /no patient pay column/);
});

// spec-v1878: a blank ingredient-cost cell was summed as $0, so the achieved discount came out better than
// the claims earned -- and the direction matters, because this figure is what a pharmacy takes to its PBM.
// On three claims at AWP $100 each, two paid $20 and one blank, against an 85% guarantee:
//   before   3 claims, 86.67% achieved, trueUpExposure -5  (the pharmacy beat its guarantee, nothing owed)
//   now      2 claims, 80.00% achieved, trueUpExposure +10 (a true-up is owed), and the row is reported
// A blank in an ADD-ON column is still nothing added: skipping a good claim over an unstated fee would be
// worse than reading the fee as zero, which is what a blank there means.
test('a blank ingredient cost leaves the claim out instead of reading it as $0', () => {
  const claims = (rows) => ['type,AWP,ingredient cost paid,dispensing fee', ...rows].join('\n');
  const rate = (rows, guaranteedGenericPercent = 85) => pharmacyEffectiveRate({
    mode: 'claims', claims: claims(rows), guaranteedGenericPercent,
  });

  const blank = rate(['generic,100,20,1', 'generic,100,,1', 'generic,100,20,1']);
  assert.equal(blank.valid, true);
  assert.equal(blank.generic.claims, 2, 'the claim with no ingredient cost is not counted');
  assert.equal(blank.generic.achievedDiscountPercent, 80, 'and the discount is what the other two earned');
  assert.equal(blank.generic.trueUpExposure, 10, 'which owes a true-up, where the old reading owed none');
  assert.ok(blank.notes.some((n) => /1 row was left out/.test(n)), 'and the reader is told a row was left out');

  // The same figures stated in full, for the contrast.
  const full = rate(['generic,100,20,1', 'generic,100,20,1']);
  assert.equal(full.generic.achievedDiscountPercent, 80);
  assert.ok(!full.notes.some((n) => /left out/.test(n)));

  // A real zero is a figure the file stated, and is still read.
  const zero = rate(['generic,100,0,1', 'generic,100,20,1']);
  assert.equal(zero.generic.claims, 2);
  assert.equal(zero.generic.achievedDiscountPercent, 90);

  // A blank add-on column is nothing added, not a reason to drop the claim.
  const noFee = rate(['generic,100,20,1', 'generic,100,20,', 'generic,100,20,1']);
  assert.equal(noFee.generic.claims, 3, 'every claim is still counted');
  assert.ok(!noFee.notes.some((n) => /left out/.test(n)));
});
