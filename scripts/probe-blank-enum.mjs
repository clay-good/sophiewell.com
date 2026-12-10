#!/usr/bin/env node
// spec-v1941: the enum twin of probe-blank-as-zero.mjs.
//
// spec-v1940 found a blank NUMBER arriving at a library as a stated zero, because makeToArgs in
// mcp/fields.js handed the field's `to` transform the null it had just made and
// Math.round(null * 100) is 0. The same two lines run for an enum: a blank select is `String('')`
// and then `to('')`, and 89 enum fields across the catalog have a `to` that returns 0 for it --
// `(v) => Number(v)` on a graded select, for the most part.
//
// So the coercion is there. The question this probe answers is whether it is REACHABLE as a
// defect: with one select passed as '' and everything else at the worked example, does a tile
// answer, move its verdict, and say nothing about the field?
//
// The measured answer today is NO, and emphatically: of 3,547 filled enum fields driven, 3,523 are
// REFUSED outright, 24 own the gap in their reading, and not one answers in silence. The enum path
// validates the value before anything downstream can read a coerced zero, which is why spec-v1940's
// defect had no enum half however many `to`s return 0.
//
// It is kept as a gate for that reason rather than as a report. A property measured at zero is
// worth locking: it cost one drive to establish and a new graded select that accepts '' would
// undo it silently. The reach line is the real assertion -- a run that drove nothing would also
// report no rows -- so test/unit/finder-ledgers.test.js floors the DRIVEN count.
//
// This is the narrow question on purpose. Whether a tile's select can express "not answered" at
// all is test/integration/scoring-select-probe.spec.js (spec-v1118); whether an OMITTED key decides
// the answer is scripts/probe-omitted-item.mjs. This one is only about a blank that is sent.
//
//   node scripts/probe-blank-enum.mjs
//   node scripts/probe-blank-enum.mjs --all     (also print the judged rows)
//   node scripts/probe-blank-enum.mjs --tile bode-index

import { allCalculators } from '../mcp/catalog.js';
import { computeCalculator } from '../mcp/tools.js';
import { META } from '../lib/meta.js';
import { saysGap, ownsAGapKey } from '../test/lib/asking-language.js';

const arg = (name) => {
  const i = process.argv.indexOf(name);
  return i > -1 ? (process.argv[i + 1] || true) : null;
};
const only = arg('--tile');
const ALL = process.argv.includes('--all');

// A row is keyed `<tool id>|<field dom>`. Empty today, and the header says why that is the point.
const JUDGED = {};
const judgedSeen = new Set();

// The top-level `note` is standing prose about the instrument, EXCEPT when it moved -- spec-v1937,
// and the same rule the four sibling finders run on. A string identical in the full reading cannot
// be a statement about a gap the full reading did not have.
function texts(v, out = [], top = true) {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => texts(x, out, false));
  else if (v && typeof v === 'object') {
    for (const [k, x] of Object.entries(v)) {
      if (top && k === 'note') continue;
      texts(x, out, false);
    }
  }
  return out;
}

const rows = [];
let driven = 0;
let refused = 0;
let owned = 0;
for (const tool of allCalculators()) {
  if (only && only !== true && tool.id !== only) continue;
  const ex = META[tool.id]?.example?.fields;
  if (!ex) continue;
  const full = computeCalculator({ id: tool.id, inputs: { ...ex } });
  if (full?.valid !== true) continue;

  for (const f of tool.fields || []) {
    if (f.kind !== 'enum') continue;
    if (ex[f.dom] === undefined || String(ex[f.dom]).trim() === '') continue;
    driven += 1;
    const blank = computeCalculator({ id: tool.id, inputs: { ...ex, [f.dom]: '' } });
    if (blank?.valid !== true) { refused += 1; continue; }        // refused: the right answer
    if (JSON.stringify(blank.result) === JSON.stringify(full.result)) continue;  // nothing at stake

    const said = texts(blank.result);
    if (blank.result?.note && blank.result.note !== full.result?.note) said.push(blank.result.note);
    if (saysGap(said) || ownsAGapKey(blank.result, full.result)) { owned += 1; continue; }

    rows.push({
      id: tool.id,
      dom: f.dom,
      label: String(f.label || '').slice(0, 40),
      say: String(blank.result.bandLabel || blank.result.band || '(a number, no band)').slice(0, 56),
    });
  }
}

const unjudged = rows.filter((r) => {
  const k = `${r.id}|${r.dom}`;
  if (!JUDGED[k]) return true;
  judgedSeen.add(k);
  if (ALL) console.log(`JUDGED\t${k}\t${JUDGED[k]}`);
  return false;
});
const stale = (only && only !== true) ? [] : Object.keys(JUDGED).filter((k) => !judgedSeen.has(k));
if (stale.length) {
  console.log(`STALE-LEDGER: ${stale.length} judged row(s) this run no longer reaches: ${stale.join(', ')}.`);
  console.log('A reason cannot outlive what it describes -- re-read the field and remove the row.');
}

console.log(`${unjudged.length} graded select(s) that accept a BLANK, answer anyway, move the verdict,`);
console.log('and say nothing about the field.\n');
for (const r of unjudged) console.log(`  ${r.id}|${r.dom}  (${r.label})  -> ${r.say}`);
console.log(`\nReach: ${driven} filled enum field(s) driven blank; ${refused} refused, ${owned} own the gap.`);
