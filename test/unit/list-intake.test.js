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

// spec-v1889: docs/spec-v1882.md through docs/spec-v1884.md made the headline SAY that rows were left out.
// They never checked the next thing a reader needs, which is WHY -- a verdict stated over part of the input,
// with the exclusion counted and never explained, is a dead end: nothing tells them which row to fix.
//
// Driven over every tool whose worked example holds a pasted list, with one unreadable row inserted. All ten
// disclose it. What they do NOT share is a phrasing: the disclosure arrives as a band clause, a notes line,
// an `excluded` array naming the line, or a `leftOutReasons` table. So this gate asserts the PROPERTY --
// something a reader can see refers to the row that did not make it -- and never a wording.
//
// Three predicates were wrong before this one, and each was wrong in the same direction, reporting tools
// that were doing it right:
//   - a string-only walk skips `leftOutReasons`, which is an array of OBJECTS;
//   - requiring the count and the reason in ONE string fails a reason that names only the cause ("no
//     billing code"), because the count beside it already says what it is counting;
//   - requiring a count-and-noun sentence ("2 claim lines left out") fails `excluded`, whose entries read
//     "line 2 (zzz): a time is missing" and carry no count at all.
// A gate that cries wolf about a correct tool is worse than no gate, so the bar here is deliberately the
// weakest claim that still has teeth: the injected row's own text, or its line number, is named somewhere.
const everyString = (v, depth = 0) => {
  if (depth > 4) return [];
  if (typeof v === 'string') return [v];
  if (Array.isArray(v)) return v.flatMap((x) => everyString(x, depth + 1));
  if (v && typeof v === 'object') return Object.values(v).flatMap((x) => everyString(x, depth + 1));
  return [];
};

test('a tool that silently drops an unreadable pasted row names it somewhere a reader can see', async () => {
  const { allCalculators } = await import('../../mcp/catalog.js');
  const { computeCalculator } = await import('../../mcp/tools.js');
  const MARK = 'zqxjv';   // not a word any tool could mistake for data

  let driven = 0;
  const silent = [];
  for (const t of allCalculators()) {
    if (!t.example?.fields) continue;
    for (const [key, value] of Object.entries(t.example.fields)) {
      if (typeof value !== 'string' || !value.includes('\n')) continue;
      const lines = value.split('\n');
      // Only DELIMITED row intake. A tool that reads pasted policy PROSE -- pa-criteria-checklist,
      // payer-policy-diff -- is right to ignore a line it cannot parse, because most of a pasted policy is
      // prose: headers, references, instructions. Holding those two to this gate reported them for doing
      // the correct thing. Their contract is a different one, and docs/spec-v1889.md fixes it on its own
      // terms: there, a line carrying a STATUS MARKER is a criterion whatever its numbering.
      if (!lines.every((l) => /[,\t]/.test(l))) continue;
      const broken = [lines[0], MARK, ...lines.slice(1)].join('\n');
      let r;
      try { r = computeCalculator({ id: t.id, inputs: { ...t.example.fields, [key]: broken } }); } catch { break; }
      // A refusal is its own disclosure, and names the line itself.
      if (r?.valid !== true) break;
      driven += 1;
      const said = everyString(r.result);
      // Either the tool answered the row (it was data after all), or something says the row did not count.
      const named = said.some((s) => s.includes(MARK))
        || said.some((s) => /\b(line|row)\s*2\b/i.test(s))
        || said.some((s) => /(left out|not counted|could not be (read|counted)|excluded|skipped|not in th)/i.test(s));
      if (!named) silent.push(`${t.id} (${key}): ${String(r.result.band || r.result.verdict || '').slice(0, 90)}`);
      break;
    }
  }

  assert.deepEqual(silent, [], 'an unreadable pasted row that nothing in the answer refers to');
  // Seven delimited-row tools accept an unreadable row and carry on; the rest refuse, which names the line
  // itself. If this number falls, the sweep has lost reach and the zero above stops meaning anything.
  assert.ok(driven >= 7, `only ${driven} delimited-row tools accepted an unreadable row; the sweep has lost its reach`);
});
