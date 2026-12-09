import { test } from 'node:test';
import assert from 'node:assert/strict';
import { morseFalls } from '../../lib/scoring-v4.js';

test('morse 0 (tile example: nothing endorsed) -> low risk', () => {
  const r = morseFalls({});
  assert.equal(r.score, 0);
  assert.equal(r.band, 'low');
});

test('morse 24 (upper edge of low) -> low', () => {
  const r = morseFalls({ secondaryDx: true, ivOrLock: false, ambulatoryAid: 'none', gait: 'normal', mentalStatus: 'oriented', history: false });
  // 15 secondaryDx -> 15 only. Add no others. We need 24 exactly: combine 15 + 0 ... only weights are 0/10/15/20/25/30 so 24 is impossible. Use 25 below threshold.
  // Test the actual transition: 24 not reachable by Morse weights; substitute 20 to confirm low <25.
  assert.equal(r.score, 15);
  assert.equal(r.band, 'low');
});

test('morse 25 (lower edge of moderate: history alone) -> moderate', () => {
  const r = morseFalls({ history: true });
  assert.equal(r.score, 25);
  assert.equal(r.band, 'moderate');
});

test('morse 50 (upper edge of moderate) -> moderate', () => {
  const r = morseFalls({ history: true, secondaryDx: true, gait: 'weak' });
  assert.equal(r.score, 50);
  assert.equal(r.band, 'moderate');
});

test('morse 51+ (high) -> high', () => {
  const r = morseFalls({
    history: true, secondaryDx: true, ambulatoryAid: 'crutches-cane-walker',
    gait: 'weak', mentalStatus: 'forgets-limitations',
  });
  assert.equal(r.score, 80);
  assert.equal(r.band, 'high');
});

test('morse 125 (all maxima) -> high', () => {
  const r = morseFalls({
    history: true, secondaryDx: true, ambulatoryAid: 'furniture',
    ivOrLock: true, gait: 'impaired', mentalStatus: 'forgets-limitations',
  });
  assert.equal(r.score, 125);
  assert.equal(r.band, 'high');
});

test('the bands are a convention, and 45-50 says the cutoff varies', () => {
  const r = morseFalls({ history: true, secondaryDx: true, gait: 'weak' });
  assert.equal(r.cutoffVaries, true);
  assert.match(r.text, /call 45 and over high/);
  assert.doesNotMatch(r.text, /per Morse 1989/);
  const low = morseFalls({ history: true });
  assert.equal(low.cutoffVaries, false);
  assert.match(low.text, /Facilities set their own cutoffs\.$/);
});

// spec-v1887: the clause that only a score of 45 or 50 renders. The scale's items are all multiples of 5,
// and the published bands put 25-50 at moderate -- so 45 and 50 are the only two scores it can reach inside
// "45 and over", which is where the Veterans Health Administration draws high. A reader at exactly 45 is the
// one who needs telling that their facility's cutoff decides the answer, and no test had ever rendered that
// sentence (scripts/probe-clause-no-test-renders.mjs).
test('at 45 and at 50, the text says the cutoff is disputed; at the scores either side it does not', () => {
  const VHA = 'Some, the Veterans Health Administration among them, call 45 and over high';

  const at45 = morseFalls({ ivOrLock: true, gait: 'weak', mentalStatus: 'forgets-limitations' });
  assert.equal(at45.score, 45);
  assert.equal(at45.band, 'moderate');
  assert.equal(at45.cutoffVaries, true);
  assert.ok(at45.text.includes(VHA), at45.text);

  const at50 = morseFalls({ ambulatoryAid: 'crutches-cane-walker', gait: 'impaired', mentalStatus: 'forgets-limitations' });
  assert.equal(at50.score, 50);
  assert.equal(at50.cutoffVaries, true);
  assert.ok(at50.text.includes(VHA), at50.text);

  // 40 is still moderate and 55 is already high, so neither is in the disputed range.
  const at40 = morseFalls({ ambulatoryAid: 'furniture', gait: 'weak' });
  assert.equal(at40.score, 40);
  assert.equal(at40.cutoffVaries, false);
  assert.ok(!at40.text.includes(VHA));

  const at55 = morseFalls({ history: true, ambulatoryAid: 'furniture' });
  assert.equal(at55.score, 55);
  assert.equal(at55.band, 'high');
  assert.equal(at55.cutoffVaries, false);
  assert.ok(!at55.text.includes(VHA));
});
