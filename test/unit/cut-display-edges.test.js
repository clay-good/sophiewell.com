// spec-v1845: a figure printed on the wrong side of the line printed beside it.
//
// A band is read from the unrounded value and then printed rounded. At the edge those two disagree in public,
// and three tools did: the NAFLD Fibrosis Score banded on 0.676 and shown to two decimals printed "0.68" for
// a score of 0.6759 that it called indeterminate; `blackburne-peel` printed "1.000" for a ratio it had just
// called above 1.00; `dead-space` printed a fraction of "0.6" beside the words "Vd/Vt over 0.6".
//
// `dpSafe` in lib/cut-display.js is the one rule, and it was already there: the fewest digits at which the
// printed figure falls on the same side of every cutoff as the value the band was read from. spec-v1845
// wrote a second copy of it in lib/num.js before finding this one, which is the mistake lib/num.js exists to
// stop making; there is one rule again. `scripts/probe-band-edge.mjs` is the finder, gated in
// finder-ledgers.test.js; this is the rule and the three tools at their own edges.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dpSafe, sigSafe } from '../../lib/cut-display.js';
import { nafldFibrosis } from '../../lib/hepgi-v93.js';
import { blackburnePeel } from '../../lib/blackburne-peel-v1469.js';
import { deadSpace } from '../../lib/hemodynamics-v87.js';
import { hypoglycemiaLevel } from '../../lib/hypoglycemia-level-v1446.js';

test('a figure nowhere near a cutoff keeps the house precision', () => {
  assert.equal(dpSafe(1.22, [4.2, 6.9], 2), 1.22);
  assert.equal(dpSafe(-2.16, [-1.455, 0.676], 2), -2.16);
  assert.equal(dpSafe(0.67, [0.6], 2), 0.67);
});

test('a figure that rounds across a cutoff gains the digits it needs', () => {
  // 0.6759 is below 0.676 and rounds to 0.68, which is above it. Three decimals round it ONTO the cutoff,
  // which is not the same side either; four say what the band was read from.
  assert.equal(dpSafe(0.6759, [-1.455, 0.676], 2), 0.6759);
  assert.equal(dpSafe(1.0000033, [0.54, 1.06, 0.8, 1], 2), 1.000003, 'six decimals is the fewest that stays above 1.00');
  assert.equal(dpSafe(0.6004, [0.6], 2), 0.6004);
});

test('a figure exactly on a cutoff prints as that cutoff', () => {
  assert.equal(dpSafe(0.6, [0.6], 2), 0.6);
  assert.equal(dpSafe(1, [0.8, 1], 2), 1);
  // spec-v1848: and when the cutoff itself does not terminate, it is rounded to the digits being shown
  // rather than compared in full. Against the raw 70/18 nothing but 3.888888888888889 counted as equal, and
  // that is what hypoglycemia-level printed.
  assert.equal(dpSafe(70 / 18, [54 / 18, 70 / 18], 1), 3.9);
  assert.equal(dpSafe(69.95 / 18, [54 / 18, 70 / 18], 1), 3.886, 'a value just under it still says so');
});

test('significant digits follow the same rule', () => {
  assert.equal(sigSafe(49.9956, [50], 4), 49.996);
  assert.equal(sigSafe(12.3, [50], 4), 12.3);
});

test('the NAFLD Fibrosis Score prints on its own side of 0.676', () => {
  // The band is read from the unrounded score; the figure beside it must agree with that reading. These two
  // ages sit either side of the cutoff and both round to 0.68 at the house precision, which is the defect.
  for (const age of [77.8, 77.85, 77.9, 78]) {
    const r = nafldFibrosis({ age, bmi: 31, igt: 'no', platelets: 180, albumin: 3.6, ast: 54, alt: 42 });
    assert.equal(r.valid, true);
    const [, shown] = /Score (-?[\d.]+):/.exec(r.band);
    const high = r.band.includes('> 0.676');
    assert.equal(Number(shown) > 0.676, high, `"${r.band}" prints a figure on the wrong side of 0.676`);
  }
  // And the pair straddling it really does straddle it, so the loop above is not checking one side twice.
  assert.match(nafldFibrosis({ age: 77.8, bmi: 31, igt: 'no', platelets: 180, albumin: 3.6, ast: 54, alt: 42 }).band, /indeterminate/);
  // Two decimals are enough on both sides here, once they are allowed to differ: 0.6759 prints as 0.67 and
  // 0.6763 as 0.68, where the house rounding printed 0.68 for both and put one of them above a ceiling its own
  // band said it was under.
  assert.match(nafldFibrosis({ age: 77.85, bmi: 31, igt: 'no', platelets: 180, albumin: 3.6, ast: 54, alt: 42 }).band, /Score 0\.68: NFS > 0\.676/);
  assert.match(nafldFibrosis({ age: 77.8, bmi: 31, igt: 'no', platelets: 180, albumin: 3.6, ast: 54, alt: 42 }).band, /Score 0\.67: NFS between/);
});

test('the ADA hypoglycemia levels print a glucose in mmol/L that agrees with the level', () => {
  const at70 = hypoglycemiaLevel({ glucoseMgDl: 70, needsAssistance: 'no' });
  assert.match(at70.band, /glucose 70 mg\/dL, 3\.9 mmol\/L/, at70.band);
  assert.match(at70.band, /or above/);
  const under = hypoglycemiaLevel({ glucoseMgDl: 69.95, needsAssistance: 'no' });
  assert.match(under.band, /glucose 69\.95 mg\/dL, 3\.886 mmol\/L/, under.band);
  assert.match(under.band, /below 70 mg\/dL/);
  // Nothing in either answer carries float noise: that is what the reader saw before (3.888888888888889).
  for (const band of [at70.band, under.band]) assert.doesNotMatch(band, /\d+\.\d{10,}/, band);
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
