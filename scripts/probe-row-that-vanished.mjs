#!/usr/bin/env node
// spec-v1884: a row that was dropped with NO note anywhere.
//
// docs/spec-v1882.md and docs/spec-v1883.md both ask the same question from different ends -- the notes say a
// row was left out, does the band? -- and both share a blind spot: THEY NEED THE NOTE TO EXIST. A module
// that drops a row and says nothing at all, in the band or the notes, is invisible to both. That is the worse
// defect of the two, and it needs a question that does not start from the module's own words.
//
// So this one starts from the input. Every row of a worked example is DUPLICATED in turn, and the answer
// compared with the example's own:
//
//   refused                 the duplicate was caught: nothing to report
//   answer DIFFERENT        the row was used -- a bigger total, another line, a changed rate
//   answer IDENTICAL        the row went in and nothing came of it. A finding, unless the answer says why:
//                           a duplicate rule, a first-isolate rule, a keyed list where a repeat is the same
//                           person
//
// A duplicated row is the one perturbation that cannot be mistaken for bad input: it is a row the tool
// already accepted, pasted twice. If the answer does not move and nothing says a row was a repeat, the
// reader has no way to tell their paste was not all read.
//
// Asserts nothing; prints a report. `test/unit/finder-ledgers.test.js` holds the count at zero.
//
//   node scripts/probe-row-that-vanished.mjs
//   node scripts/probe-row-that-vanished.mjs --all

import { allCalculators } from '../mcp/catalog.js';
import { computeCalculator } from '../mcp/tools.js';

const ALL = process.argv.includes('--all');

// A judged row names a list whose answer is right not to move for a repeat, with the reason.
const JUDGED = {};

// The answer accounts for the repeat: a dedupe rule, a keyed row, or a figure that is not a count.
const ACCOUNTS = /duplicate|first isolate|repeat|already|same (?:patient|member|person|resident|claim|day)|once per|deduplicat|left out|not counted|could not be (?:read|counted)/i;

const isList = (v) => typeof v === 'string' && v.includes('\n') && v.includes(',');
const texts = (r) => JSON.stringify(r ?? null);

const rows = [];
let examples = 0;
let driven = 0;
let moved = 0;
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
      if (String(line).trim() === '') continue;
      driven += 1;
      const next = [...lines.slice(0, li + 1), line, ...lines.slice(li + 1)];
      const got = computeCalculator({ id: tool.id, inputs: { ...ex, [dom]: next.join('\n') } });
      if (got?.valid !== true) continue;                      // refused: the duplicate was caught
      if (texts(got.result) !== texts(base.result)) { moved += 1; continue; }  // the row was used
      if (ACCOUNTS.test(texts(got.result))) continue;         // the answer says why it did not move
      rows.push({
        k: `${tool.id}|${dom}|line ${li + 1}`,
        was: String(line).trim().slice(0, 40),
        say: String(got.result.bandLabel || got.result.band || '(no band)').slice(0, 56),
      });
    }
  }
}

const unjudged = rows.filter((r) => {
  if (!JUDGED[r.k]) return true;
  judgedSeen.add(r.k);
  if (ALL) console.log(`JUDGED\t${r.k}\t${JUDGED[r.k]}`);
  return false;
});
const stale = Object.keys(JUDGED).filter((k) => !judgedSeen.has(k));
if (stale.length) {
  console.log(`STALE-LEDGER: ${stale.length} judged row(s) this run no longer reaches: ${stale.join(', ')}.`);
  console.log('A reason cannot outlive what it describes -- re-read the list and remove the row.');
}

console.log(`${unjudged.length} row(s) pasted a second time that the answer neither used nor accounted for:`);
console.log('the tool answered, the answer did not move, and nothing in it says a row was a repeat.\n');
for (const r of unjudged) console.log(`  ${r.k}  "${r.was}"  -> ${r.say}`);
console.log(`\nReach: ${examples} pasted-list example(s), ${driven} row(s) duplicated, ${moved} moved the answer.`);
