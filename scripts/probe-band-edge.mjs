#!/usr/bin/env node
// spec-v1845: a cutoff the answer STATES, that is not where the band actually turns.
//
// spec-v1844 asked whether the figure a tool reports satisfies the line it names beside it. This asks the
// other half of the same agreement, and it is the half an off-by-one lives in: the tool says "below 7 mild,
// 7 to 10 moderate, 11 or more severe", and the question is whether the wording changes AT 7 and AT 11, or
// one step away. A `<` where the source reads `<=` is invisible to spec-v1844 -- every figure still satisfies
// the line it is printed under -- and invisible to a worked-example test, which sits in the middle of a band.
//
// How it asks. For one numeric field at a time, with the others held at the worked example, the field is
// driven over a spread of values and the answer's prose recorded against the figure it reported. Numbers are
// stripped out of the prose, so what is compared is the SHAPE of the sentence -- "Vesikari # of 20: moderate
// (...)" -- which is the band's identity without the figures that move inside it. Sorting those observations
// by figure gives the intervals where the shape changes: the band really turns somewhere in `(s1, s2]`.
// Every cutoff the prose states is then read against those intervals.
//
// A cutoff is reported only when it is CLOSE to a real turn and not inside it -- within one step of the
// interval's edge. That is deliberate. A tool's prose names cutoffs for other quantities too (a dose, an age,
// a lab), and those sit nowhere near a turn in this figure; reporting them would bury the one shape worth
// reading. The cost is that a cutoff written wildly wrong is not reported, and spec-v1844's gate is what
// covers that case: a figure printed under a line it does not clear.
//
// Asserts nothing; prints a report.
//
//   node scripts/probe-band-edge.mjs
//   TOOLS=vesikari node scripts/probe-band-edge.mjs
//   node scripts/probe-band-edge.mjs --all     # the judged rows too, with their reasons

import { META } from '../lib/meta.js';
import { REGISTRY } from '../mcp/catalog.js';
import { claimsIn, scoreOf } from './probe-band-contradiction.mjs';

// The figure as the READER sees it, which is not always the one in the result object. A tool may band on the
// unrounded score and print it rounded, or print more decimals at an edge (lib/num.js decimalsBeside), and a
// turn has to be placed on what is printed: it is the printed figure a cutoff is read beside. Taken from the
// prose with the claims blanked out -- so a cutoff is never mistaken for the figure -- as the number nearest
// the score the tool computed.
function printed(prose, score) {
  const masked = claimsIn(prose).masked;
  // Left to right, the first number that could be this score printed: these sentences lead with the figure
  // ("Blackburne-Peel index 0.7997 (A 23.99 mm ...)"), and taking the NEAREST number instead picked the
  // cutoff out of the same sentence whenever the claim parser had not blanked it.
  const near = Math.max(0.051, Math.abs(score) * 0.051);
  for (const m of masked.matchAll(/-?\d[\d,]*(?:\.\d+)?/g)) {
    const n = Number(m[0].replace(/,/g, ''));
    if (Number.isFinite(n) && Math.abs(n - score) <= near) return n;
  }
  return score;
}

const ONLY = process.env.TOOLS ? new Set(process.env.TOOLS.split(',')) : null;
const ALL = process.argv.includes('--all');

// A cutoff that is stated, sits beside a real turn, and is not the turn -- each read, with the reason the
// difference is right.
const JUDGED = {};

// A reading that says it cannot be read is not a band of this figure, so a change into or out of one is not
// a turn. dead-space answers "the fraction is non-positive, which is physiologically implausible" when the
// expired CO2 meets the arterial, and the finder read the step into that message as a band edge.
const UNREADABLE = /implausible|re-check|cannot be|could not be|not entered|^Enter /i;

const PROSE_KEYS = ['band', 'recommendation', 'summary', 'verdict', 'severity', 'grade', 'stage'];
const proseOf = (r) => PROSE_KEYS.filter((k) => typeof r?.[k] === 'string').map((k) => r[k]).join(' | ');
// The sentence without its figures: the band's identity. A band that prints the reader's value, the running
// total and a percentage changes none of those words when the value moves inside the band.
const shapeOf = (s) => s.replace(/-?\d[\d,]*(?:\.\d+)?/g, '#').replace(/\s+/g, ' ').trim();

