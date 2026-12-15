// spec-v254: worked examples for the ENT / urology / psychiatry screening tools.
// Point systems spec-v97 verified (Belafsky 2002; Lund & Mackay 1993; Abrams 1999;
// Heatherton 1991).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { refluxSymptomIndex, lundMackay, bladderOutletObstructionIndex, fagerstromFtnd } from '../../lib/enturopsych-v254.js';

test('rsi: > 13 suggests LPR', () => {
  const r = refluxSymptomIndex({ hoarseness: 3, clearing: 3, mucus: 3, swallowing: 3, cough1: 3, breathing: 0, cough2: 0, globus: 0, heartburn: 0 });
  assert.equal(r.score, 15);
  assert.equal(r.abnormal, true);
});
test('rsi: <= 13 normal', () => {
  assert.equal(refluxSymptomIndex({ hoarseness: 5, clearing: 5, mucus: 0, swallowing: 0, cough1: 0, breathing: 0, cough2: 0, globus: 0, heartburn: 0 }).abnormal, false);
});
// spec-v2020: four unanswered items (up to 20 points) were read as 0 and the form said
// "within normal limits". Belafsky 2002 totals all nine items.
test('rsi: a partial form is refused, not read as within normal limits', () => {
  assert.equal(refluxSymptomIndex({}).valid, false);
  const r = refluxSymptomIndex({ hoarseness: 3, clearing: 3, mucus: 3, swallowing: 3, cough1: 0 });
  assert.equal(r.valid, false);
  assert.match(r.message, /globus/);
});

test('lund-mackay: sums sinuses + OMC', () => {
  const r = lundMackay({ maxR: 2, aethR: 1, pethR: 0, sphR: 0, frontR: 0, omcR: true, maxL: 1, aethL: 0, pethL: 0, sphL: 0, frontL: 0 }); // 2+1+2+1
  assert.equal(r.score, 6);
});

test('bladder-outlet: > 40 obstructed', () => {
  const r = bladderOutletObstructionIndex({ pdet: 80, qmax: 10 }); // BOOI 60, BCI 130
  assert.equal(r.score, 60);
  assert.equal(r.abnormal, true);
  assert.match(r.band, /BCI 130/);
});
test('bladder-outlet: unobstructed', () => {
  const r = bladderOutletObstructionIndex({ pdet: 30, qmax: 15 }); // BOOI 0
  assert.equal(r.score, 0);
  assert.equal(r.abnormal, false);
});

test('fagerstrom: high dependence', () => {
  const r = fagerstromFtnd({ timeToFirst: 3, perDay: 3 });
  assert.equal(r.score, 6);
  assert.match(r.band, /high/);
});
test('fagerstrom: very low', () => {
  const r = fagerstromFtnd({ refrain: true });
  assert.equal(r.score, 1);
  assert.equal(r.abnormal, false);
});

test('spec-v1755: a half-step RSI item is refused; whole items and the worked example answer', () => {
  const ex = { hoarseness: 3, clearing: 3, mucus: 3, swallowing: 3, cough1: 3, breathing: 0, cough2: 0, globus: 0, heartburn: 0 };
  const r = refluxSymptomIndex({ ...ex, clearing: 3.5 });
  assert.equal(r.valid, false);
  assert.match(r.message, /whole number/);
  assert.equal(refluxSymptomIndex({ ...ex, clearing: 4 }).score, 16);
  assert.equal(refluxSymptomIndex(ex).score, 15);
});

// spec-v2020: a blank sinus and an off-scale grade were read as 0; an empty form printed 0 of 24.
test('lund-mackay: an ungraded sinus is asked for, an off-scale grade refused', () => {
  assert.equal(lundMackay({}).valid, false);
  const part = lundMackay({ maxR: 2, aethR: 1, omcR: true, maxL: 1 });
  assert.equal(part.valid, false);
  assert.match(part.message, /right posterior ethmoid/);
  const zeros = { maxR: 0, aethR: 0, pethR: 0, sphR: 0, frontR: 0, maxL: 0, aethL: 0, pethL: 0, sphL: 0, frontL: 0 };
  assert.equal(lundMackay({ ...zeros, maxR: 3 }).valid, false);
  assert.equal(lundMackay(zeros).score, 0);
});
