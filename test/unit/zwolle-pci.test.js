// spec-v193 2.3: zwollePci worked examples and guards.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zwollePci } from '../../lib/acs-v193.js';

test('low-risk early-discharge candidate', () => {
  const r = zwollePci({killip:'1',timi:'3',age:55});
  assert.equal(r.valid, true);
  assert.equal(r.score, 0);
  assert.equal(r.abnormal, false);
});

test('high-risk full-point case', () => {
  const r = zwollePci({killip:'3-4',timi:'0-1',age:70,threeVessel:true,anterior:true,longIschemia:true});
  assert.equal(r.score, 16);
  assert.equal(r.abnormal, true);
});

test('age 60 boundary adds 2', () => {
  const r = zwollePci({killip:'1',timi:'3',age:60});
  assert.equal(r.score, 2);
});

test('guards: missing killip invalid', () => {
  const r = zwollePci({timi:'3',age:55});
  assert.equal(r.valid, false);
});

// spec-v2008: De Luca 2004 (PMID 15159293, abstract) reports the score <= 3
// group's mortality as 0.1% at 2 days and 0.2% between days 2 and 10, not at
// 30 days; the band had relabeled the window.
test('low band states the source window, not a 30-day mortality', () => {
  const r = zwollePci({ killip: '1', timi: '3', age: 50 });
  assert.equal(r.score, 0);
  assert.doesNotMatch(r.band, /30-day/);
  assert.match(r.band, /0\.1% by day 2 and 0\.2% between days 2 and 10/);
});
