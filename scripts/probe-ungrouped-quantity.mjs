#!/usr/bin/env node
// spec-v1851: a five-digit quantity printed without a thousands separator.
//
//   "bag 1 15000 mg in 200 mL over 1 h"
//   "WBC 18000 cells/uL is at or above the 15,000 threshold"
//   "stage 4 is NT-proBNP at or above 10000 ng/L"
//   "hCG above 50000 IU/L"
//
// At four digits the eye reads an ungrouped figure correctly: 1050 mg is 1050 mg. At five it has to count,
// and an acetylcysteine bag of "15000 mg" sits one glance from 1500 and from 150000. The catalog already
// prints 31 quantities that wide WITH the separator, which is what the house style is; these are the ones
// that escaped it, and `cdi-severity` printed both styles in the same sentence.
//
// Three of the four tools wrote the figure grouped in their own source -- "the three-bag 15,000 / 5,000 /
// 10,000 mg regimen", "10,461 ng/L" -- and printed it bare to the reader. The author knew which way reads.
//
// What counts, and what the finder was wrong about twice. A run of five or more digits, no separator and no
// decimal point in front of it, directly followed by a unit the catalog measures in. The unit is what makes
// this answerable: it separates a quantity from a CPT code, an NPI, an NDC, a journal page and a DOI suffix,
// all of which are five-digit runs that must NOT be grouped.
//
// Two further fences, each because the draft without it reported rows that are not defects:
//
//  1. Driving a numeric field past the ceiling the catalog DECLARES for it reads back a refusal, which quotes
//     the nonsense value: "a serum albumin of 1000000 g/dL is above ~7". That is a reader being asked to
//     retype, not a quantity this catalog prints. 232 rows, 185 of them this. Fields are driven to their
//     declared ceiling and no further, and an answer that refuses is dropped.
//
//  2. The library must group a quantity SOMEWHERE ITSELF -- a separator in its own source, or a
//     `toLocaleString` call. That is what makes a bare figure a contradiction rather than a style this tool
//     keeps: `ddd-rate` printed "DDDs = 1,200 g / 100000 g" in one sentence, and `cdi-severity` "WBC 18000
//     cells/uL is at or above the 15,000 threshold". Where a tool is uniformly bare there is nothing here to
//     read as wrong, and 36 rows of a house style are not this finder's business.
//
// So nothing is reported for being large, only for being written in a way its own library does not write it.
//
// Asserts nothing; prints a report. test/unit/finder-ledgers.test.js gates it at zero.
//
//   node scripts/probe-ungrouped-quantity.mjs
//   TOOLS=nac-dosing node scripts/probe-ungrouped-quantity.mjs
//   node scripts/probe-ungrouped-quantity.mjs --all     # the judged rows too, with their reasons

import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { META } from '../lib/meta.js';
import { REGISTRY } from '../mcp/catalog.js';

const LIB = join(dirname(fileURLToPath(import.meta.url)), '..', 'lib');

const ONLY = process.env.TOOLS ? new Set(process.env.TOOLS.split(',')) : null;
const ALL = process.argv.includes('--all');

// Figures a tool prints ungrouped on purpose, each read.
const JUDGED = {};

// The units the catalog measures in. A code or an identifier is never followed by one.
const UNIT = String.raw`(?:mg|mcg|ug|g|kg|lb|mL|L|units?|IU|mEq|mmol|mOsm|ng|pg|cells|copies|colonies|kcal|dL|mm3)\b`;
const BARE = new RegExp(String.raw`(?<![\d.,])(\d{5,})(?![\d.,])\s*(?:per\s+|/\s*)?${UNIT}`, 'g');

// Does the library group a quantity anywhere of its own accord?
const GROUPS_ITSELF = new RegExp(String.raw`(?<![\d.])\d{1,3}(?:,\d{3})+(?:\.\d+)?\s*(?:per\s+|/\s*)?${UNIT}|toLocaleString`);

// Every string an answer holds, at any depth. Cycles are walked once.
function* strings(value, seen = new Set()) {
  if (typeof value === 'string') { yield value; return; }
  if (!value || typeof value !== 'object' || seen.has(value)) return;
  seen.add(value);
  for (const key of Object.keys(value)) yield* strings(value[key], seen);
}

