// spec-v160 2.2: DAPSA (Schoels 2016). TJC68 + SJC66 + global + pain + CRP(mg/dL).
// Cutoffs: remission <=4, low 5-14, moderate 15-28, high >28.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dapsa } from '../../lib/rheum-v160.js';

test('tile example: moderate activity', () => {
  // 5 + 3 + 4 + 4 + 1.2 = 17.2 -> moderate (15-28)
  const r = dapsa({ tjc68: 5, sjc66: 3, global: 4, pain: 4, crp: 1.2 });
  assert.equal(r.valid, true);
  assert.equal(r.score, 17.2);
  assert.equal(r.bandLabel, 'Moderate disease activity');
});

test('CRP is mg/dL - an mg/L value would inflate the score ~10x', () => {
  // CRP 1.0 mg/dL contributes 1.0; the same sample as 10 mg/L would (wrongly) add 10.
  const correct = dapsa({ tjc68: 2, sjc66: 1, global: 1, pain: 1, crp: 1.0 });
  assert.equal(correct.score, 6); // remission/low boundary region
  const wrongUnit = dapsa({ tjc68: 2, sjc66: 1, global: 1, pain: 1, crp: 10 });
  assert.equal(wrongUnit.score, 15); // demonstrates the inflation; documents the trap
});

test('cutoff boundaries 4/5, 14/15, 28', () => {
  assert.equal(dapsa({ tjc68: 4, sjc66: 0, global: 0, pain: 0, crp: 0 }).bandLabel, 'Remission'); // 4
  assert.equal(dapsa({ tjc68: 5, sjc66: 0, global: 0, pain: 0, crp: 0 }).bandLabel, 'Low disease activity'); // 5
  assert.equal(dapsa({ tjc68: 14, sjc66: 0, global: 0, pain: 0, crp: 0 }).bandLabel, 'Low disease activity'); // 14
  assert.equal(dapsa({ tjc68: 15, sjc66: 0, global: 0, pain: 0, crp: 0 }).bandLabel, 'Moderate disease activity'); // 15
  assert.equal(dapsa({ tjc68: 28, sjc66: 0, global: 0, pain: 0, crp: 0 }).bandLabel, 'Moderate disease activity'); // 28
  assert.equal(dapsa({ tjc68: 29, sjc66: 0, global: 0, pain: 0, crp: 0 }).bandLabel, 'High disease activity'); // 29
});

test('blanks / out-of-range fall back', () => {
  assert.equal(dapsa({ tjc68: 69, sjc66: 0, global: 0, pain: 0, crp: 0 }).valid, false); // > 68
  assert.equal(dapsa({ tjc68: 5, sjc66: 3, global: 4, pain: 4 }).valid, false); // no CRP
  assert.equal(dapsa({}).valid, false);
});

// spec-v1746: an entered value outside the range read as blank and was asked for again; it is told its range now.
test('spec-v1746: an out-of-range entry is told its range, a blank is still asked for', () => {
  const ex = { tjc68: 5, sjc66: 3, global: 4, pain: 4, crp: 1.2 };
  assert.equal(dapsa(ex).valid, true);
  const ranges = { tjc68: /between 0 and 68/, sjc66: /between 0 and 66/, global: /between 0 and 10/, pain: /between 0 and 10/, crp: /between 0 and 100/ };
  for (const [k, re] of Object.entries(ranges)) {
    assert.match(dapsa({ ...ex, [k]: 999999 }).message, re);
    assert.match(dapsa({ ...ex, [k]: -999999 }).message, re);
    assert.match(dapsa({ ...ex, [k]: '' }).message, /^Enter the /);
  }
});

// spec-v1755: an ordinal item or a count has no value between its steps; a half-step is refused.
test('spec-v1755: dapsa refuses a fractional joint count but keeps fractional VAS; the worked example answers', () => {
  const ex = { tjc68: 5, sjc66: 3, global: 4, pain: 4, crp: 1.2 };
  const r = dapsa({ ...ex, tjc68: 5.5 });
  assert.equal(r.valid, false);
  assert.match(r.message, /tender count must be a whole number/i);
  assert.equal(dapsa({ ...ex, sjc66: 3.5 }).valid, false);
  assert.equal(dapsa({ ...ex, global: 4.5 }).score, 17.7);
  assert.equal(dapsa({ ...ex, sjc66: 4 }).score, 18.2);
  assert.equal(dapsa(ex).score, 17.2);
});

// spec-v2017: Schoels 2016 prints the bands as "<=4 for REM, >4 and <=14 for LDA, >14 and <=28 for MDA";
// the copy said "low 5-14, moderate 15-28", which leaves a CRP-driven 4.5 or 14.3 in no printed band.
test('decimal scores between the old whole-number bands: copy states the source edges', () => {
  const r = dapsa({ tjc68: 4, sjc66: 0, global: 0, pain: 0, crp: 0.5 });
  assert.equal(r.score, 4.5);
  assert.equal(r.bandLabel, 'Low disease activity');
  assert.match(r.detail, /low > 4\u201314, moderate > 14\u201328, high > 28/);
  assert.doesNotMatch(r.note, /low 5\u201314|moderate 15\u201328/);
});
