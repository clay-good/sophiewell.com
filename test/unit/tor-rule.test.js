// spec-v207 2.3: Termination-of-Resuscitation rule worked examples. BLS needs 3
// facts absent; ALS needs 5 absent. Criteria spec-v97 cross-verified (Morrison
// 2006 BLS / 2007 ALS).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { torRule as tor } from '../../lib/resus-trauma-v207.js';

const BLS_NO = { emsWitnessed: 'no', rosc: 'no', shock: 'no' };
const ALS_NO = { ...BLS_NO, bystanderWitnessed: 'no', bystanderCpr: 'no' };

test('BLS all criteria met -> TOR may be considered', () => {
  const r = tor({ rule: 'bls', ...BLS_NO });
  assert.equal(r.valid, true);
  assert.equal(r.met, true);
  assert.match(r.band, /may be considered/);
});

test('BLS with ROSC -> not met, continue', () => {
  const r = tor({ rule: 'bls', ...BLS_NO, rosc: true });
  assert.equal(r.met, false);
  assert.match(r.band, /continue/);
  assert.match(r.detail, /ROSC before transport/);
});

test('any of the three BLS facts blocks TOR', () => {
  assert.equal(tor({ rule: 'bls', ...BLS_NO, emsWitnessed: true }).met, false);
  assert.equal(tor({ rule: 'bls', ...BLS_NO, shock: 'yes' }).met, false);
});

test('ALS all five criteria met -> TOR may be considered', () => {
  const r = tor({ rule: 'als', ...ALS_NO });
  assert.equal(r.met, true);
});

test('ALS adds bystander criteria (bystander CPR blocks TOR)', () => {
  const r = tor({ rule: 'als', ...ALS_NO, bystanderCpr: true });
  assert.equal(r.met, false);
  // the same facts would satisfy the BLS rule (which ignores bystander CPR)
  assert.equal(tor({ rule: 'bls', ...BLS_NO, bystanderCpr: true }).met, true);
});

test('no rule -> complete-the-fields', () => {
  const r = tor({});
  assert.equal(r.valid, false);
});

test('spec-v2026: an unanswered fact is asked for, never read as absent', () => {
  // The empty form (and the old worked example) read "termination of resuscitation may be considered".
  const empty = tor({ rule: 'bls' });
  assert.equal(empty.valid, false);
  assert.match(empty.message, /^Choose yes or no/);
  assert.doesNotMatch(String(empty.band), /may be considered/);
  const oneBlank = tor({ rule: 'bls', emsWitnessed: 'no', rosc: 'no' });
  assert.equal(oneBlank.valid, false);
  assert.match(oneBlank.message, /shock delivered/);
  // ALS needs the two bystander facts as well; BLS does not.
  assert.equal(tor({ rule: 'als', ...BLS_NO }).valid, false);
  assert.equal(tor({ rule: 'bls', ...BLS_NO }).valid, true);
});
