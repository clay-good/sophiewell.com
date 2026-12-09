#!/usr/bin/env node
// spec-v1848: float noise printed into an answer.
//
//   "EUTOS 87.19999999999999"
//   "the 0.3999999999999999 units left on the authorization"
//   "a 2.8000000000000003-day supply"
//   "glucose 70 mg/dL, 3.888888888888889 mmol/L"
//
// Every one of those is a subtraction, a division or a unit conversion interpolated into a sentence without
// being rounded first. `fmt()` in lib/num.js is the display guard for a figure a view PRINTS, and it never
// sees these: they are built into a string inside the library, where nothing checks them. The reader is shown
// sixteen digits of a quantity measured to one.
//
// What counts as noise, and what does not. The rule is the number of SIGNIFICANT decimals -- the decimals
// after any leading zeros -- and the threshold is 12, which no measurement, dose, rate or published
// coefficient in this catalog reaches:
//
//   87.19999999999999         14 significant decimals   noise
//   0.5770000000000001        16                        noise
//   0.9718412736              10                        a published coefficient (charge-af), left alone
//   0.0000000000000000000012   2                        a real, tiny concentration: small, not noisy
//
// So a figure is not reported for being small, only for carrying more precision than arithmetic can mean.
// How a vanishingly small concentration should be WRITTEN is a separate question this does not answer.
//
// Asserts nothing; prints a report. test/unit/finder-ledgers.test.js gates it at zero.
//
//   node scripts/probe-raw-float.mjs
//   TOOLS=eutos node scripts/probe-raw-float.mjs
//   node scripts/probe-raw-float.mjs --all     # the judged rows too, with their reasons

import { META } from '../lib/meta.js';
import { REGISTRY } from '../mcp/catalog.js';

const ONLY = process.env.TOOLS ? new Set(process.env.TOOLS.split(',')) : null;
const ALL = process.argv.includes('--all');

// Figures that carry this many digits on purpose, each read.
const JUDGED = {
  // Not arithmetic: this is the scaling constant OPTN publishes, written out to the digits of the published
  // table, and the KDRI formula divides by exactly this number. Rounding it would change the KDPI a tool
  // states against the OPTN calculator, so the figure stays as published and the sentence says what it is.
  'kdri-kdpi:1.45737870501158': 'OPTN publishes the median KDRI_RAO of 2025 deceased donors to this precision and the formula divides by it; shortening it would move the KDPI away from the published calculator.',
};

const SIGNIFICANT_DECIMALS = 12;
// Every decimal figure in a string, with its significant decimal count.
function noisyFigures(text) {
  const out = [];
  for (const m of String(text).matchAll(/\d+\.\d+/g)) {
    const decimals = m[0].split('.')[1];
    const significant = decimals.replace(/^0+/, '').length;
    if (significant >= SIGNIFICANT_DECIMALS) out.push(m[0]);
  }
  return out;
}

// The strings a reader sees. Every string a library returns is user-facing somewhere -- a band, a note, an
// action, a margin note, a label -- so all of them are read rather than a list of blessed key names, which is
// how `bandLabel` and `marginNote` defects would have been missed.
function* strings(v, depth = 0) {
  if (depth > 4 || v == null) return;
  if (typeof v === 'string') { yield v; return; }
  if (Array.isArray(v)) { for (const x of v) yield* strings(x, depth + 1); return; }
  if (typeof v === 'object') { for (const x of Object.values(v)) yield* strings(x, depth + 1); }
}

const run = (e, inputs) => {
  try {
    const r = e.compute(e.toArgs(inputs));
    return r == null ? null : r;
  } catch { return null; }
};

// Values that make a subtraction or a division come out long: a tenth off a whole number is the classic
// (0.1 + 0.2), and a third of something is the other.
function values(x) {
  const out = new Set();
  if (!Number.isFinite(x) || x === 0) for (const v of [0.1, 1, 2, 3, 7, 10, 30]) out.add(v);
  else for (const k of [0.1, 0.25, 1 / 3, 0.5, 0.7, 0.9, 1, 1.1, 7 / 3, 1.5, 2, 3]) out.add(Math.round(x * k * 1000) / 1000);
  if (Number.isFinite(x)) for (const d of [-1, 1, -0.05, 0.05, -0.1, 0.1]) out.add(Math.round((x + d) * 1000) / 1000);
  // A unit conversion divides by a constant the example knows nothing about -- 18.0182 for glucose, 88.4 for
  // creatinine -- so a figure that converts cleanly at the example can still come out long at a round
  // reading. These are the readings people actually type.
  for (const v of [1, 5, 7, 10, 18, 20, 40, 50, 70, 100, 140]) out.add(v);
  return [...out].filter((v) => Number.isFinite(v) && v >= 0);
}

const rows = [];
const judgedSeen = new Set();
let read = 0;
for (const [id, e] of REGISTRY) {
  if (ONLY && !ONLY.has(id)) continue;
  const ex = META[id]?.example?.fields;
  if (!ex || !e.fields) continue;

  const seen = new Set();
  const look = (inputs, where) => {
    const r = run(e, inputs);
    if (!r) return;
    read += 1;
    for (const s of strings(r)) {
      for (const fig of noisyFigures(s)) {
        const key = `${id}:${fig}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const at = s.indexOf(fig);
        const snippet = s.slice(Math.max(0, at - 70), at + fig.length + 40);
        const judgedKey = `${id}:${fig}`;
        if (JUDGED[judgedKey]) { judgedSeen.add(judgedKey); if (ALL) console.log(`JUDGED\t${id}\t${fig}\t${JUDGED[judgedKey]}`); continue; }
        rows.push({ id, fig, where, snippet });
      }
    }
  };

  // spec-v1860: and every numeric field again IN EACH BRANCH. A figure is printed by the sentence a branch
  // chooses, so a division that lands on a third of a milligram in one branch is invisible from another.
  const branches = [['worked example', { ...ex }]];
  for (const f of e.fields) {
    if (f.kind !== 'enum' || !Array.isArray(f.values)) continue;
    for (const v of f.values) {
      if (String(ex[f.dom] ?? '') === String(v)) continue;
      branches.push([`${f.dom}=${v}`, { ...ex, [f.dom]: String(v) }]);
    }
  }
  for (const [where, cfg] of branches) {
    look(cfg, where);
    for (const f of e.fields) {
      if (f.kind !== 'number') continue;
      for (const v of values(Number(cfg[f.dom]))) look({ ...cfg, [f.dom]: String(v) }, `${where}, ${f.dom}=${v}`);
    }
  }
}

console.log(`\nprobe-raw-float: ${read} answers read, ${rows.length} figure(s) with ${SIGNIFICANT_DECIMALS} or more significant decimals.\n`);
for (const r of rows) console.log(`${r.id}\t${r.fig}\t[${r.where}]\n  ...${r.snippet}...\n`);
for (const key of Object.keys(JUDGED)) {
  if (!judgedSeen.has(key)) console.log(`STALE-LEDGER\t${key}\tjudged, and the finder no longer reaches it`);
}
