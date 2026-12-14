// spec-v1993: the CRASH-2 simple prognostic model (Perel 2012, BMJ 345:e5166, PMC3419468, web appendix).
// The appendix prints the age term as -0.289 and does not say how age is scaled, so the model is pinned to
// the paper's own chart (figure 4): 300 cells, each colored by the model at the cell's midpoint.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crash2 } from '../../lib/resus-trauma-v207.js';

// Rows: ages 15-29, 30-49, 50-69, 70-81, each with GCS 15-14, 13-11, 10-8, 7-5, 4-3. Columns: high, middle,
// then low income, each with SBP under 71, 71-110, 111-160, 161-190, over 190. 0 = under 6%, 1 = 6-20%,
// 2 = 21-50%, 3 = over 50%. Read from the figure's pixels; every cell is a single color.
const CHART = `100012000121011 200012101221112 210123111232123 321123222332223 322233323333333
100012101121012 210112111231112 211123212232223 321233222333233 332233333333333
100012101221112 210123111232122 311123212332223 322233323333233 332333333333333
210123111232123 311123212332223 322233322333233 332333333333333 333333333333333`.split(/\s+/);
const AGE = [22, 39.5, 59.5, 75.5];
const GCS = [14.5, 12, 9, 6, 3.5];
const SBP = [90.5, 135.5, 175.5]; // the three closed columns; the open-ended two have no stated midpoint
const INCOME = ['high', 'middle', 'low'];
const EDGES = [6, 20, 50];
const group = (pct) => (pct < 6 ? 0 : pct <= 20 ? 1 : pct <= 50 ? 2 : 3);

test('reproduces the paper\'s chart: 175 of the 180 closed cells, the rest within 2.5 points of a band edge', () => {
  let agree = 0;
  const off = [];
  for (let a = 0; a < 4; a++) for (let g = 0; g < 5; g++) for (let i = 0; i < 3; i++) for (let s = 0; s < 3; s++) {
    // The chart's midpoints are fractional (GCS 14.5), which the library refuses as a GCS, so the
    // equation is evaluated directly here; the next test holds the library to the same equation.
    const want = +CHART[a * 5 + g][i * 5 + s + 1];
    const A = (AGE[a] - 20) / 10, S = (SBP[s] - 120) / 10, G = GCS[g] - 15;
    const l = -4.333 + [0, 0.742, 1.224][i] + 0.289 * A - 0.085 * A * A + 0.015 * A ** 3
      - 0.128 * S + 0.028 * S * S + 0.002 * S ** 3 - 0.231 * G + 0.005 * G * G;
    const pct = 100 / (1 + Math.exp(-l));
    if (group(pct) === want) agree += 1;
    else off.push(Math.min(...EDGES.map((e) => Math.abs(pct - e))));
  }
  assert.equal(agree, 175);
  assert.ok(off.every((d) => d < 2.5), `a mismatch far from a band edge: ${off}`);
});

test('the library computes the same equation', () => {
  const r = crash2({ age: 40, sbp: 90, gcs: 12, income: 'middle' });
  assert.equal(r.valid, true);
  // by hand: AGE 2, SBP -3, GCS -3 -> -4.333 + 0.742 + 0.578 - 0.34 + 0.12 + 0.384 + 0.252 - 0.054 + 0.693 + 0.045
  assert.ok(Math.abs(r.fraction - 1 / (1 + Math.exp(-(-4.333 + 0.742 + 0.578 - 0.34 + 0.12 + 0.384 + 0.252 - 0.054 + 0.693 + 0.045)))) < 1e-12);
  assert.equal(r.risk, 12.9);
  assert.equal(r.band, 'CRASH-2 (middle-income country): risk of death in hospital within 4 weeks 12.9%, in the chart\'s 6 to 20% group.');
  assert.equal(crash2({ age: 22, sbp: 135, gcs: 15, income: 'high' }).group, 'under 6%');
  assert.equal(crash2({ age: 75, sbp: 60, gcs: 4, income: 'low' }).group, 'over 50%');
});

test('ages outside the chart, pressures past 200 mmHg, and fractional GCS are refused', () => {
  assert.equal(crash2({ age: 90, sbp: 90, gcs: 12, income: 'high' }).message,
    'The CRASH-2 chart covers ages 15 to 81; 90 is outside that range, and the model is not extrapolated.');
  assert.equal(crash2({ age: 14, sbp: 90, gcs: 12, income: 'high' }).valid, false);
  assert.equal(crash2({ age: 81, sbp: 90, gcs: 12, income: 'high' }).valid, true);
  assert.match(crash2({ age: 40, sbp: 240, gcs: 12, income: 'high' }).message, /must be between 20 and 200/);
  assert.equal(crash2({ age: 40, sbp: 200, gcs: 12, income: 'high' }).valid, true);
  assert.match(crash2({ age: 40, sbp: 90, gcs: 12.5, income: 'high' }).message, /whole number/);
});

test('a missing income level or blank field is asked for, never assumed', () => {
  assert.equal(crash2({ age: 40, sbp: 90, gcs: 12 }).valid, false);
  assert.equal(crash2({ age: 40, sbp: '', gcs: 12, income: 'high' }).valid, false);
});
