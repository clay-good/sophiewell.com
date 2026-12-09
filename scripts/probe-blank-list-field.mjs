#!/usr/bin/env node
// spec-v1879: a blank field INSIDE A PASTED LINE, read as a figure.
//
// `scripts/probe-blank-as-zero.mjs` drives this question one field at a time, through `mcp/fields.js`. It
// cannot reach these tools. A worklist, a household, a claims list and a remittance take their whole input
// in ONE field -- a textarea holding many lines, each line holding many comma-separated values -- so
// blanking "the field" blanks everything, which every one of them refuses. The values a reader actually
// mistypes are a level below what that probe can see:
//
//   C-100, medicare, 2026-08-01, 1200        <- blank the amount and the tool still answers
//   C-101, ma,       2026-08-20, 5400
//
// spec-v1878 fixed three of these by hand, in three tools that handle money: an appeal worklist that
// totalled a claim whose amount had not pasted as $0, a MAGI household that read a blank income as earning
// nothing and a blank age as a newborn, and a pharmacy whose blank ingredient cost made its achieved
// discount look better than the claims earned. All three were found by reading code. This is the drive, so
// the next one is found by running something.
//
// For every worked example whose value holds newlines and commas, each filled value on each line is blanked
// in turn and the answer compared with the example's own:
//
//   refused                      the blank was caught: nothing to report
//   answered, same answer        that value does not move this example: noted under --all, not a finding
//   answered, DIFFERENT answer   the blank was read as a figure, and the answer moved. A finding, unless
//                                the answer itself says a value was missing.
//
// Asserts nothing; prints a report. `test/unit/finder-ledgers.test.js` holds the count at zero.
//
//   node scripts/probe-blank-list-field.mjs
//   node scripts/probe-blank-list-field.mjs --all

import { allCalculators } from '../mcp/catalog.js';
import { computeCalculator } from '../mcp/tools.js';
import { saysGap } from '../test/lib/asking-language.js';

const ALL = process.argv.includes('--all');

// A judged row names a value whose blank is a real reading, with the reason.
const JUDGED = {
  // A resident with no date of last review is read as never reviewed, which is the conservative direction:
  // the tracker counts every month since admission as missed and says so. Reading it the other way would
  // reassure a home about a resident nobody has assessed.
  'ltc-mrr-tracker|mrr-residents|line 1, value 3': 'no last review is read as never reviewed: the safe direction',
  'ltc-mrr-tracker|mrr-residents|line 2, value 3': 'no last review is read as never reviewed: the safe direction',
  // The fifth value is a PREFERRED earliest start, and a blank is no preference. The schedule is identical
  // either way; what changes is a note about a preference that is no longer there to miss.
  'chair-day-planner|cdp-appts|line 3, value 5': 'a blank preferred start is no preference: the schedule is unchanged',
};

// The answer owns the gap when it says so in the asking language every tool shares, or when it names the
// exclusion in the band the way docs/spec-v1872.md and docs/spec-v1879.md do.
const NAMES_EXCLUSION = /could not be read|left out|not counted here|was not checked/i;

const texts = (result) => JSON.stringify(result ?? null);
const isList = (v) => typeof v === 'string' && v.includes('\n') && v.includes(',');

// Only a value that states a QUANTITY: a figure, a date or a clock time. Blanking a label -- a claim
// reference, a chair, a resident -- also moves the answer, by leaving a row unnamed, and that is a question
// about names rather than about arithmetic. Keeping it here would bury the figures under it: of the 25 rows
// this probe first printed, 16 were a blanked name.
const QUANTITY = /^\$?-?[\d,]+(?:\.\d+)?%?$|^\d{4}-\d{2}-\d{2}$|^\d{1,2}:\d{2}$/;

const rows = [];
let driven = 0;
let answered = 0;
let examples = 0;
const judgedSeen = new Set();

for (const tool of allCalculators()) {
  const ex = tool.example?.fields;
  if (!ex) continue;
  for (const [dom, value] of Object.entries(ex)) {
    if (!isList(value)) continue;
    const base = computeCalculator({ id: tool.id, inputs: { ...ex } });
    if (base?.valid !== true) continue;
    examples += 1;
    const lines = value.split('\n');
    for (const [li, line] of lines.entries()) {
      const parts = line.split(',');
      if (parts.length < 2) continue;
      for (const [pi, part] of parts.entries()) {
        if (String(part).trim() === '') continue;              // already blank: nothing to blank
        if (!QUANTITY.test(String(part).trim())) continue;     // a label, not a quantity
        driven += 1;
        const edited = parts.map((p, i) => (i === pi ? '' : p)).join(',');
        const next = [...lines];
        next[li] = edited;
        const got = computeCalculator({ id: tool.id, inputs: { ...ex, [dom]: next.join('\n') } });
        if (got?.valid !== true) continue;                     // refused: the blank was caught
        answered += 1;
        if (texts(got.result) === texts(base.result)) continue; // the value does not move this example
        if (saysGap([texts(got.result)])) continue;             // the answer owns the gap in words
        if (NAMES_EXCLUSION.test(texts(got.result))) continue;  // or names the exclusion in the band
        rows.push({
          id: tool.id,
          dom,
          where: `line ${li + 1}, value ${pi + 1}`,
          was: String(part).trim().slice(0, 18),
          say: String(got.result.bandLabel || got.result.band || '(a number, no band)').slice(0, 64),
        });
      }
    }
  }
}

const unjudged = rows.filter((r) => {
  const k = `${r.id}|${r.dom}|${r.where}`;
  if (!JUDGED[k]) return true;
  judgedSeen.add(k);
  if (ALL) console.log(`JUDGED\t${k}\t${JUDGED[k]}`);
  return false;
});
const stale = Object.keys(JUDGED).filter((k) => !judgedSeen.has(k));
if (stale.length) {
  console.log(`STALE-LEDGER: ${stale.length} judged row(s) this run no longer reaches: ${stale.join(', ')}.`);
  console.log('A reason cannot outlive what it describes -- re-read the value and remove the row.');
}

console.log(`${unjudged.length} quantity(s) inside a pasted line whose BLANK is read as a figure: the tool`);
console.log('still answers, the answer moves from the example, and nothing in it says a value was missing.\n');
for (const r of unjudged) console.log(`  ${r.id}|${r.dom}  ${r.where} (was ${r.was})  -> ${r.say}`);
console.log(`\nReach: ${examples} pasted-list example(s), ${driven} filled value(s) blanked, ${answered} still answered.`);
