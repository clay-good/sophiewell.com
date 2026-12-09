// spec-v1875: lib/gamma-quantile.js had no test, and four tools publish confidence limits out of it --
// smr-v1659 (exact Poisson limits, NCI SEER*Stat), disproportionality-2x2-v1634 (Noren 2013's exact IC
// limits at an observed count of 0), nhsn-sir-v1655 and sample-size-v1769. A Lanczos log-gamma, a series
// and a continued fraction, and a bisection: all correct, and nothing said so.
//
// The reference values are chi-square quantiles, which this file's own identity converts to:
// X2(v, p) = 2 x gammaQuantile(v / 2, p). They are the standard table values, to six decimals.

import test from 'node:test';
import assert from 'node:assert/strict';

import { gammaP, gammaQuantile } from '../../lib/gamma-quantile.js';

const chi2 = (df, p) => 2 * gammaQuantile(df / 2, p);
const close = (got, want, rel, what) => {
  assert.ok(Math.abs(got - want) <= Math.abs(want) * rel,
    `${what}: got ${got}, want ${want} (relative error ${(Math.abs(got - want) / Math.abs(want)).toExponential(2)} > ${rel})`);
};

test('the chi-square quantiles this file is used for', () => {
  for (const [df, p, want] of [
    [1, 0.95, 3.841459],
    [1, 0.975, 5.023886],
    [2, 0.95, 5.991465],
    [2, 0.975, 7.377759],
    [10, 0.95, 18.307038],
    [20, 0.025, 9.590777],
    [20, 0.5, 19.337429],
    [22, 0.975, 36.780691],
    [100, 0.95, 124.342113],
  ]) close(chi2(df, p), want, 1e-6, `chi2(${df}, ${p})`);
});

test('the exact Poisson limits the SMR tool publishes', () => {
  // An exact (Garwood) two-sided 95% interval for an observed count x is
  // [X2(2x, 0.025) / 2, X2(2x + 2, 0.975) / 2], which is what SEER*Stat prints.
  close(chi2(2 * 0 + 2, 0.975) / 2, 3.688879, 1e-6, 'x = 0, upper');
  assert.equal(chi2(0, 0.025) / 2, 0, 'x = 0 has no lower limit: the chi-square on 0 degrees of freedom');
  close(chi2(2 * 10, 0.025) / 2, 4.795389, 1e-6, 'x = 10, lower');
  close(chi2(2 * 10 + 2, 0.975) / 2, 18.390356, 1e-6, 'x = 10, upper');
  // The x = 100 pair is not a six-decimal table value anyone publishes, so it was settled the other way
  // round, by asking the distribution function -- which the P(1, x) = 1 - e^-x identity below pins to 1e-14
  // independently of the bisection. gammaP(100, 81.363991) is 0.025000000000 and gammaP(101, 121.626794) is
  // 0.975000000000, each to twelve places, which is what a quantile at that p means.
  close(chi2(2 * 100, 0.025) / 2, 81.363991, 1e-6, 'x = 100, lower');
  close(chi2(2 * 100 + 2, 0.975) / 2, 121.626794, 1e-6, 'x = 100, upper');
});

test('gammaP against the closed forms it has', () => {
  // a = 1 is the exponential distribution: P(1, x) = 1 - e^-x.
  for (const x of [0.25, 1, 2.5, 10]) close(gammaP(1, x), 1 - Math.exp(-x), 1e-14, `P(1, ${x})`);
  // a = 1/2 is the half-normal: P(1/2, x) = erf(sqrt(x)). Two table values of erf.
  close(gammaP(0.5, 1), 0.842701, 1e-6, 'P(1/2, 1) = erf(1)');
  close(gammaP(0.5, 0.25), 0.520500, 1e-6, 'P(1/2, 1/4) = erf(1/2)');
  // The series branch (x < a + 1) and the continued-fraction branch (x >= a + 1) must agree at the seam.
  const a = 4;
  close(gammaP(a, a + 1 - 1e-9), gammaP(a, a + 1 + 1e-9), 1e-9, 'the two branches meet');
});

// nhsn-sir-v1655 and sample-size-v1769 do not take a quantile from this file at all. Each reaches gammaP
// through its half-integer branch for a standard normal CDF, written the same way in both:
//   normalCdf(z) = 0.5 * (1 + Math.sign(z) * gammaP(0.5, (z * z) / 2))
// A chi-square table cannot check that branch, so it is asserted here, at the z values a two-sided 95%
// interval uses. (The line itself is written out twice, once in each module; both copies agree.)
test('the normal CDF two tools build out of gammaP', () => {
  const normalCdf = (z) => 0.5 * (1 + Math.sign(z) * gammaP(0.5, (z * z) / 2));
  for (const [z, want] of [
    [0, 0.5],
    [1, 0.841345],
    [1.959964, 0.975],
    [-1.959964, 0.025],
    [2.575829, 0.995],
    [-3, 0.001349898],
  ]) close(normalCdf(z), want, 1e-5, `Phi(${z})`);
  // Symmetric about zero, which is the property the two-sided interval leans on.
  for (const z of [0.25, 1, 2.5]) close(normalCdf(z) + normalCdf(-z), 1, 1e-12, `Phi(${z}) + Phi(-${z})`);
});

test('gammaP is a distribution function', () => {
  assert.equal(gammaP(3, 0), 0, 'no mass at or below zero');
  assert.equal(gammaP(3, -1), 0);
  let last = 0;
  for (const x of [0.1, 0.5, 1, 2, 4, 8, 16, 32, 64]) {
    const p = gammaP(3, x);
    assert.ok(p >= last, `P(3, ${x}) = ${p} is not below P at the previous x (${last})`);
    assert.ok(p <= 1, `P(3, ${x}) = ${p} is not above 1`);
    last = p;
  }
  close(gammaP(3, 200), 1, 1e-12, 'P(3, 200)');
});

test('gammaQuantile inverts gammaP', () => {
  for (const k of [0.5, 1, 3, 25, 400]) {
    for (const p of [0.005, 0.025, 0.5, 0.975, 0.995]) {
      const q = gammaQuantile(k, p);
      close(gammaP(k, q), p, 1e-9, `P(${k}, Q(${k}, ${p}))`);
    }
  }
});

test('the shapes the callers can reach', () => {
  assert.equal(gammaQuantile(0, 0.95), 0, 'shape 0 is the chi-square on 0 degrees of freedom');
  assert.equal(gammaQuantile(-1, 0.95), 0, 'and a negative shape is not a distribution');

  // A quantile of 0 or 1 is not a quantile anyone needs, but the bisection must still come back, because it
  // widens its upper bound in a loop: `while (gammaP(k, hi) < p) hi *= 2`.
  const top = gammaQuantile(3, 1);
  assert.ok(Number.isFinite(top) && top > 0, 'p = 1 returns a finite number rather than looping');
  const bottom = gammaQuantile(3, 0);
  assert.ok(bottom >= 0 && bottom < 1e-30, 'p = 0 returns the bottom of the range');

  // A shape large enough that the normal approximation is close: X2(20000, 0.975) / 2, where the Wilson-
  // Hilferty approximation gives 10196.9. This is the branch a large denominator reaches in the SIR tool.
  close(gammaQuantile(10000, 0.975), 10196.94, 1e-5, 'a shape of ten thousand');
});
