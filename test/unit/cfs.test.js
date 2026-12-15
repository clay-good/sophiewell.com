// spec-v12 §3.7.2 wave 12-7: Clinical Frailty Scale boundary examples
// per Rockwood K, et al. CMAJ. 2005;173(5):489-495; Dalhousie 2020 v2
// descriptors.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cfs } from '../../lib/scoring-v4.js';

test('cfs low: level 1 -> Very fit / not living with frailty', () => {
  const r = cfs({ level: 1 });
  assert.equal(r.level, 1);
  assert.equal(r.descriptor, 'Very fit');
  assert.match(r.band, /not living with frailty/);
});

// spec-v2012: version 2.0 (Rockwood and Theou, Can Geriatr J 2020) renamed level 4 from "vulnerable" to "living
// with very mild frailty", and Rockwood 2005 described a 7-point scale, so no band is credited to it for levels it
// did not have, and level 4 is no longer called "vulnerable / pre-frail" beside its new name.
test('cfs level 4 -> its version 2.0 name, not "vulnerable"', () => {
  const r = cfs({ level: 4 });
  assert.match(r.band, /Living with very mild frailty/);
  assert.doesNotMatch(r.band, /vulnerable|pre-frail/);
});

test('cfs level 6 -> moderate frailty, with the 2005 risk gradient', () => {
  const r = cfs({ level: 6 });
  assert.match(r.band, /Living with moderate frailty/);
  assert.match(r.band, /risk of death/);
});

test('cfs level 8 -> very severe frailty, not credited to the 7-point 2005 scale as a band', () => {
  const r = cfs({ level: 8 });
  assert.match(r.band, /very severe frailty/);
  assert.doesNotMatch(r.band, /per Rockwood 2005/);
  assert.doesNotMatch(cfs({ level: 9 }).band, /Rockwood 2005/);
});

test('cfs level 9 -> approaching end of life', () => {
  const r = cfs({ level: 9 });
  assert.match(r.band, /end of life/);
});

test('cfs clamps out-of-range inputs to 1-9', () => {
  assert.equal(cfs({ level: 0 }).level, 1);
  assert.equal(cfs({ level: 99 }).level, 9);
  assert.equal(cfs({ level: -3 }).level, 1);
});
