// spec-v12 §3.6.1 wave 12-6: HOSPITAL Score boundary examples per
// Donze J, et al. JAMA Intern Med. 2013;173(8):632-638.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hospitalScore } from '../../lib/scoring-v4.js';

test('hospital-score low edge: nothing -> 0 (low)', () => {
  const r = hospitalScore({ hgbLt12: false, oncologyDischarge: false,
    sodiumLt135: false, anyProcedure: false, urgentAdmission: false,
    priorAdmissions12mo: 0, losGe5: false });
  assert.equal(r.score, 0);
  assert.match(r.band, /low risk/);
});

test('hospital-score mid: 6 (intermediate)', () => {
  const r = hospitalScore({ hgbLt12: true, oncologyDischarge: false,
    sodiumLt135: true, anyProcedure: true, urgentAdmission: true,
    priorAdmissions12mo: 0, losGe5: true });
  assert.equal(r.score, 6);
  assert.match(r.band, /intermediate/);
});

test('hospital-score high (maximum) 13', () => {
  const r = hospitalScore({ hgbLt12: true, oncologyDischarge: true,
    sodiumLt135: true, anyProcedure: true, urgentAdmission: true,
    priorAdmissions12mo: 6, losGe5: true });
  assert.equal(r.score, 13);
  assert.match(r.band, /high risk/);
});

test('hospital-score prior admissions bands (Donze 2016): 0-1 = 0; 2-5 = 2; more than 5 = 5', () => {
  const f = (n) => hospitalScore({ hgbLt12: false, oncologyDischarge: false,
    sodiumLt135: false, anyProcedure: false, urgentAdmission: false,
    priorAdmissions12mo: n, losGe5: false }).score;
  assert.equal(f(0), 0);
  assert.equal(f(1), 0);
  assert.equal(f(2), 2);
  assert.equal(f(5), 2);
  assert.equal(f(6), 5);
  assert.equal(f(10), 5);
});

test('hospital-score: a negative admission count is refused, not read as none (spec-v1740)', () => {
  const ex = { hgbLt12: true, oncologyDischarge: false, sodiumLt135: true,
    anyProcedure: true, urgentAdmission: true, losGe5: true };
  const neg = hospitalScore({ ...ex, priorAdmissions12mo: -2 });
  assert.equal(neg.valid, false);
  assert.equal(neg.score, null);
  assert.match(neg.band, /Admissions in the past 12 months must be at least 0/);
  assert.equal(hospitalScore({ ...ex, priorAdmissions12mo: 0 }).score, 6);
  assert.equal(hospitalScore({ ...ex, priorAdmissions12mo: 2 }).score, 8);
});

// spec-v2035: 5.5 admissions scored 5 (the "more than 5" band) and 1.5 scored 0; a count is whole.
test('hospital-score refuses a fractional admission count', () => {
  const r = hospitalScore({ hgbLt12: false, oncologyDischarge: false, sodiumLt135: false, anyProcedure: false,
    urgentAdmission: false, priorAdmissions12mo: 5.5, losGe5: false });
  assert.equal(r.valid, false);
  assert.match(r.band, /whole number/);
});
