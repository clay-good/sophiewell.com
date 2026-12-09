// spec-v777: AWOL delirium risk-stratification score.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { awol } from '../../lib/awol-v777.js';

test('no findings -> 0 of 4, about 2 percent', () => {
  const r = awol({});
  assert.equal(r.valid, true);
  assert.equal(r.score, 0);
  assert.equal(r.incidence, 'about 2%');
  assert.equal(r.abnormal, false);
});

test('mildly ill scores no point; moderately ill scores one', () => {
  assert.equal(awol({ illness: 'mildly-ill' }).score, 0);
  assert.equal(awol({ illness: 'moderately-ill' }).score, 1);
  assert.equal(awol({ illness: 'severely-ill' }).score, 1);
  assert.equal(awol({ illness: 'moribund' }).score, 1);
});

test('worked example: age 80 and disoriented -> 2 of 4, about 14 percent', () => {
  const r = awol({ age80: 'true', disoriented: 'true', illness: 'not-ill' });
  assert.equal(r.score, 2);
  assert.equal(r.incidence, 'about 14%');
  assert.equal(r.abnormal, true);
  assert.match(r.band, /AWOL 2 of 4/);
});

test('all four findings -> 4 of 4, about 64 percent', () => {
  const r = awol({ age80: true, spellFail: true, disoriented: true, illness: 'severely-ill' });
  assert.equal(r.score, 4);
  assert.equal(r.incidence, 'about 64%');
});

test('an unknown illness severity is rejected, not treated as zero', () => {
  const r = awol({ illness: 'very-poorly' });
  assert.equal(r.valid, false);
  assert.equal(r.field, 'illness');
});

// spec-v1887: a blank illness rating is scored 0 but it is NOT "not ill" -- it is one of the four points,
// unanswered. Line 33 of the lib says so, and the band names it. No test had rendered that sentence
// (scripts/probe-clause-no-test-renders.mjs), so nothing stopped a refactor dropping the only notice a
// reader gets that the score they are looking at is missing a quarter of its evidence.
test('a blank illness rating is named in the band, and is not read as not-ill', () => {
  const blank = awol({ age: 85, awol: true, orientation: 2 });
  const notIll = awol({ age: 85, awol: true, orientation: 2, illness: 'not-ill' });

  // The two score the same -- a blank contributes 0, exactly as "not ill" does.
  assert.equal(blank.score, notIll.score);

  // What differs is that one of them says so.
  assert.match(blank.bandLabel, /illness not rated/);
  assert.match(blank.band, /The nurse illness rating was not entered; a rating of moderately ill or worse adds 1\./);
  assert.ok(!notIll.band.includes('was not entered'), notIll.band);
  assert.ok(!/illness not rated/.test(notIll.bandLabel), notIll.bandLabel);
});
