// spec-v1891: a spec's Status line is the one place anyone looks to answer "what is left?" -- and the
// vocabulary had drifted open. Across the specs it read SHIPPED, PROPOSED, BUILT, IMPLEMENTED, ACCEPTED,
// DEFERRED and PARTIALLY SHIPPED, plus seven one-off sentences: DONE, COMPLETED, COMPLETE, IN PROGRESS,
// HALF REOPENED AND SHIPPED, TWO OF THREE SHIPPED, and "Part B COMPLETE + Part C shipped". Nothing could
// read those, a person scanning the folder included.
//
// The fix was NOT to flatten them: the prose carried detail a keyword cannot. Each kept every word and
// gained a keyword in FRONT, so the first token is readable and the sentence still says the rest.
//
// What this gate does NOT do is decide that BUILT, IMPLEMENTED or ACCEPTED mean SHIPPED. They are 40 specs
// written by other sessions, and flattening them would be this session asserting something it has not
// checked. They are in the vocabulary as the distinct states they are.
//
// AND "IN PROGRESS" IS NOT DRIFT: scripts/check-spec-status.mjs audits exactly the specs marked PROPOSED or
// IN PROGRESS, so that value decides what gets checked. Tidying spec-v150 to PARTIALLY SHIPPED removed it
// from that gate's reach, and the gate said so -- it still had a row in the OPEN ledger that nothing would
// read any more. The value was reverted. A STATUS WORD CAN BE LOAD-BEARING, so normalizing a vocabulary has
// to start by asking what reads it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

// Longest first, so "PARTIALLY SHIPPED" is matched before "SHIPPED".
const VOCABULARY = [
  'PARTIALLY SHIPPED',
  'IN PROGRESS',
  'SHIPPED',
  'PROPOSED',
  'BUILT',
  'IMPLEMENTED',
  'ACCEPTED',
  'DEFERRED',
  'PARKED',
  'SUPERSEDED',
  'WITHDRAWN',
];

test('every spec Status line opens with a word from the closed vocabulary', () => {
  const offenders = [];
  let checked = 0;
  for (const f of readdirSync('docs').filter((x) => /^spec-v\d+\.md$/.test(x))) {
    const src = readFileSync(`docs/${f}`, 'utf8');
    const m = /^>?\s*Status:\s*\*\*(.+)$/m.exec(src);
    if (!m) continue;
    checked += 1;
    const said = m[1].replace(/^\*+/, '').trim().toUpperCase();
    if (!VOCABULARY.some((v) => said.startsWith(v))) offenders.push(`${f}: ${m[1].slice(0, 70)}`);
  }
  assert.deepEqual(offenders, [], 'a Status line that opens with something nothing can read');
  // Reach: if this falls, specs have stopped carrying a Status line and the zero means nothing.
  assert.ok(checked >= 880, `only ${checked} specs carry a Status line; the sweep has lost reach`);
});
