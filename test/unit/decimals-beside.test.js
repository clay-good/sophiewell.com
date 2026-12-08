// spec-v1845: a figure printed on the wrong side of the line printed beside it.
//
// A band is read from the unrounded value and then printed rounded. At the edge those two disagree in public,
// and three tools did: the NAFLD Fibrosis Score banded on 0.676 and shown to two decimals printed "0.68" for
// a score of 0.6759 that it called indeterminate; `blackburne-peel` printed "1.000" for a ratio it had just
// called above 1.00; `dead-space` printed a fraction of "0.6" beside the words "Vd/Vt over 0.6".
//
// `decimalsBeside` in lib/num.js is the one rule: the smallest precision at which the printed figure falls on
// the same side of every cutoff as the value the band was read from. `scripts/probe-band-edge.mjs` is the
// finder, gated in finder-ledgers.test.js; this is the rule and the three tools at their own edges.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decimalsBeside } from '../../lib/num.js';
import { nafldFibrosis } from '../../lib/hepgi-v93.js';
import { blackburnePeel } from '../../lib/blackburne-peel-v1469.js';
import { deadSpace } from '../../lib/hemodynamics-v87.js';

test('a figure nowhere near a cutoff keeps the house precision', () => {
  assert.equal(decimalsBeside(1.22, [4.2, 6.9]), 2);
  assert.equal(decimalsBeside(-2.16, [-1.455, 0.676]), 2);
  assert.equal(decimalsBeside(0.67, [0.6]), 2);
});

test('a figure that rounds across a cutoff gains the decimals it needs', () => {
  // 0.6759 is below 0.676 and rounds to 0.68, which is above it. Three decimals round it ONTO the cutoff,
  // which is not the same side either; four say what the band was read from.
  assert.equal(decimalsBeside(0.6759, [-1.455, 0.676]), 4);
  assert.equal(decimalsBeside(1.0000033, [0.54, 1.06, 0.8, 1]), 6);
  assert.equal(decimalsBeside(0.6004, [0.6]), 4);
});

test('a figure exactly on a cutoff prints as that cutoff', () => {
  assert.equal(decimalsBeside(0.6, [0.6]), 2);
  assert.equal(decimalsBeside(1, [0.8, 1]), 2);
});

test('it never asks for more than it can use', () => {
  assert.equal(decimalsBeside(Number.NaN, [1]), 2);
  assert.equal(decimalsBeside(0.5, []), 2);
  assert.equal(decimalsBeside(0.6000000001, [0.6], 2, 4), 4, 'past the ceiling it gives the ceiling');
});

test('the NAFLD Fibrosis Score prints on its own side of 0.676', () => {
  // The band is read from the unrounded score; the figure beside it must agree with that reading.
  const near = nafldFibrosis({ age: 59.95, bmi: 31, igt: 'no', platelets: 180, albumin: 3.6, ast: 54, alt: 42 });
  assert.equal(near.valid, true);
  const [, shown] = /Score (-?[\d.]+):/.exec(near.band);
  const high = near.band.includes('> 0.676');
  assert.equal(Number(shown) > 0.676, high, `"${near.band}" prints a figure on the wrong side of 0.676`);
});

test('the Blackburne-Peel index prints on its own side of every cutoff it names', () => {
  const r = blackburnePeel({ distanceA: 30.01, lengthB: 30 });
  assert.equal(r.valid, true);
  assert.match(r.band, /index 1\.0003 /, `a ratio above 1.00 must not print as "1.000": ${r.band}`);
  assert.match(r.band, /above 1\.00, the high cutoff/);
  // And nothing moves for a ratio that is not at an edge.
  assert.match(blackburnePeel({ distanceA: 24, lengthB: 30 }).band, /index 0\.80 /);
});

test('the dead-space fraction prints on its own side of 0.6', () => {
  // PaCO2 50, expired 19.98 -> 0.6004: over the threshold, and it had printed as 0.6.
  const r = deadSpace({ paco2: 50, expiredCo2: 19.98, source: 'peco2' });
  assert.equal(r.valid, true);
  assert.equal(r.elevated, true);
  assert.ok(r.ratio > 0.6, `the reported fraction ${r.ratio} is not over the 0.6 its band names`);
  assert.ok(r.ratioPercent > 60, `the reported percentage ${r.ratioPercent} is not over 60`);
  // The worked example is nowhere near the edge and reads as it always has.
  const ex = deadSpace({ paco2: 40, expiredCo2: 13.2, source: 'peco2' });
  assert.equal(ex.ratio, 0.67);
  assert.equal(ex.ratioPercent, 67);
});
