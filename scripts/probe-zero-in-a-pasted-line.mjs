#!/usr/bin/env node
// spec-v1881: a ZERO inside a pasted line, sitting on the wrong side of the tool's own boundary.
//
// docs/spec-v1879.md built the probe for a BLANK inside a pasted line, and docs/spec-v1880.md closed its
// queue. The last of those fixes named this sequel. A blank is a value nobody gave; a zero is a value
// somebody typed, and a tool's refusals cannot help here, because 0 is a number and passes every "finite
// and non-negative" check ever written. The cap and envelope sweeps of docs/spec-v1777.md onward asked this
// of CALCULATOR FIELDS, through `mcp/fields.js` -- which cannot see a value inside a textarea any more than
// the blank-field probe could.
//
// What makes a zero wrong is not that it is small. It is a zero the tool treats like a LARGE value while
// treating 1 differently -- a boundary written with `> 0` so that nothing falls below it. That was the
// infusion defect exactly:
//
//   therapeutic-infusion, 60    96367, an infusion
//   therapeutic-infusion, 1     96375, reclassified to an IV push   <- 1 to 15 minutes is a push
//   therapeutic-infusion, 0     96367, AN INFUSION                  <- the shortest, treated as the strongest
//
// So each quantity is driven at 0, at 1, and at its own value, and a row is printed when the answer at 0
// keeps something the answer at 1 gives up, and the answer at 1 says something new. A zero that simply
// lowers a total agrees with 1 and is not a row.
//
// Asserts nothing; prints a report. `test/unit/finder-ledgers.test.js` holds the count at zero.
//
//   node scripts/probe-zero-in-a-pasted-line.mjs
//   node scripts/probe-zero-in-a-pasted-line.mjs --all

import { allCalculators } from '../mcp/catalog.js';
import { computeCalculator } from '../mcp/tools.js';

const ALL = process.argv.includes('--all');

// A judged row names a value whose zero is a real reading on that side of the boundary, with the reason.
const JUDGED = {};

// The answer owns the gap when it names the exclusion in the band, the way docs/spec-v1872.md,
// docs/spec-v1879.md and docs/spec-v1881.md do: the reader is told the verdict was reached over part of
// what was pasted, and which part it left out.
const NAMES_EXCLUSION = /not counted here|not ranked here|no defined recovery|could not be read|left out|was not checked/i;

const isList = (v) => typeof v === 'string' && v.includes('\n') && v.includes(',');
const QUANTITY = /^\$?-?[\d,]+(?:\.\d+)?%?$/;
const asNum = (s) => Number(String(s).replace(/[$,%]/g, '').trim());

const run = (id, ex, dom, text) => computeCalculator({ id, inputs: { ...ex, [dom]: text } });

// The VERDICT, not the arithmetic. Every figure in an answer moves when an input moves, so comparing whole
// answers says only that the tool did its sums -- the first run of this probe compared tokens and printed
// sentence fragments ("the could", "000.00.") as though they were findings. What a wrongly-sided zero gets
// wrong is the JUDGEMENT: a band label, a pass, a code, a classification. So the comparison is over the
// band label, the pass and abnormal flags, and every short spaceless string in the answer -- which is where
// a code ("96367") and a mode ("infusion") live, and where a note or a sentence does not.
const verdict = (r) => {
  const res = r?.result ?? {};
  const out = [`band=${res.bandLabel ?? ''}`, `pass=${res.pass ?? ''}`, `abnormal=${res.abnormal ?? ''}`];
  const walk = (v, key) => {
    if (Array.isArray(v)) { for (const x of v) walk(x, key); return; }
    if (v && typeof v === 'object') { for (const [k, x] of Object.entries(v)) walk(x, k); return; }
    if (typeof v === 'string' && v && v.length <= 24 && !/\s/.test(v)) out.push(`${key}=${v}`);
    if (typeof v === 'boolean') out.push(`${key}=${v}`);
  };
  for (const [k, v] of Object.entries(res)) if (k !== 'bandLabel' && k !== 'band') walk(v, k);
  return out.sort().join('|');
};

const rows = [];
let driven = 0;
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
        const raw = String(part).trim();
        if (!QUANTITY.test(raw)) continue;
        const v = asNum(raw);
        // 0 and 1 both have to be BELOW this value for "the wrong side" to mean anything.
        if (!Number.isFinite(v) || v <= 1) continue;
        driven += 1;
        const swap = (to) => {
          const next = [...lines];
          next[li] = parts.map((p, i) => (i === pi ? to : p)).join(',');
          return run(tool.id, ex, dom, next.join('\n'));
        };
        const zero = swap('0');
        const one = swap('1');
        if (zero?.valid !== true || one?.valid !== true) continue;   // a refusal is the tool doing its job
        // 0 reaches the verdict the real value reaches, and 1 -- between them -- does not.
        const [vz, vo, vb] = [verdict(zero), verdict(one), verdict(base)];
        if (vz !== vb || vo === vb) continue;
        if (NAMES_EXCLUSION.test(String(zero.result?.band ?? ''))) continue;  // the band owns it
        const moved = vo.split('|').filter((x, i) => x !== vb.split('|')[i]).slice(0, 2).join(' ');
        rows.push({
          id: tool.id,
          dom,
          where: `line ${li + 1}, value ${pi + 1}`,
          was: raw.slice(0, 12),
          moved: moved.slice(0, 70) || '(a flag)',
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

console.log(`${unjudged.length} quantity(s) inside a pasted line whose ZERO is read on the wrong side of a`);
console.log('boundary: at 0 the tool reaches the verdict it reaches at the real value, and at 1 -- between');
console.log('the two -- it does not.\n');
for (const r of unjudged) console.log(`  ${r.id}|${r.dom}  ${r.where} (was ${r.was})  at 1: ${r.moved}`);
console.log(`\nReach: ${examples} pasted-list example(s), ${driven} quantity(s) over 1 driven at 0 and at 1.`);
