#!/usr/bin/env node
// spec-v1882: the NOTES say a row was left out of the answer; the BAND, read first, does not.
//
// Four defects in two days were one defect (docs/spec-v1872.md, docs/spec-v1879.md, docs/spec-v1881.md
// twice). Every time, the module KNEW: it had a note saying a claim was voided, a resident's date could not
// be read, a calibration level has no defined recovery, an exposure has no risk ratio. Every time, the
// headline spoke for the whole input while the verdict had been reached over part of it:
//
//   notes  "Assigned 0: measured 10.2; recovery is not defined at zero."
//   band   "All 4 levels within +/-3% recovery."            <- four, over three checked
//
// Those four were found by two probes asking two other questions, one tool at a time. This asks the question
// itself, so the fifth does not need a third probe.
//
// A row's worth of input can only be left out when the input HOLDS rows, so this drives the pasted-list
// examples, as docs/spec-v1879.md's probe does -- blanking each quantity and then zeroing it, since either
// is a way for one row to become unusable. A row is printed when the answer still comes, its notes name an
// exclusion, and its band does not.
//
// Asserts nothing; prints a report. `test/unit/finder-ledgers.test.js` holds the count at zero.
//
//   node scripts/probe-note-excludes-band-silent.mjs
//   node scripts/probe-note-excludes-band-silent.mjs --all

import { allCalculators } from '../mcp/catalog.js';
import { computeCalculator } from '../mcp/tools.js';

const ALL = process.argv.includes('--all');

// A judged row names an exclusion the band is right to leave out, with the reason.
const JUDGED = Object.fromEntries([1, 2, 3, 4, 5, 6].map((line) => [
  `spo2-arms-accuracy|saa-pairs|line ${line}, value 2`,
  // This band is the best-behaved of the five this probe first printed. It reports BOTH figures -- the Arms
  // over every pair AND the Arms over the pairs inside the range the guidance covers, each labelled with
  // the range it is over ("36.82% over all pairs (2.569% from 70% to 100% SpO2 ...)"). The reader is never
  // told the whole sample passed: they are given the whole-sample figure, which is the honest one.
  'the band reports the all-pairs figure as well as the in-range one, each named by its range',
]));

// A note that says a row was not used. Not "this row is unusual" -- "this row is not in the answer".
const NOTE_EXCLUDES = /could not be read|not counted|not ranked|no defined |is not defined|not included|left out|was not checked|so no risk ratio|skipped|was voided|entered in error/i;

// The same claim, made where it is read first. A band that carries the exclusion in any of these words owns
// it. This is the house vocabulary, from the fixes above, and it is deliberately SHORT: a list extended to
// match whatever each new band happens to say would pass everything and gate nothing. A band earns a place
// here by stating both halves of the claim -- that something was left out, and that the figures do not
// include it.
const BAND_OWNS = /not counted here|not ranked here|no defined recovery|could not be (read|counted)|left out|was not checked|not included/i;

const isList = (v) => typeof v === 'string' && v.includes('\n') && v.includes(',');
const QUANTITY = /^\$?-?[\d,]+(?:\.\d+)?%?$|^\d{4}-\d{2}-\d{2}$|^\d{1,2}:\d{2}$/;

const rows = [];
let examples = 0;
let driven = 0;
const judgedSeen = new Set();
const seen = new Set();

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
        if (!QUANTITY.test(String(part).trim())) continue;
        for (const to of ['', '0']) {
          driven += 1;
          const next = [...lines];
          next[li] = parts.map((p, i) => (i === pi ? to : p)).join(',');
          const got = computeCalculator({ id: tool.id, inputs: { ...ex, [dom]: next.join('\n') } });
          if (got?.valid !== true) continue;
          const notes = [...(got.result.notes ?? []), got.result.note ?? ''].join(' ');
          const band = `${got.result.band ?? ''} ${got.result.bandLabel ?? ''}`;
          if (!NOTE_EXCLUDES.test(notes)) continue;      // nothing was left out
          if (BAND_OWNS.test(band)) continue;            // the band says so too
          // The example's OWN answer may already carry the note: that is the tool's shape, not a gap this
          // perturbation opened.
          const asPublished = [...(base.result.notes ?? []), base.result.note ?? ''].join(' ');
          if (NOTE_EXCLUDES.test(asPublished) && !BAND_OWNS.test(`${base.result.band ?? ''}`)) continue;
          const k = `${tool.id}|${dom}|line ${li + 1}, value ${pi + 1}`;
          if (seen.has(k)) continue;
          seen.add(k);
          rows.push({
            k,
            set: to === '' ? 'blanked' : 'zeroed',
            said: (notes.match(NOTE_EXCLUDES) ?? [''])[0],
            band: String(got.result.band ?? got.result.bandLabel ?? '').slice(0, 58),
          });
        }
      }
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
  console.log('A reason cannot outlive what it describes -- re-read the value and remove the row.');
}

console.log(`${unjudged.length} answer(s) whose NOTES say a row was left out where the BAND, read first,`);
console.log('speaks for the whole input.\n');
for (const r of unjudged) console.log(`  ${r.k} (${r.set})  note says "${r.said}"  band: ${r.band}`);
console.log(`\nReach: ${examples} pasted-list example(s), ${driven} value(s) blanked and zeroed.`);
