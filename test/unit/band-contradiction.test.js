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
import { claimsIn, satisfied, scoreOf, printsScore, subjectFor } from '../../scripts/probe-band-contradiction.mjs';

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

// spec-v1847: which figure a line is about.
//
// The finder used to read the tool's primary score against every line in the sentence. That is fine while a
// sentence carries one figure and wrong as soon as it carries two, and it left every other figure a page
// prints -- a urine output in mL/kg/h, a predicted mortality, a daily dose -- unread, though 23 of those sit
// within 2% of a cutoff their own band states. `subjectFor` pairs each line with the last figure written
// before it, and the sentences below are the four drafts it took, each one a real answer from the catalog.
test('a line is about the figure written immediately before it', () => {
  const r = { wbc: 14400, creatinine: 1.2 };
  const s = 'Non-severe CDI: WBC 14400 cells/uL is below the 15,000 threshold and creatinine 1.2 mg/dL is below 1.5.';
  const c = claimsIn(s).claims.find((x) => x.said === 'below 1.5');
  assert.ok(c, 'the creatinine line is read');
  assert.equal(subjectFor(r, s, c).v, 1.2, 'the creatinine, not the white cell count in front of it');
});

test('a colon between the figure and its line changes nothing', () => {
  const s = 'Forns index 1.22: below 4.2 -- significant fibrosis is ruled out';
  const [c] = claimsIn(s).claims;
  assert.equal(subjectFor({ score: 1.22 }, s, c).v, 1.22);
});

test('a bracketed breakdown is not the subject', () => {
  const r = { score: 10, cepod: 1, asa: 4, bupa: 5 };
  const s = 'Surgical Risk Scale 10 (CEPOD 1 + ASA 4 + BUPA 5): a score of 8 or more is a common high-risk threshold.';
  const c = claimsIn(s).claims.find((x) => x.said === '8 or more');
  assert.equal(subjectFor(r, s, c).v, 10, 'the total, not the last term of its own sum');
});

test('a line about a figure the result does not carry is not read', () => {
  // The 60 belongs to the BASELINE estimate, which is prose here and not a reported figure.
  const s = 'Kinetic eGFR 47.22 mL/min (15 to 29); the baseline estimate was 100 (60 or more).';
  const c = claimsIn(s).claims.find((x) => x.said === '60 or more');
  assert.equal(subjectFor({ kineticEgfr: 47.22 }, s, c), null);
});

test('a line carrying a unit is about a figure printed in that unit', () => {
  const s = 'Highest BPE code 3: a pocket of 3.5 to 5.5 mm, in the upper left sextant.';
  const c = claimsIn(s).claims.find((x) => x.said.includes('3.5'));
  assert.ok(c, 'the depth range is read as a line');
  assert.equal(subjectFor({ worst: 3 }, s, c), null, 'a code of 3 is not a depth in millimetres');
});

test('a negative cutoff written with a true minus sign keeps its sign', () => {
  const [c] = claimsIn('z below −5 is flagged').claims;
  assert.equal(c.a, -5, 'read as +5, a z of -11 would have looked like it cleared the line');
  assert.ok(satisfied(c, -11.63));
  assert.ok(!satisfied(c, -2));
});

// spec-v1861: two more drafts of "which figure is this line about", both found by sweeping every branch
// rather than the worked example alone.

test('a threshold restated in the clause before is not the subject of the line', () => {
  const s = 'At 17.5 kg the Injectafer label does not give the single-dose alternative, which is for adults '
    + 'weighing 50 kg or more. Under 50 kg its course is 15 mg/kg in two doses.';
  const c = claimsIn(s).claims.find((x) => /50/.test(x.said));
  assert.ok(c, 'the 50 kg line is read');
  assert.equal(subjectFor({ cutoff: 50, each: 50 }, s, c), null, 'the 50 before it is the same cutoff, said twice');
});

test('a new subject between the figure and the line takes the line with it', () => {
  const s = 'The Abilify Maintena label, 14-day initiation: one 400 mg injection, with oral aripiprazole '
    + '10 to 20 mg (or the current oral antipsychotic) continued for 14 consecutive days.';
  const c = claimsIn(s).claims.find((x) => x.said.includes('10 to 20'));
  assert.ok(c, 'the oral dose range is read as a line');
  assert.equal(subjectFor({ dose: 400 }, s, c), null, 'the oral dose is not the 400 mg injection');
});

test('a figure that sits exactly on its own cutoff is still read', () => {
  const s = 'PAED 12: emergence delirium by the cutoff of 12 or more.';
  const c = claimsIn(s).claims.find((x) => /12/.test(x.said));
  assert.ok(c, 'the cutoff is read');
  const subject = subjectFor({ total: 12 }, s, c);
  assert.ok(subject, 'the boundary case keeps its subject: this is where an off-by-one lives');
  assert.ok(satisfied(c, subject.v));
});