const rows = [];
const judgedSeen = new Set();
let toolsRead = 0;
let answersRead = 0;

for (const [id, entry] of REGISTRY) {
  if (ONLY && !ONLY.has(id)) continue;
  const example = META[id]?.example?.fields;
  if (!example || typeof entry.toArgs !== 'function' || typeof entry.compute !== 'function') continue;
  const module = join(LIB, `${entry.module}.js`);
  if (!existsSync(module) || !GROUPS_ITSELF.test(readFileSync(module, 'utf8'))) continue;

  // The worked example, then each enum value, then each numeric field at the CEILING THE CATALOG DECLARES
  // for it -- a tool prints a five-digit quantity only when something it was given is large. Driving a field
  // past its declared ceiling instead reads back the refusal, which quotes the nonsense value: an albumin of
  // 1000000 g/dL is not a quantity this catalog prints, it is a reader being asked to retype. A refusal is
  // dropped below, for the same reason.
  // spec-v1860: and the wide figures again IN EVERY BRANCH. spec-v1856 widened the values a field is driven
  // to and spec-v1858 widened the branch the question is asked in, but separately, so a number was only ever
  // driven inside the worked example's configuration -- and a sentence only one branch prints was never asked
  // to print a wide one. The cross drive keeps the ceiling and the two figures just over a separator, which is all this question needs.
  const branches = [{ ...example }];
  for (const field of entry.fields || []) {
    if (field.kind !== 'enum') continue;
    for (const v of field.values || []) {
      if (String(example[field.dom] ?? '') === String(v)) continue;
      branches.push({ ...example, [field.dom]: v });
    }
  }
  const inputs = [...branches];
  for (const field of entry.fields || []) {
    if (field.kind === 'enum') continue;
    if (field.kind === 'number' && Number.isFinite(field.max)) {
      for (const branch of branches.slice(1)) {
        for (const value of [field.max, 100000, 10000]) {
          if (value > field.max) continue;
          inputs.push({ ...branch, [field.dom]: String(value) });
        }
      }
      // spec-v1856: the ceiling alone is one value, and a five-digit quantity is often one the library
      // DERIVES rather than one entered -- a bag count times a strength, a rate times a duration. So the
      // ceiling, then a spread below it, each clamped to the ceiling and never past it (a value past the
      // declared ceiling reads back the refusal, which quotes the nonsense figure; see the header).
      for (const value of [field.max, field.max / 2, field.max / 10, field.max / 100, 100000, 50000, 10000,
        5000, 1000, 500, 100, 10]) {
        if (value > field.max) continue;
        inputs.push({ ...example, [field.dom]: String(value) });
      }
    }
  }

  let counted = false;
  for (const fields of inputs) {
    let out;
    try {
      out = entry.compute(entry.toArgs({ ...fields }));
    } catch {
      continue;
    }
    if (!out || typeof out !== 'object') continue;
    if (out.valid === false) continue; // a refusal, not an answer
    if (!counted) { toolsRead += 1; counted = true; }
    answersRead += 1;

    for (const said of strings(out)) {
      for (const match of said.matchAll(BARE)) {
        const key = `${id}|${match[1]}`;
        if (JUDGED[key]) {
          judgedSeen.add(key);
          if (ALL) console.log(`JUDGED\t${id}\t${match[1]}\t${JUDGED[key]}`);
          continue;
        }
        if (rows.some((r) => r.id === id && r.figure === match[1])) continue;
        const at = match.index;
        rows.push({ id, figure: match[1], snippet: said.slice(Math.max(0, at - 45), at + match[0].length + 20) });
      }
    }
  }
}

for (const row of rows) console.log(`${row.id}\t${row.figure}\t...${row.snippet}...`);

const stale = Object.keys(JUDGED).filter((k) => !judgedSeen.has(k) && (!ONLY || ONLY.has(k.split('|')[0])));
if (stale.length) {
  console.log(`STALE-LEDGER: ${stale.length} judged row(s) this run no longer reaches: ${stale.join(', ')}.`);
  console.log('A reason cannot outlive what it describes -- re-read the figure and remove the row.');
}

console.log(`\nprobe-ungrouped-quantity: ${answersRead} answer(s) across ${toolsRead} calculator(s) that group a quantity themselves, ${rows.length} quantity(ies) printed without a separator.`);