const run = (e, inputs) => {
  try {
    const r = e.compute(e.toArgs(inputs));
    return r == null || r.valid === false || r.applicable === false ? null : r;
  } catch { return null; }
};

// Values to drive one field to: a wide spread around the example, so the figure crosses every band the field
// can reach, and whole steps near it, where an integer score turns.
function values(x) {
  const out = new Set();
  if (!Number.isFinite(x) || x === 0) for (const v of [0, 1, 2, 3, 4, 5, 8, 10, 15, 20, 30, 50]) out.add(v);
  else for (const k of [0, 0.1, 0.25, 0.4, 0.5, 0.6, 0.75, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, 6, 8]) {
    out.add(Math.round(x * k * 100) / 100);
  }
  if (Number.isFinite(x)) for (const d of [-3, -2, -1, 1, 2, 3]) out.add(Math.round((x + d) * 100) / 100);
  return [...out].filter((v) => Number.isFinite(v) && v >= 0);
}

const rows = [];
const judgedSeen = new Set();
let series = 0, turns = 0;
for (const [id, e] of REGISTRY) {
  if (ONLY && !ONLY.has(id)) continue;
  const ex = META[id]?.example?.fields;
  if (!ex || !e.fields) continue;
  if (!run(e, { ...ex })) continue;

  for (const f of e.fields) {
    if (f.kind !== 'number') continue;
    const obs = [];
    const stated = new Map();
    for (const v of values(Number(ex[f.dom]))) {
      const r = run(e, { ...ex, [f.dom]: String(v) });
      if (!r) continue;
      const score = scoreOf(r);
      const prose = proseOf(r);
      if (score === null || !prose || UNREADABLE.test(prose)) continue;
      obs.push({ v, score: printed(prose, score), shape: shapeOf(prose), prose });
      for (const c of claimsIn(prose).claims) {
        for (const k of c.op === 'in' ? [c.a, c.b] : [c.a]) if (!stated.has(k)) stated.set(k, c.said);
      }
      // A legend states every band at once and spec-v1844 reads none of it, which is right there and wrong
      // here: a legend is the clearest statement of where the turns are. Read its cutoffs back in.
      for (const m of prose.matchAll(/\b(-?\d[\d,]*(?:\.\d+)?)\s+or\s+(?:more|above|higher|greater|less|fewer|below|lower)\b/gi)) {
        const k = Number(m[1].replace(/,/g, ''));
        if (!stated.has(k)) stated.set(k, m[0].trim());
      }
    }
    if (obs.length < 4 || stated.size === 0) continue;
    obs.sort((a, b) => a.score - b.score);
    const shapes = new Set(obs.map((o) => o.shape));
    if (shapes.size < 2) continue;  // the field does not move the band: nothing to place a cutoff against
    series += 1;

    // Where the band really turns: between two neighbouring figures whose sentence shape differs. A spread
    // of values finds the turn inside a wide bracket -- "somewhere between 6 and 8" -- which is no use for
    // placing a cutoff, so each bracket is then BISECTED on the field until the two figures either side of
    // the turn are as close as the field can make them. Without this the finder's first run reported three
    // rows and all three were its own step size: a cutoff of 6 against a turn it had only located to (6, 8].
    const at = (v) => {
      const r = run(e, { ...ex, [f.dom]: String(v) });
      if (!r) return null;
      const score = scoreOf(r);
      const prose = proseOf(r);
      return score === null || !prose || UNREADABLE.test(prose) ? null
        : { v, score: printed(prose, score), shape: shapeOf(prose), prose };
    };
    // Bisection stops at two decimals: that is the finest value a reader can type into a number box, and a
    // turn located between 30.000092 mm and 30 mm is a turn nobody can stand either side of. The finder's
    // second run reported one of those, and the row said more about the bisection than about the tool.
    const narrow = (a, b) => {
      for (let i = 0; i < 24 && b.v - a.v > 0.01 + 1e-9; i += 1) {
        const mid = at(Math.round(((a.v + b.v) / 2) * 100) / 100);
        if (mid && (mid.v <= a.v || mid.v >= b.v)) break;
        if (!mid) break;
        if (mid.shape === a.shape) a = mid; else b = mid;
      }
      return [a, b];
    };
    const intervals = [];
    for (let i = 1; i < obs.length; i += 1) {
      if (obs[i].shape === obs[i - 1].shape) continue;
      const [a, b] = narrow(obs[i - 1], obs[i]);
      intervals.push([a.score, b.score, a.prose, b.prose]);
    }
    turns += intervals.length;
    if (!intervals.length) continue;

    // One turn at a time, explained by the cutoff nearest it.
    //
    // Asking it the other way round -- for each stated cutoff, is there a turn there -- reports every cutoff
    // the prose names about some other band or some other quantity, because none of them sits at a turn in
    // THIS figure. A turn is the thing that needs explaining, and the cutoff nearest it is the explanation;
    // if that nearest cutoff is not inside the bracket the turn was narrowed to, the wording and the code
    // disagree about where the band changes.
    //
    // The tolerance is one whole step, and only where the figure is a whole number: that is where an
    // off-by-one can hide (a `<` for a `<=`, a 7 written 6) and where "one step away" means anything. On a
    // continuous figure the bracket itself is the test, since the two sides are a hundredth of an input
    // apart, and a cutoff further away than that is about another band.
    const whole = obs.every((o) => Number.isInteger(o.score));
    const tol = whole ? 1 : 0;
    for (const [lo, hi, aProse, bProse] of intervals) {
      const [a, b] = [Math.min(lo, hi), Math.max(lo, hi)];
      // The plainest form of the same disagreement, and the one that needs no cutoff at all: the band turns
      // and the figure printed either side of the turn is the SAME number. Whatever the wording says, the
      // reader is shown one figure given two different readings, so the figure they are reading cannot be
      // the one the band was decided from. This is the rule that holds the spec-v1845 fixes in place: both
      // of them printed one figure on both sides of their edge before the fix.
      if (a === b) {
        const key = `${id}:${f.dom}:same-figure`;
        if (JUDGED[key]) { judgedSeen.add(key); if (ALL) console.log(`JUDGED\t${id}\t${f.dom}\tsame figure\t${JUDGED[key]}`); continue; }
        rows.push({ id, dom: f.dom, said: `the same figure ${a} on both sides of the turn`, c: a, iv: [lo, hi, aProse, bProse] });
        continue;
      }
      let near = null;
      for (const [c, said] of stated) {
        const d = c >= a && c <= b ? 0 : Math.min(Math.abs(c - a), Math.abs(c - b));
        if (near === null || d < near.d) near = { c, said, d };
      }
      if (!near || near.d === 0 || near.d > tol) continue;
      const key = `${id}:${f.dom}:${near.c}`;
      if (JUDGED[key]) { judgedSeen.add(key); if (ALL) console.log(`JUDGED\t${id}\t${f.dom}\t${near.said}\t${JUDGED[key]}`); continue; }
      rows.push({ id, dom: f.dom, said: near.said, c: near.c, iv: [lo, hi, aProse, bProse] });
    }
  }
}

console.log(`\nprobe-band-edge: ${series} field series with a band that moves, ${turns} turns read, ${rows.length} stated cutoff(s) not at the turn.\n`);
for (const r of rows) {
  console.log(`${r.id}\t${r.dom}\tstates "${r.said}"`);
  console.log(`  turns between ${r.iv[0]} and ${r.iv[1]}`);
  console.log(`    at ${r.iv[0]}: ${r.iv[2]}`);
  console.log(`    at ${r.iv[1]}: ${r.iv[3]}\n`);
}
for (const key of Object.keys(JUDGED)) {
  if (!judgedSeen.has(key)) console.log(`STALE-LEDGER\t${key}\tjudged, and the finder no longer reaches it`);
}
