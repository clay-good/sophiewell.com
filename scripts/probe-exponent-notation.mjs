#!/usr/bin/env node
// spec-v1982: a figure printed in JavaScript's exponent notation.
//
//   "Carrier probability 9.537e-7 (1 in 1,048,577) after 20 unaffected sons"    x-linked-bayes-risk
//   "theta (4 to 8 Hz): 6.071e-9"                       eeg-band-power, at its own worked example
//   "1e-11% ionized and nearly 100% un-ionized"         percent-ionized
//
// A number interpolated into a sentence is stringified by the engine, which writes anything under one
// millionth as "9.537e-7". That is a programming notation, not one a clinical reader is taught. The house
// form is "9.537 × 10⁻⁷", written by `plainNum()` in lib/num.js (and by `fmt()`, which calls it).
//
// The driver is probe-raw-float's: the worked example, every enum branch, and every numeric field varied in
// each branch. This one adds very small and very large readings, because an exponent appears only at the
// ends of a range: a dose of 0.00001, a half-life of 10^10.
//
// Asserts nothing; prints a report. test/unit/finder-ledgers.test.js gates it at zero.
//
//   node scripts/probe-exponent-notation.mjs
//   TOOLS=eeg-band-power node scripts/probe-exponent-notation.mjs

import { META } from '../lib/meta.js';
import { REGISTRY } from '../mcp/catalog.js';

const ONLY = process.env.TOOLS ? new Set(process.env.TOOLS.split(',')) : null;

// JavaScript writes 9.537e-7 and 1e+21: a mantissa, "e", a SIGNED exponent. A hex digest ("8e34") has no
// sign and a regulation citation ("N.J.A.C. 8:43E-8.3") is preceded by a letter, so neither matches.
function noisyFigures(text) {
  const out = [];
  for (const m of String(text).matchAll(/(?<![\w.])\d+(?:\.\d+)?e[-+]\d+\b/g)) out.push(m[0]);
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
  for (const v of [1, 5, 7, 10, 18, 20, 40, 50, 70, 100, 140, 0.001, 0.0001, 0.00001, 1e6, 1e8, 1e10]) out.add(v);
  return [...out].filter((v) => Number.isFinite(v));
}

const rows = [];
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

console.log(`\nprobe-exponent-notation: ${read} answers read, ${rows.length} figure(s) in exponent notation.\n`);
for (const r of rows) console.log(`${r.id}\t${r.fig}\t[${r.where}]\n  ...${r.snippet}...\n`);
