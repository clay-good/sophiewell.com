// spec-v159 2.1: EDSS (Kurtzke 1983), 0-10 in 0.5 steps. Low range governed by
// the FS-count table; 4.0-9.5 governed by ambulation; the reported step is the
// HIGHER of the two (published precedence).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { edss } from '../../lib/neuro-disability-v159.js';

const FS0 = { pyramidal: 0, cerebellar: 0, brainstem: 0, sensory: 0, bowelBladder: 0, visual: 0, cerebral: 0, other: 0 };

test('tile example: unilateral assistance pins EDSS 6.0', () => {
  const r = edss({ ...FS0, pyramidal: 2, sensory: 1, ambulation: 'unilateral-100' });
  assert.equal(r.valid, true);
  assert.equal(r.score, 6.0);
  assert.equal(r.abnormal, true);
});

test('FS table governs the low range when fully ambulatory', () => {
  assert.equal(edss({ ...FS0, ambulation: 'unrestricted' }).score, 0);
  assert.equal(edss({ ...FS0, pyramidal: 1, ambulation: 'unrestricted' }).score, 1.0); // one FS grade 1
  assert.equal(edss({ ...FS0, pyramidal: 1, sensory: 1, ambulation: 'unrestricted' }).score, 1.5); // >1 FS grade 1
  assert.equal(edss({ ...FS0, pyramidal: 2, ambulation: 'unrestricted' }).score, 2.0); // one FS grade 2
  assert.equal(edss({ ...FS0, pyramidal: 2, sensory: 2, ambulation: 'unrestricted' }).score, 2.5); // two FS grade 2
});

test('higher-of precedence: a wheelchair pins 7.0 even with low FS', () => {
  const r = edss({ ...FS0, pyramidal: 1, ambulation: 'wheelchair-5' });
  assert.equal(r.score, 7.0); // ambulation 7.0 > FS step 1.0
  assert.equal(r.ambulationStep, 7.0);
  assert.equal(r.fsStep, 1.0);
});

test('ambulation anchors map across the mid/high range', () => {
  assert.equal(edss({ ...FS0, ambulation: 'walk-300' }).score, 4.5);
  assert.equal(edss({ ...FS0, ambulation: 'bilateral-20' }).score, 6.5);
  assert.equal(edss({ ...FS0, ambulation: 'helpless-nocomm' }).score, 9.5);
  assert.equal(edss({ ...FS0, ambulation: 'death' }).score, 10);
});

test('missing ambulation or an FS grade falls back', () => {
  assert.equal(edss({ ...FS0 }).valid, false); // no ambulation
  assert.equal(edss({ ambulation: 'unrestricted', pyramidal: 1 }).valid, false); // FS grades incomplete
  assert.equal(edss({}).valid, false);
});

// spec-v2030: Kurtzke 1983 (Table 1 as reprinted in PMC8408077): 3.5 is one FS grade 3 with one or two
// grade 2, OR two grade 3 (others 0 or 1), OR five grade 2; 4.0 is one grade 4 "or combinations of
// lesser grades exceeding limits of previous steps". The tile capped every such combination at 3.5.
test('combinations past the 3.5 limits step to 4.0', () => {
  const run = (g) => edss({ ...FS0, ...g, ambulation: 'unrestricted' }).fsStep;
  assert.equal(run({ pyramidal: 3, cerebellar: 2, sensory: 2 }), 3.5); // one 3 + two 2
  assert.equal(run({ pyramidal: 3, cerebellar: 3 }), 3.5); // two 3, others 0/1
  assert.equal(run({ pyramidal: 2, cerebellar: 2, brainstem: 2, sensory: 2, visual: 2 }), 3.5); // five 2
  assert.equal(run({ pyramidal: 3, cerebellar: 2, sensory: 2, brainstem: 2 }), 4.0); // one 3 + three 2
  assert.equal(run({ pyramidal: 3, cerebellar: 3, sensory: 2 }), 4.0); // two 3 + a 2
  assert.equal(run({ pyramidal: 3, cerebellar: 3, sensory: 3 }), 4.0); // three 3
  assert.equal(run({ pyramidal: 2, cerebellar: 2, brainstem: 2, sensory: 2, visual: 2, cerebral: 2 }), 4.0); // six 2
});
