// spec-v167 2.2: cerebroplacental ratio. CPR < 1.08 (Gramellini) flags cerebral redistribution;
// the UA-PI denominator is guarded.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cerebroplacentalRatio } from '../../lib/oneformula-v167.js';

test('tile example: MCA-PI 1.2 / UA-PI 1.5 → CPR 0.8, redistribution flag', () => {
  const r = cerebroplacentalRatio({ mca: 1.2, ua: 1.5 });
  assert.equal(r.valid, true);
  assert.equal(r.cpr, 0.8);
  assert.equal(r.abnormal, true);
  assert.match(r.band, /redistribution/);
});

test('CPR ≥ 1 is normal', () => {
  const r = cerebroplacentalRatio({ mca: 1.8, ua: 1.0 });
  assert.equal(r.cpr, 1.8);
  assert.equal(r.abnormal, false);
});

// spec-v2023: Gramellini 1992 (abstract, PMID 1738525) set the cutoff at 1.08, not 1; the old
// expectation that a CPR of 1 is normal followed a cutoff the cited source does not print.
test('CPR 1 is below the 1.08 cutoff; exactly 1.08 is not flagged', () => {
  const r = cerebroplacentalRatio({ mca: 1.4, ua: 1.4 });
  assert.equal(r.cpr, 1);
  assert.equal(r.abnormal, true);
  assert.match(r.band, /below 1\.08/);
  const e = cerebroplacentalRatio({ mca: 1.08, ua: 1 });
  assert.equal(e.abnormal, false);
});

test('spec-v2023: the ratio is compared before it is rounded', () => {
  const r = cerebroplacentalRatio({ mca: 1.0799, ua: 1 });
  assert.equal(r.abnormal, true);
  assert.notEqual(r.cpr, 1.08);
  assert.match(r.band, /below 1\.08/);
});

test('guards: blank inputs, zero UA-PI', () => {
  assert.equal(cerebroplacentalRatio({ mca: 1.2 }).valid, false);
  assert.equal(cerebroplacentalRatio({ mca: 1.2, ua: 0 }).valid, false);
  assert.equal(cerebroplacentalRatio({}).valid, false);
});
