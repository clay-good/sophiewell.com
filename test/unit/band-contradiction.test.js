// spec-v1844: the band-contradiction finder's own reading, gated.
//
// `scripts/probe-band-contradiction.mjs` reports zero, and `test/unit/finder-ledgers.test.js` keeps it there.
// A finder at zero is only worth having if it would still speak, so this drives the parser directly over the
// sentences that taught it what a cutoff is and what one is not. Every NOT case here is a real sentence the
// catalog printed on one of the finder's first three runs, when it reported 131, 51 and 48 rows and all of
// them were the parser being wrong rather than a tool being wrong:
//
//   "its disproportionate share percentage of 11.36% is not over 11.75%"  -- a NEGATED comparison
//   "12 steps over 339.38 minutes"                                        -- "over" meaning "across"
//   "Under 4712(b) a surrogate may be chosen"                             -- a statute, not a quantity
//   "below 7 mild, 7 to 10 moderate, 11 or more severe"                   -- the instrument's legend
//   "MRC sum 48/60: at or above 48"                                       -- "at or above", read as ">"
//   "predicts survival under 3 weeks"                                     -- a cutoff carrying a unit
//   "36 (29%) scored 3 or more"                                           -- a count of items, not the score
//
// The last two directions matter most: a parser can be quietened into saying nothing, and the way to tell
// that apart from a clean catalog is to show it a contradiction and watch it speak.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { claimsIn, satisfied, scoreOf, printsScore } from '../../scripts/probe-band-contradiction.mjs';

const claims = (s) => claimsIn(s).claims;
const said = (s) => claims(s).map((c) => c.said);

test('a cutoff the answer fell on is read', () => {
  assert.deepEqual(said('Forns index 1.22: below 4.2 -- significant fibrosis is ruled out'), ['below 4.2']);
  assert.deepEqual(said('Hemodialysis recommended. Read against a salicylate over 100 mg/dL'), ['over 100']);
  assert.deepEqual(said('Score 7: at least 5 and the criterion is met'), ['at least 5']);
  assert.deepEqual(said('Albumin between 2.9 and 3.4 g/dL'), ['between 2.9 and 3.4']);
});

test('a comparison the sentence NEGATES is not a cutoff the answer fell on', () => {
  assert.deepEqual(said('its disproportionate share adjustment percentage of 11.36% is not over 11.75%'), []);
  assert.deepEqual(said('INR 2.1 is not yet below 2.0: not yet, by the Eliquis label'), []);
  assert.deepEqual(said('Do not give rectal artesunate: WHO uses it only in children under 6 years'), []);
});

test('"over" meaning "across" is not a comparison', () => {
  assert.deepEqual(said('12 steps over 339.38 minutes deliver 150 mg'), []);
  assert.deepEqual(said('Case mix index 1.3440 over 6 discharges'), []);
  assert.deepEqual(said('0.5 mg over 30 seconds, at a 1-minute interval'), []);
});

test('a statute, a bracketed figure and a cutoff counted in time are not cutoffs on a score', () => {
  assert.deepEqual(said('Under 4712(b) a surrogate may be chosen from any of these'), []);
  assert.deepEqual(said('PPI 10.5/15 -- predicts survival under 3 weeks'), []);
  assert.deepEqual(said('functional medication burden over 2 drug(s)'), []);
});

test('"at or above" is read as the line it is, not as the strict one', () => {
  const [c] = claims('MRC sum 48/60: at or above 48 -- ICU-acquired weakness is not met');
  assert.equal(c.op, '>=');
  assert.ok(satisfied(c, 48), 'a score exactly at the line clears "at or above"');
  assert.ok(!satisfied(c, 47.9));
});

test('a legend states every band, so it states none of them about this reader', () => {
  assert.deepEqual(said('Vesikari 9 of 20: moderate (below 7 mild, 7 to 10 moderate, 11 or more severe)'), []);
  assert.deepEqual(said('below 10 is inactive and 30 or above is moderate to severe'), []);
});

test('a grade counted over items is not the index it is averaged into', () => {
  assert.deepEqual(said('Turesky plaque index 2.14 across 100 surfaces; 36 (36%) scored 3 or more'), []);
});

test('the instrument\'s own performance is not a cutoff', () => {
  assert.deepEqual(said('below 4.2 is ruled out'), ['below 4.2']);
  assert.deepEqual(said('a negative predictive value above 96% in the derivation cohort'), []);
});

test('and it still speaks when the two halves of an answer disagree', () => {
  // The shape the finder exists for: a figure printed, and a line it did not clear, in one sentence.
  const sentence = 'Forns index 4.3: below 4.2 -- significant fibrosis is ruled out';
  const { claims: cs, masked } = claimsIn(sentence);
  assert.deepEqual(cs.map((c) => c.said), ['below 4.2']);
  const score = scoreOf({ valid: true, score: 4.3 });
  assert.equal(score, 4.3);
  const shown = printsScore(masked, score);
  assert.equal(shown, 4.3, 'the figure is found in the sentence with the claim blanked out');
  assert.ok(!satisfied(cs[0], score) && !satisfied(cs[0], shown),
    'neither the figure nor what was printed clears the line the sentence names, which is the contradiction');
});

test('a claim is never satisfied by its own cutoff read back out of the sentence', () => {
  // The first draft read the numbers out of the prose WITHOUT blanking the claims, so "between 4.2 and 6.9"
  // was satisfied by 4.2 and every sentence in the catalog agreed with itself.
  const { masked } = claimsIn('Forns index 5.0: between 4.2 and 6.9 is indeterminate');
  assert.ok(!masked.includes('4.2') && !masked.includes('6.9'), `the cutoffs are still readable: ${masked}`);
  assert.ok(masked.includes('5.0'), 'the figure the sentence is about survives the blanking');
});
