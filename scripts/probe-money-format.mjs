#!/usr/bin/env node
// spec-v1854: a money figure printed in a shape the rest of the catalog does not use.
//
//   "Base DRG payment = weight 1.5 x wage-adjusted base $6500.00 = $21664.50"
//   "Total OPPS payment $120000000.00"
//   "Unit rebate amount $19999988.000000: basic $9999994.000000 plus inflation"
//   "10 units x $100000 = 1000000.00 dollars; 50% for QK = 500000.00 dollars"
//
// 46 libraries declare a local `money` of their own and every one of them groups the figure and puts the
// sign in front of it: `$37,037.01`, `$476,390.00`, `-$1,234.57`. Four libraries did not, and these are the
// figures a hospital checks against a remittance and a manufacturer against a rebate invoice.
//
// Two questions, both answered against that house format:
//
//  1. A dollar amount of five or more digits with no separator in it. This is spec-v1851's question asked of
//     money: at four digits the eye reads an ungrouped figure correctly, at five it has to count.
//  2. A figure written as "N dollars" instead of "$N". `anesthesia-units` was the only tool that did, and it
//     did it in the same sentence as an ungrouped conversion factor.
//
// What the finder was wrong about twice:
//
//  1. The first draft also reported three or more decimal places, on the theory that money is quoted to
//     cents. 70 rows, and almost all of them right: a Medicare ASP payment limit is published to three
//     decimals, an MFP to six, and `budget-impact-pmpm` quotes a per-member-per-month figure to four on
//     purpose because at two it would print $0.00. Precision is a sourced choice per figure and not a
//     format, so it is not asked here.
//  2. "in dollars" is how a refusal names the unit of a field it is asking for again -- "Enter the amount at
//     stake in dollars" -- so a refusal is dropped, as in the other finders, and only answers are read.
//
// Asserts nothing; prints a report. test/unit/finder-ledgers.test.js gates it at zero.
//
//   node scripts/probe-money-format.mjs
//   TOOLS=drg-payment node scripts/probe-money-format.mjs
//   node scripts/probe-money-format.mjs --all     # the judged rows too, with their reasons

import { META } from '../lib/meta.js';
import { REGISTRY } from '../mcp/catalog.js';

const ONLY = process.env.TOOLS ? new Set(process.env.TOOLS.split(',')) : null;
const ALL = process.argv.includes('--all');

// Money printed this way on purpose, each read.
const JUDGED = {};

const CHECKS = [
  // A dollar amount of five or more digits, no separator anywhere in it.
  ['ungrouped', /\$\d{5,}(?![\d,])/g],
  // A figure named in dollars instead of signed. The sign is what the other 2,347 calculators use.
  ['said in words', /(?<![\d.,])\d[\d,]*(?:\.\d+)? dollars\b/g],
];

// Every string an answer holds, at any depth. Cycles are walked once.
function* strings(value, seen = new Set()) {
  if (typeof value === 'string') { yield value; return; }
  if (!value || typeof value !== 'object' || seen.has(value)) return;
  seen.add(value);
  for (const key of Object.keys(value)) yield* strings(value[key], seen);
}

const rows = new Map();
const judgedSeen = new Set();
let toolsRead = 0;
let answersRead = 0;

for (const [id, entry] of REGISTRY) {
  if (ONLY && !ONLY.has(id)) continue;
  const example = META[id]?.example?.fields;
  if (!example || typeof entry.toArgs !== 'function' || typeof entry.compute !== 'function') continue;
  toolsRead += 1;

  // The worked example, then each enum value, then each numeric field at the figures that make a separator
  // visible: its declared ceiling, and a few amounts either side of a thousand.
  //
  // spec-v1860: and the wide figures again IN EVERY BRANCH. spec-v1856 widened the values and spec-v1858
  // widened the branch, but separately: a number was only ever driven inside the worked example's
  // configuration, so a sentence that only one branch prints was never asked to print a large amount. The
  // branch drive keeps every value of every enum; the cross drive keeps only the three widest figures, since
  // what it is looking for is a separator.
  const branches = [{ ...example }];
  for (const field of entry.fields || []) {
    if (field.kind !== 'enum') continue;
    for (const value of field.values || []) {
      if (String(example[field.dom] ?? '') === String(value)) continue;
      branches.push({ ...example, [field.dom]: value });
    }
  }
  const inputs = [...branches];
  for (const field of entry.fields || []) {
    if (field.kind === 'enum') continue;
    const ceiling = Number.isFinite(field.max) ? field.max : null;
    const wide = [10000, 12345.67, ceiling];
    for (const value of [0, 1, 3.333, 1234.567, 10000, 12345.67, 99999, 100000, ceiling,
      ceiling === null ? null : ceiling / 2, ceiling === null ? null : ceiling / 10]) {
      if (value === null || (ceiling !== null && value > ceiling)) continue;
      inputs.push({ ...example, [field.dom]: String(value) });
    }
    for (const branch of branches) {
      if (branch === branches[0]) continue; // the example's own branch is driven above
      for (const value of wide) {
        if (value === null || (ceiling !== null && value > ceiling)) continue;
        inputs.push({ ...branch, [field.dom]: String(value) });
      }
    }
  }

  for (const input of inputs) {
    let out;
    try { out = entry.compute(entry.toArgs(input)); } catch { continue; }
    if (!out || typeof out !== 'object') continue;
    if (out.valid === false) continue; // a refusal naming a field's unit, not an answer
    answersRead += 1;
    for (const said of strings(out)) {
      for (const [what, pattern] of CHECKS) {
        for (const match of said.matchAll(pattern)) {
          const key = `${id}|${what}|${match[0]}`;
          if (JUDGED[key]) { judgedSeen.add(key); if (!ALL) continue; }
          if (!rows.has(key)) {
            rows.set(key, said.slice(Math.max(0, match.index - 50), match.index + match[0].length + 25));
          }
        }
      }
    }
  }
}

const stale = Object.keys(JUDGED).filter((k) => !judgedSeen.has(k) && (!ONLY || ONLY.has(k.split('|')[0])));

for (const [key, said] of rows) {
  const [id, what, figure] = key.split('|');
  if (JUDGED[key]) console.log(`JUDGED\t${id}\t${what} ${figure}\t${JUDGED[key]}`);
  else console.log(`${id}\t${what} ${figure}\t...${said}...`);
}
if (stale.length) {
  console.log(`STALE-LEDGER: ${stale.length} judged row(s) this run no longer reaches: ${stale.join(', ')}.`);
  console.log('A reason cannot outlive what it describes -- re-read the figure and remove the row.');
}

const found = [...rows.keys()].filter((k) => !JUDGED[k]);
console.log(`\nprobe-money-format: ${answersRead} answer(s) across ${toolsRead} calculator(s) read, `
  + `${found.length} money figure(s) not in the shape the catalog prints money in.`);
