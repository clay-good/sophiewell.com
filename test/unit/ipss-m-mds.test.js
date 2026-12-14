// spec-v1994: IPSS-M, held to the authors' own reference code.
//
// The three patients below are the R package ipssm's example file
// (inst/extdata/IPSSMexample.csv) and the expected values are its test suite's
// (tests/testthat/test_ipssm.R), best / mean / worst. pp347 has three residual
// genes not tested, so its scenarios differ; the other two are complete.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ipssmMds, IPSSM_GENES } from '../../lib/myeloid-prognosis-v199.js';

const allGenes = (v) => Object.fromEntries(IPSSM_GENES.map(([arg]) => [arg, v]));
const NO_CYTO = { del5q: 'no', del7q: 'no', complex: 'no', del17p: 'no' };

const pp347 = {
  hb: 9.6, plt: 281, blasts: 9, cyto: 'good', ...NO_CYTO, tp53: '0', tp53Loh: 'no',
  ...allGenes('no'), asxl1: 'yes', srsf2: 'yes', stag2: 'yes',
  residualMutated: 0, residualNotTested: 3,
};
const pp564 = {
  hb: 7.5, plt: 23, blasts: 16, cyto: 'very-poor', del5q: 'yes', del7q: 'yes', complex: 'yes', del17p: 'no',
  tp53: '1', tp53Vaf: 85, tp53Loh: 'yes', ...allGenes('no'), residualMutated: 1, residualNotTested: 0,
};
const zeroScore = {
  hb: 10, plt: 10, blasts: 10, cyto: 'very-good', ...NO_CYTO, tp53: '0', tp53Loh: 'no',
  ...allGenes('no'), bcor: 'yes', residualMutated: 0, residualNotTested: 0,
};

test('the R package\'s three test patients, best / mean / worst', () => {
  for (const [p, best, mean, worst, cats] of [
    [pp347, 0.3, 0.31, 0.63, ['Moderate High', 'Moderate High', 'High']],
    [pp564, 4.55, 4.55, 4.55, ['Very High', 'Very High', 'Very High']],
    [zeroScore, 0, 0, 0, ['Moderate Low', 'Moderate Low', 'Moderate Low']],
  ]) {
    const r = ipssmMds(p);
    assert.equal(r.valid, true);
    assert.deepEqual([r.best, r.score, r.worst], [best, mean, worst]);
    assert.deepEqual([r.bestCategory, r.category, r.worstCategory], cats);
  }
  assert.equal(ipssmMds(pp347).band, 'IPSS-M risk score 0.31: Moderate High.');
  assert.equal(ipssmMds(pp347).range, 'Not tested or not known: 3 of the 12 other residual genes. The score fills each with the cohort mean; at their best and worst it could run from 0.30 (Moderate High) to 0.63 (High).');
  assert.equal(ipssmMds(pp564).range, null);
});

test('TP53: a VAF above 55% or a 17p deletion makes one mutation multi-hit', () => {
  const base = { ...zeroScore, bcor: 'no', tp53: '1', tp53Loh: 'unknown' };
  const unknown = ipssmMds(base);
  assert.notEqual(unknown.best, unknown.worst, 'one mutation, LOH unknown: the allelic state is missing');
  const byVaf = ipssmMds({ ...base, tp53Vaf: 60 });
  const byDel = ipssmMds({ ...base, del17p: 'yes' });
  const byLoh = ipssmMds({ ...base, tp53Loh: 'yes' });
  assert.equal(byVaf.score, byLoh.score);
  assert.equal(byDel.score, byLoh.score);
  assert.equal(byVaf.best, byVaf.worst);
  const mono = ipssmMds({ ...base, tp53Vaf: 40, tp53Loh: 'no' });
  assert.ok(byLoh.score - mono.score > 1.6, 'multi-hit TP53 is the heaviest single weight (1.18 / ln 2)');
});

test('SF3B1: isolated del(5q) and the co-mutation rule', () => {
  const sf = { ...zeroScore, bcor: 'no', sf3b1: 'yes' };
  const alpha = ipssmMds(sf);
  const with5q = ipssmMds({ ...sf, del5q: 'yes' });
  const withSrsf2 = ipssmMds({ ...sf, srsf2: 'yes' });
  // alone, SF3B1 lowers the score (weight -0.0794); with isolated 5q it raises it (0.504)
  assert.ok(alpha.score < ipssmMds({ ...sf, sf3b1: 'no' }).score);
  assert.ok(with5q.score > alpha.score + 0.5);
  assert.ok(withSrsf2.score > alpha.score);
});

test('refuses what it cannot score, and never assumes', () => {
  assert.equal(ipssmMds({}).valid, false);
  assert.match(ipssmMds({ ...pp347, cyto: '' }).band, /cytogenetic risk group/);
  assert.match(ipssmMds({ ...pp347, hb: 3 }).band, /between 4 and 20/);
  assert.match(ipssmMds({ ...pp347, blasts: 25 }).band, /between 0 and 20/);
  assert.match(ipssmMds({ ...pp347, residualNotTested: 1.5 }).band, /whole number/);
  assert.match(ipssmMds({ ...pp347, residualMutated: 8, residualNotTested: 8 }).band, /more than 12/);
  // every gene left at "not tested" still scores, with the range open
  assert.match(ipssmMds({ hb: 9.6, plt: 281, blasts: 9, cyto: 'good' }).band, /0 and 12 if none were sequenced/);
  const bare = ipssmMds({ hb: 9.6, plt: 281, blasts: 9, cyto: 'good', residualMutated: 0, residualNotTested: 12 });
  assert.equal(bare.valid, true);
  assert.ok(bare.worst - bare.best > 5);
});
