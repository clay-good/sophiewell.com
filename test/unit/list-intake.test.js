// File intake for the pasted-list tools: a header row reorders the columns by name; no header passes as is.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listFromFile, LIST_COLUMNS } from '../../lib/list-intake.js';
import { supdMeasure } from '../../lib/supd-measure-v1638.js';
import { partdConcurrentUseMeasures } from '../../lib/partd-concurrent-use-measures-v1638.js';

test('a header row reorders the columns into the order the list reads', () => {
  const r = listFromFile('Fill date,Member,Class\n2025-01-10,A,diabetes\n2025-04-10,A,diabetes', 'supd-fills');
  assert.equal(r.text, 'A, 2025-01-10, diabetes\nA, 2025-04-10, diabetes');
  assert.match(r.note, /2 rows read by column name/);
  const s = supdMeasure({ measurementYear: 2025, members: listFromFile('Member,Age,Continuously enrolled\nA,60,yes', 'supd-members').text, fills: r.text });
  assert.equal(s.denominator, 1);
});

test('no header passes as is; a missing required column is named; a comma inside a cell becomes a semicolon', () => {
  assert.equal(listFromFile('A,60,yes\nB,61,no', 'supd-members').text, 'A, 60, yes\nB, 61, no');
  assert.match(listFromFile('Member,Age\nA,60', 'supd-members').message, /no column for continuously enrolled/);
  const m = listFromFile('Enrollee,Enrolled,Prior year,CMR dates,Age,Hospice,Met\nA,2026-03-01,no,"2026-04-01,2026-09-01",70,no,yes', 'msc-enrollees');
  assert.equal(m.text, 'A, 2026-03-01, no, , 2026-04-01;2026-09-01, , , 70, no, yes');
  assert.equal(Object.keys(LIST_COLUMNS).length, 6);
  assert.match(listFromFile('', 'supd-members').message, /no rows/);
});

// spec-v1630 tool 13: a formulary or stock list for the NIOSH lookup; only the generic-name column is read.
test('a drug list file is read by its generic-name column', () => {
  const r = listFromFile('Brand name,Generic name,Strength\nTrexall,methotrexate,2.5 mg\nTylenol,acetaminophen,325 mg\n', 'hdl-drugs');
  assert.equal(r.text, 'methotrexate\nacetaminophen');
  const bare = listFromFile('methotrexate,2.5 mg\nacetaminophen,325 mg\n', 'hdl-drugs');
  assert.match(bare.note, /no header row/);
  assert.match(listFromFile('Brand name,Strength\nTrexall,2.5 mg\n', 'hdl-drugs').note, /no header row/, 'no drug column: read as rows');
});

// spec-v1883: found by scripts/probe-exclusion-note-no-band.mjs, the static half of docs/spec-v1882.md's
// question. Both of these CMS measures run over the measurement year, so a fill dated outside it is right to
// drop -- and the band, which is the rate, did not say it had been. "0% (0 of 2) had a statin fill" over a
// statin fill dated the year before reads as a plan that treated nobody; three tallies of "0 of 0" read as a
// member with no fills. The arithmetic is untouched. The sentence is new.
test('supd-measure: a fill outside the measurement year is named in the rate', () => {
  const run = (fills) => supdMeasure({ measurementYear: 2025, members: 'A, 60, yes\nB, 62, yes', fills });
  const whole = run('A, 2025-01-10, diabetes\nA, 2025-04-10, diabetes\nA, 2025-05-01, statin\nB, 2025-02-01, diabetes\nB, 2025-03-01, diabetes');
  assert.match(whole.band, /^50% \(1 of 2\) had a statin fill\.$/);

  const outside = run('A, 2025-01-10, diabetes\nA, 2025-04-10, diabetes\nA, 2024-05-01, statin\nB, 2025-02-01, diabetes\nB, 2025-03-01, diabetes');
  assert.match(outside.band, /^0% \(0 of 2\) had a statin fill\. 1 fill dated outside 2025 is not in this rate\.$/);
  assert.ok(outside.notes.some((n) => /dated outside 2025/.test(n)), 'the note is still there');

  const two = run('A, 2025-01-10, diabetes\nA, 2025-04-10, diabetes\nA, 2024-05-01, statin'
    + '\nB, 2025-02-01, diabetes\nB, 2025-03-01, diabetes\nB, 2024-06-01, statin');
  assert.match(two.band, /2 fills dated outside 2025 are not in this rate\.$/);
});

test('partd-concurrent-use-measures: a fill outside the measurement year is named in the tallies', () => {
  const run = (fills) => partdConcurrentUseMeasures({ measurementYear: 2025, members: 'A, 50, yes', fills });
  const whole = run('A, 2025-01-01, 30, oxycodone, opioid\nA, 2025-01-01, 30, lorazepam, benzodiazepine');
  assert.ok(!/dated outside/.test(whole.band));

  const outside = run('A, 2024-01-01, 30, oxycodone, opioid\nA, 2025-02-01, 30, oxycodone, opioid');
  assert.match(outside.band, /1 fill dated outside 2025 is not in these tallies\.$/);
});
