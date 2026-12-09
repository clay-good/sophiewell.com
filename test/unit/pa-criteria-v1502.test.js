// spec-v1502 tool 1: payer criteria checklist.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paCriteriaChecklist as p } from '../../lib/pa-criteria-v1502.js';

const policy = `Initial approval requires all of the following:
1. Diagnosis of moderately to severely active rheumatoid arthritis [met] -- progress note 2026-08-14
2. Age 18 or older [met]
3. One of the following:
a. Trial and failure of methotrexate for at least 3 months [not documented]
b. Intolerance or contraindication to methotrexate [met] -- allergy list
4. Not used with another biologic [met]`;

test('a nested "one of" inside "all of" is satisfied by one met sub-item', () => {
  const r = p({ criteria: policy });
  assert.equal(r.satisfied, true);
  assert.match(r.notes.join(' '), /3\.b\. Intolerance or contraindication to methotrexate: Met \(evidence: allergy list\)/);
});

test('"Not documented" keeps the logic unsatisfied', () => {
  assert.equal(p({ criteria: policy.replace('[met] -- allergy list', '[not documented]') }).satisfied, false);
});

test('an unmarked item is open and never counts as met', () => {
  const r = p({ criteria: policy.replace(' [met] -- allergy list', '') });
  assert.equal(r.satisfied, false);
  assert.match(r.band, /1 item is not yet marked/);
});

test('text with no connectives evaluates nothing', () => {
  const r = p({ criteria: '1. Diagnosis [met]\n2. Age 18 or older [met]' });
  assert.equal(r.satisfied, null);
  assert.equal(r.bandLabel, 'Logic not stated');
});

test('roman sub-items nest under letters', () => {
  const r = p({ criteria: 'All of the following:\n1. A [met]\n2. One of the following:\na. B [not met]\nb. All of the following:\ni. C [met]\nii. D [met]' });
  assert.equal(r.satisfied, true);
});

test('empty or unnumbered text asks', () => {
  assert.equal(p({}).valid, false);
  assert.equal(p({ criteria: 'Diagnosis of RA [met]' }).valid, false);
});

// spec-v1889: the worst direction a prior-authorization tool can fail. A criterion written "2 Trial of a
// biologic [not documented]" or "(2) Trial of a biologic [not documented]" matched neither "2." nor "2)",
// so it was dropped in SILENCE -- and the logic was then read over what was left, taking the answer from
// NOT SATISFIED to SATISFIED while a criterion the payer requires sat there marked "not documented".
//
// Loosening the number pattern is not the whole fix: it would read "2026 was the first year" as item 2026.
// A paren is unambiguous, so "(2)" is now read. A bare "2 " is not, and for that A LINE CARRYING A STATUS
// MARKER IS A CRITERION whatever its numbering -- the marker is the tell.
test('a marked criterion is never dropped in silence, whatever its numbering', () => {
  const head = 'All of the following:\n1. Diagnosis of rheumatoid arthritis [met] -- progress note';

  // "(2)" is ordinary policy numbering, and is now read as the criterion it is.
  const paren = p({ criteria: `${head}\n(2) Trial of a biologic [not documented]`, drug: 'adalimumab' });
  assert.equal(paren.satisfied, false);
  assert.equal(paren.bandLabel, 'Not satisfied');
  assert.ok(paren.notes.some((n) => /Trial of a biologic: Not documented/.test(n)), paren.notes.join(' | '));

  // A bare number cannot be told from prose, so the marker decides: not read, and no verdict rests on it.
  const bare = p({ criteria: `${head}\n2 Trial of a biologic [not documented]`, drug: 'adalimumab' });
  assert.equal(bare.satisfied, null);          // NOT true, which is what it used to be
  assert.equal(bare.bandLabel, '1 line not read');
  assert.match(bare.band, /carries a status marker but does not follow the policy's numbering/);
  assert.ok(bare.notes.some((n) => n.startsWith('Not read, and not in this check: 2 Trial of a biologic')), bare.notes.join(' | '));

  // Prose is still prose: a header carries no marker, so it is ignored exactly as before.
  const prose = p({ criteria: `${head}\nDocumentation requirements:`, drug: 'adalimumab' });
  assert.equal(prose.satisfied, true);
  assert.ok(!prose.notes.some((n) => /Not read/.test(n)), prose.notes.join(' | '));
});
