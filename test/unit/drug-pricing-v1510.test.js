// spec-v1510 tools 3, 4 and 5: negotiated-price refund, Medicaid URA, PBM reimbursement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mfpRefundCheck as m } from '../../lib/mfp-refund-v1510.js';
import { medicaidUra as u, computeUra } from '../../lib/medicaid-ura-v1510.js';
import { pbmReimbursementCheck as p } from '../../lib/pbm-reimbursement-v1510.js';

const now = new Date(Date.UTC(2026, 8, 26));

test('mfp-refund-check: the standard default refund is (WAC - MFP) x quantity', () => {
  const r = m({ drug: 'eliquis', serviceDate: '2026-09-01', quantity: '60', wac: '10.10', mfpUnit: '4.145072' }, now);
  assert.equal(r.refund, 357.3);
  assert.equal(r.expected, '2026-09-29');
});

test('mfp-refund-check: late after the expected date unless received; no refund without a negotiated price', () => {
  const base = { drug: 'eliquis', serviceDate: '2026-08-01', quantity: '60', wac: '10', mfpUnit: '4' };
  // spec-v1730: three states. "no" is late; a blank does not assert that nothing arrived.
  assert.equal(m({ ...base, received: 'no' }, now).bandLabel, 'Refund late');
  assert.match(m({ ...base, received: 'no' }, now).band, /No refund received by/);
  const blank = m(base, now);
  assert.equal(blank.bandLabel, 'Refund past due date');
  assert.doesNotMatch(blank.band, /No refund received/);
  assert.match(blank.band, /If it has not arrived by .*, follow up with the manufacturer/);
  assert.notEqual(m({ ...base, received: 'yes' }, now).bandLabel, 'Refund late');
  assert.equal(m({ ...base, received: 'yes' }, now).abnormal, false);
  assert.equal(m({ drug: 'ozempic', serviceDate: '2026-09-01' }, now).refund, 0);
});

test('medicaid-ura: basic plus inflation; generics 13%; the pre-2024 cap', () => {
  assert.equal(u({ category: 'brand', amp: '10', bestPrice: '6', baselineAmp: '4', baselineCpi: '200', currentCpi: '300' }).ura, 8);
  assert.equal(u({ category: 'generic', amp: '2' }).ura, 0.26);
  assert.equal(u({ category: 'brand-171', amp: '10' }).ura, 1.71);
  assert.equal(computeUra({ category: 'brand', amp: '10', bestPrice: '0.5', baselineAmp: '4', baselineCpi: '200', currentCpi: '300', year: '2023' }).ura, 10);
  assert.equal(u({ category: 'brand', amp: '10', baselineAmp: '4' }).valid, false);
});

// spec-v2027: 42 U.S.C. 1396r-8(c)(2)(D) caps the brand total at 100% of AMP for periods "after
// December 31, 2009, and before January 1, 2024"; (c)(3)(C)(ii)(IV)-(V) carries that cap to generics
// with "December 31, 2014". The generic cap was missing and the brand cap reached back before 2010.
test('medicaid-ura: the 100% AMP cap covers generics 2015-2023 and brands 2010-2023 only', () => {
  const big = { category: 'generic', amp: '10', baselineAmp: '1', baselineCpi: '100', currentCpi: '100.5' };
  assert.equal(computeUra({ ...big, year: '2020' }).ura, 10);    // 1.30 + 8.995 capped at AMP
  assert.equal(computeUra({ ...big, year: '2026' }).ura, 10.295);
  assert.equal(computeUra({ ...big, year: '2014' }).ura, 10.295); // before the generic cap began
  const b = { category: 'brand', amp: '10', bestPrice: '0.5', baselineAmp: '4', baselineCpi: '200', currentCpi: '300' };
  assert.equal(computeUra({ ...b, year: '2009' }).ura, 13.5);    // 9.50 + 4.00, no cap before 2010
});

test('pbm-reimbursement-check: AWP - 18% + $1.50, underpaid and underwater', () => {
  const r = p({ benchmark: 'awp', benchmarkPrice: '5', percent: '-18', fee: '1.50', quantity: '30', paid: '120', cost: '4.2' });
  assert.equal(r.expected, 124.5);
  assert.equal(r.difference, -4.5);
  assert.match(r.band, /underwater by \$6\.00/);
  assert.equal(p({ benchmark: 'wac', benchmarkPrice: '10', percent: '2', quantity: '10', paid: '102' }).difference, 0);
});

test('blank inputs ask', () => {
  assert.equal(p({}).valid, false);
  assert.equal(u({}).valid, false);
  assert.equal(m({ drug: 'eliquis' }, now).valid, false);
});
