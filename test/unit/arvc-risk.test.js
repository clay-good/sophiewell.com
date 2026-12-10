// spec-v209 2.2 / spec-v1914: ARVC 5-year ventricular-arrhythmia risk.
// P(VA at 5 years) = 1 - 0.8396^exp(LP), LP = 0.488*male - 0.022*age
// + 0.657*recent syncope + 0.811*NSVT + 0.170*ln(24 h PVC count)
// + 0.113*(anterior + inferior leads with TWI) - 0.025*RVEF.
//
// Coefficients spec-v97 cross-verified THREE ways against the 2022
// REPUBLICATION (Eur Heart J 2022;43(32):e1-e9) -- never the retracted 2019
// original: the republication's own formula (PMC9392651), an independent
// external validation that restates it verbatim (PMC9392650), and the
// republication's hazard-ratio table, since each coefficient is the log of its
// published HR. That last one is an arithmetic check on the transcription, and
// it is asserted below.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arvcRisk } from '../../lib/cardiology-risk-v209.js';

const BASE = { age: 35, sex: 'M', nsvt: true, pvc24h: 1000, twiLeads: 4, rvef: 40 };

test('worked example: 35-year-old man, NSVT, 1000 PVCs, 4 leads TWI, RVEF 40%', () => {
  const r = arvcRisk(BASE);
  assert.equal(r.valid, true);
  assert.equal(r.score, 42.6);
});

test('low-burden profile -> low risk', () => {
  const r = arvcRisk({ age: 60, sex: 'F', pvc24h: 100, twiLeads: 0, rvef: 55 });
  assert.equal(r.score, 2.55);
});

test('reproduces the published formula independently', () => {
  const lp = 0.488 - 0.022 * 42 + 0.657 + 0.170 * Math.log(2500) + 0.113 * 6 - 0.025 * 35;
  const expected = Math.round((1 - Math.pow(0.8396, Math.exp(lp))) * 100 * 100) / 100;
  const r = arvcRisk({ age: 42, sex: 'M', syncope: true, pvc24h: 2500, twiLeads: 6, rvef: 35 });
  assert.equal(r.score, expected);
});

// Each coefficient must equal the log of the hazard ratio the same paper
// publishes in its model table. A transcription slip in any one of them shows
// up here even if every other test still passes.
test('every coefficient is the log of its published hazard ratio', () => {
  const pairs = [
    ['male sex', 0.488, 1.63],
    ['recent cardiac syncope', 0.657, 1.93],
    ['prior NSVT', 0.811, 2.25],
    ['24 h PVC count (ln)', 0.170, 1.19],
    ['leads with TWI', 0.113, 1.12],
  ];
  for (const [name, coeff, hr] of pairs) {
    assert.ok(Math.abs(Math.exp(coeff) - hr) < 0.006, `${name}: exp(${coeff}) is ${Math.exp(coeff).toFixed(4)}, not the published HR ${hr}`);
  }
  // Age and RVEF are published per unit DECREASE in the paper's table, so the
  // sign is inverted relative to the linear predictor.
  assert.ok(Math.abs(Math.exp(0.022) - 1.02) < 0.006, 'age: HR 0.98 per year increase');
  assert.ok(Math.abs(Math.exp(0.025) - 1.03) < 0.006, 'RVEF: HR 1.03 per % decrease');
});

// Sex is required and three-state: an unanswered sex must refuse, never score
// as female (spec-v1684).
test('an unanswered sex refuses rather than scoring as female', () => {
  const { sex, ...noSex } = BASE;
  const r = arvcRisk(noSex);
  assert.equal(r.valid, false);
  assert.match(r.message, /sex/i);
  assert.equal(r.score, undefined);
  assert.equal(arvcRisk({ ...noSex, sex: 'F' }).valid, true);
});

test('an empty form refuses and names every input', () => {
  const r = arvcRisk({});
  assert.equal(r.valid, false);
  assert.match(r.message, /age at diagnosis/i);
  assert.match(r.message, /PVC count/i);
  assert.match(r.message, /T-wave inversion/i);
  assert.match(r.message, /ejection fraction/i);
  assert.equal(r.score, undefined);
});

// The count enters as ln(), so 0 is outside the published domain, not a low
// value. It must be refused by name rather than quietly scored as ln(1) = 0.
test('a zero PVC count is refused as out of domain, not scored as the floor', () => {
  const r = arvcRisk({ ...BASE, pvc24h: 0 });
  assert.equal(r.valid, false);
  assert.match(r.message, /PVC count/i);
  assert.equal(r.score, undefined);
  assert.notEqual(arvcRisk({ ...BASE, pvc24h: 1 }).valid, false);
});

test('out-of-range values get a range message, not "enter"', () => {
  for (const bad of [{ age: 150 }, { twiLeads: 12 }, { rvef: 95 }, { pvc24h: 200000 }]) {
    const r = arvcRisk({ ...BASE, ...bad });
    assert.equal(r.valid, false);
    assert.doesNotMatch(r.message, /^Enter /, `${JSON.stringify(bad)} was told to enter a value it had entered`);
  }
});

// The paper evaluates a RANGE of implantation thresholds and endorses none, so
// the tile must not state one.
test('no implantation threshold is asserted', () => {
  const r = arvcRisk(BASE);
  assert.match(r.band, /endorses no implantation threshold/i);
  assert.equal(r.abnormal, true);
  assert.doesNotMatch(r.band, /\b(low|intermediate|high)\b/i);
});

test('every predictor moves the answer', () => {
  const base = arvcRisk(BASE).score;
  assert.notEqual(arvcRisk({ ...BASE, sex: 'F' }).score, base);
  assert.notEqual(arvcRisk({ ...BASE, syncope: true }).score, base);
  assert.notEqual(arvcRisk({ ...BASE, nsvt: false }).score, base);
  assert.notEqual(arvcRisk({ ...BASE, pvc24h: 5000 }).score, base);
  assert.notEqual(arvcRisk({ ...BASE, twiLeads: 7 }).score, base);
  assert.notEqual(arvcRisk({ ...BASE, rvef: 30 }).score, base);
  assert.notEqual(arvcRisk({ ...BASE, age: 55 }).score, base);
});

test('risk rises with arrhythmic burden and falls with RVEF recovery', () => {
  assert.ok(arvcRisk({ ...BASE, twiLeads: 8 }).score > arvcRisk({ ...BASE, twiLeads: 1 }).score);
  assert.ok(arvcRisk({ ...BASE, pvc24h: 20000 }).score > arvcRisk({ ...BASE, pvc24h: 200 }).score);
  assert.ok(arvcRisk({ ...BASE, rvef: 20 }).score > arvcRisk({ ...BASE, rvef: 60 }).score);
  assert.ok(arvcRisk({ ...BASE, age: 20 }).score > arvcRisk({ ...BASE, age: 70 }).score);
});

test('the note names the republication and the retraction', () => {
  const r = arvcRisk(BASE);
  assert.match(r.note, /2022;43\(32\):e1-e9/);
  assert.match(r.note, /retracted and republished/i);
  assert.doesNotMatch(r.detail, /1850/);
});
