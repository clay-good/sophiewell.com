#!/usr/bin/env node
// spec-v1844: a band sentence whose own comparison no number the tool reported satisfies.
//
// Almost every tool answers in two halves that must agree: a figure it computed, and a sentence naming the
// cutoff that figure fell on -- "Forns index 1.22: below 4.2 -- significant fibrosis is ruled out",
// "salicylate of 110 mg/dL ... over 100 mg/dL". The sentence is written by hand, the figure is computed, and
// nothing has ever checked that the two say the same thing. When they disagree the reader is shown a
// contradiction in one line: a value of 4.3 under the words "below 4.2", or a score placed in the band on the
// wrong side of its own edge.
//
// The question this asks is deliberately narrow, so a flagged row is nearly always real: parse every
// comparison the answer's prose makes ("below X", "over X", "at least X", "between X and Y", "X-Y"), and flag
// one only when NO number the tool reported -- not in its result object, not in the inputs it was given, not
// elsewhere in the same prose -- satisfies it. A band that compares a quantity the tool never printed is not
// a contradiction, it is just unprovable here, and those are skipped rather than guessed at.
//
// Bands past the worked example are reached by sweeping: each numeric field is driven to a spread of
// multiples of its example value, and to each cutoff the tool's own prose names (and one step either side of
// it), which is where an off-by-one edge lives.
//
// Asserts nothing; prints a report. test/unit/band-contradiction.test.js gates it at zero.
//
//   node scripts/probe-band-contradiction.mjs
//   TOOLS=forns-index node scripts/probe-band-contradiction.mjs
//   node scripts/probe-band-contradiction.mjs --verbose     # every sentence parsed, with its claims

import { META } from '../lib/meta.js';
import { pathToFileURL } from 'node:url';
import { REGISTRY } from '../mcp/catalog.js';

const ONLY = process.env.TOOLS ? new Set(process.env.TOOLS.split(',')) : null;
const VERBOSE = process.argv.includes('--verbose');

// A number as these sentences write one: -2.16, 1,200, 4.2, 96. Not a year inside a citation and not an
// ordinal suffix, both of which are dropped by the claim shapes below rather than here.
const NUM = String.raw`-?\d{1,3}(?:,\d{3})+(?:\.\d+)?|-?\d+(?:\.\d+)?`;
const toNum = (s) => Number(String(s).replace(/,/g, ''));

// A trailing unit or clause end, so "under 4712(b)" (a statute) and "code 3: a pocket" are not read as
// cutoffs: a cutoff is a bare quantity, not a number glued to a letter or an opening bracket.
const TAIL = String.raw`(?!\d|[.,]\d|\s*[(\[]|[a-zA-Z])`;
// Counting nouns that make "over N" mean "across N", not "greater than N": "12 steps over 339 minutes",
// "over 6 discharges", "0.5 mg over 30 seconds". A real cutoff in time says "more than"/"at least".
const ACROSS = String.raw`(?!\s*(?:seconds?|minutes?|hours?|days?|weeks?|months?|discharges?|doses?|steps?|visits?|admissions?|patients?|records?|claims?|lines?|items?)\b)`;

// The comparison shapes. Each yields { op, a, b } where op says what a reported value must satisfy.
//
// Only the shapes that make a claim ABOUT THE VALUE REPORTED are here. "up to 1,200 mg/hour" and "no less
// than 4 hours" are instructions for giving a dose, not statements that a computed figure cleared a line, and
// both were in the first draft: they produced nothing but noise and are gone.
const CLAIMS = [
  // "between 2.9 and 3.4", "2.9 to 3.4 mg/dL"
  { re: new RegExp(String.raw`\bbetween\s+(${NUM})\s+and\s+(${NUM})${TAIL}`, 'gi'), op: 'in' },
  { re: new RegExp(String.raw`(?<!from\s)\b(${NUM})\s+(?:to|\u2013|-)\s+(${NUM})\s*(?:mg|mmol|g|mL|L|%|U|IU|kg|cm|mm|mcg|ng|points?)\b`, 'gi'), op: 'in' },
  { re: new RegExp(String.raw`(?<!at or )\b(?:below|under|less than|lower than|fewer than|<)\s+(${NUM})${TAIL}`, 'gi'), op: '<' },
  { re: new RegExp(String.raw`\b(?:at most|no more than|not more than|at or below|at or under|≤|<=)\s+(${NUM})${TAIL}`, 'gi'), op: '<=' },
  { re: new RegExp(String.raw`(?<!at or )\b(?:above|over|greater than|higher than|more than|>)\s+(${NUM})${TAIL}${ACROSS}`, 'gi'), op: '>' },
  { re: new RegExp(String.raw`\b(?:at least|at or above|at or over|≥|>=)\s+(${NUM})${TAIL}`, 'gi'), op: '>=' },
  // The same two lines written after the number, which is how a legend writes them: "11 or more severe",
  // "30 or above is moderate to severe". Reading these is what lets the legend rule below see a legend.
  { re: new RegExp(String.raw`\b(${NUM})\s+or\s+(?:more|above|higher|greater|over)\b`, 'gi'), op: '>=' },
  { re: new RegExp(String.raw`\b(${NUM})\s+or\s+(?:less|fewer|below|lower|under)\b`, 'gi'), op: '<=' },
];

// Words that make a number something other than a cutoff this answer fell on.
//
// Three kinds, and all three were found by reading the first run's 131 rows:
//  - the instrument's own performance, which is a fact about the study, not about this reader;
//  - a NEGATED comparison ("is not over 11.75%", "INR 2.1 is not yet below 2.0"), where the figure failing
//    the comparison is the whole point of the sentence;
//  - an enumeration of the rows or bands a value fell BETWEEN, where every quantity named is one the tool is
//    explicitly saying does not apply ("the nearest rows are 1,000 to 1,125 mg and 1,250 to 1,375 mg"), and
//    a target set beside a measurement that has not met it.
const NOT_A_CUTOFF = /sensitivit|specificit|predictive value|likelihood ratio|area under|c-statistic|confidence interval|\bCI\b|cohort|derivation|validation|patients|study|trial|per cent of|percent of|% of|published|reported in|median|mean of|was\b|were\b|n\s*=|\bversus\b|\bvs\b|per year|annually|\bAUC\b|\bnot\b|\bno\b|\bnor\b|\bneither\b|nearest row|falls between|the label gives|the label does|rows? of the|\btable\b|both are shown|\btarget\b|cut ?point|\bif given\b|\bwould\b|\bunless\b|\beach\b|\bper\b|\bwhen\b|\bonce\b|\bif\b|change of|\bchange\b|smallest|meaningful|\bscored\b|\bgraded\b|\brated\b|\bcoded\b|\bsurfaces?\b|\bsites?\b/i;

// The clause a match sits in: a cutoff is qualified by the words beside it, not by a sentence two clauses
// away, and "(negative predictive value about 96%)" must not disqualify the "below 4.2" in front of it.
const CLAUSE = /[.;:()\[\]]|--|\u2014|\u2013\s/;
function clauseAround(text, at, len) {
  let lo = 0, hi = text.length;
  for (const m of text.matchAll(new RegExp(CLAUSE, 'g'))) {
    if (m.index + m[0].length <= at) lo = m.index + m[0].length;
    else if (m.index >= at + len) { hi = m.index; break; }
  }
  return text.slice(lo, hi);
}

// The claims a sentence makes, and the sentence with every claim blanked out -- a claim's own cutoff must not
// be read back as a value that satisfies it, which would make every sentence agree with itself.
function claimsIn(text) {
  const out = [];
  let masked = text;
  for (const { re, op } of CLAIMS) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(text))) {
      masked = masked.slice(0, m.index) + ' '.repeat(m[0].length) + masked.slice(m.index + m[0].length);
      if (NOT_A_CUTOFF.test(clauseAround(text, m.index, m[0].length))) continue;
      if (DIMENSION.test(text.slice(m.index + m[0].length))) continue;
      out.push(op === 'in'
        ? { op, a: toNum(m[1]), b: toNum(m[2]), said: m[0].trim(), clause: clauseAround(text, m.index, m[0].length) }
        : { op, a: toNum(m[1]), said: m[0].trim(), clause: clauseAround(text, m.index, m[0].length) });
    }
  }
  // A clause naming more than one cutoff is the instrument's legend -- "below 7 mild, 7 to 10 moderate, 11 or
  // more severe" -- and a legend states every band, so one of them always disagrees with the figure. It is not
  // a claim about this reader's value; the band NAME beside the figure is, and that is not a number.
  const perClause = new Map();
  for (const c of out) perClause.set(c.clause, (perClause.get(c.clause) || 0) + 1);
  return { claims: out.filter((c) => perClause.get(c.clause) === 1), masked };
}

// A cutoff counted in time, in people or in THINGS is not a cutoff on the figure the sentence reports.
// "predicts survival under 3 weeks" and "burden over 2 drug(s)" are statements about something else that
// happen to sit in the same sentence as the score, and both were in the second draft's rows. A cutoff in a
// unit of MEASURE stays, because a reported figure often is one -- a salicylate over 100 mg/dL, a platelet
// count above 50,000/mm3 -- and dropping those would have cost the finder most of its reach.
const DIMENSION = /^\s*(?:seconds?|minutes?|hours?|days?|weeks?|months?|years?|drugs?|drug\(s\)|beats?|breaths?|discharges?|members?|sextants?|capsules?|tablets?|doses?|bags?|episodes?|times?|surfaces?|sites?|teeth|items?|visits?|admissions?|steps?|records?|claims?|lines?|patients?|children|infants?)\b/i;

const satisfied = (c, v) => {
  if (!Number.isFinite(v)) return false;
  if (c.op === 'in') return v >= Math.min(c.a, c.b) && v <= Math.max(c.a, c.b);
  if (c.op === '<') return v < c.a;
  if (c.op === '<=') return v <= c.a;
  if (c.op === '>') return v > c.a;
  return v >= c.a;
};

// The figure the sentence is ABOUT.
//
// The first draft asked whether ANY number the tool reported or was given satisfied the comparison, and that
// was too weak to find anything: in a tool with six inputs, some input nearly always sits below a cutoff by
// accident, so a contradicted band was masked by an unrelated field. The question that has an answer is
// narrower. These sentences are written in one shape -- a named figure, then the line it fell on
// ("Forns index 1.22: below 4.2", "ALBI score -2.16 -> grade 2") -- so the subject is the tool's own primary
// figure, and the sentence is read only when it actually prints that figure.
const SCORE_KEYS = ['score', 'value', 'total', 'points', 'index', 'result', 'ratio', 'percent', 'pct'];
function scoreOf(r) {
  for (const k of SCORE_KEYS) if (typeof r?.[k] === 'number' && Number.isFinite(r[k])) return r[k];
  return null;
}

// Is the figure written in this sentence? A score of 1.22 printed as "1.22" or "1.2" both count: the tool is
// allowed to round what it displays, and a rounded display is checked against the rounded figure too.
function printsScore(text, v) {
  const shown = new Set([String(v), String(Math.round(v * 10) / 10), String(Math.round(v)), String(Math.round(v * 100) / 100)]);
  for (const m of text.matchAll(new RegExp(NUM, 'g'))) if (shown.has(String(toNum(m[0])))) return toNum(m[0]);
  return null;
}

// The answer's prose: the sentences a reader sees above the explanation. `note` is the standing explanation of
// the instrument, not a statement about this reader's value, so it is read for numbers but never for claims.
const PROSE_KEYS = ['band', 'recommendation', 'summary', 'line', 'text', 'criteriaText', 'limbsText', 'verdict', 'result', 'answer', 'status'];
function proseOf(r) {
  const parts = [];
  for (const k of PROSE_KEYS) if (typeof r?.[k] === 'string') parts.push(r[k]);
  return parts;
}

const run = (e, inputs) => {
  try {
    const r = e.compute(e.toArgs(inputs));
    return r == null || r.valid === false || r.applicable === false ? null : r;
  } catch { return null; }
};

// The values each numeric field is driven to: the example, multiples of it, and every cutoff the tool's own
// prose named at the example (with one step either side, which is where an edge is written wrong).
function sweepValues(x, cuts) {
  const out = new Set();
  if (Number.isFinite(x)) for (const k of [0.25, 0.5, 0.8, 1.2, 2, 4]) out.add(Math.round(x * k * 1000) / 1000);
  for (const c of cuts) for (const d of [0, -0.1, 0.1, -1, 1]) {
    const v = Math.round((c + d) * 1000) / 1000;
    if (v > 0 || c <= 0) out.add(v);
  }
  return [...out].filter((v) => Number.isFinite(v)).slice(0, 40);
}

// The sweep runs only when this file is the program: test/unit/band-contradiction.test.js imports the parser
// to drive the sentence shapes that taught it what is NOT a cutoff, and importing must not sweep the catalog.
const rows = [];
let checked = 0;
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) sweep();

function sweep() {
for (const [id, e] of REGISTRY) {
  if (ONLY && !ONLY.has(id)) continue;
  const ex = META[id]?.example?.fields;
  if (!ex || !e.fields) continue;
  const base = run(e, { ...ex });
  if (!base) continue;

  const seen = new Set();
  const look = (inputs, where) => {
    const r = run(e, inputs);
    if (!r) return [];
    const score = scoreOf(r);
    const prose = proseOf(r);
    const parsed = prose.map((s) => ({ s, ...claimsIn(s) }));
    const cuts = [];
    for (const { s, claims, masked } of parsed) {
      const shown = score === null ? null : printsScore(masked, score);
      for (const c of claims) {
        cuts.push(c.a);
        if (c.op === 'in') cuts.push(c.b);
        if (shown === null) continue;
        checked += 1;
        const vals = [score, shown];
        if (VERBOSE) console.log(`  ${id} [${where}] "${c.said}" vs ${vals.join(', ')}`);
        if (vals.some((v) => satisfied(c, v))) continue;
        const key = `${id}|${c.said}|${s}`;
        if (seen.has(key)) continue;
        seen.add(key);
        rows.push({ id, said: c.said, sentence: s, where, vals });
      }
    }
    return cuts;
  };

  const cuts = look({ ...ex }, 'worked example');
  for (const f of e.fields) {
    if (f.kind !== 'number') continue;
    for (const v of sweepValues(Number(ex[f.dom]), cuts)) look({ ...ex, [f.dom]: String(v) }, `${f.dom}=${v}`);
  }
}

console.log(`\nprobe-band-contradiction: ${checked} comparisons read, ${rows.length} contradicted.\n`);
for (const r of rows) {
  console.log(`${r.id}  [${r.where}]`);
  console.log(`  said:     ${r.said}`);
  console.log(`  sentence: ${r.sentence}`);
  console.log(`  reported: ${r.vals.join(', ')}\n`);
}
}
export { claimsIn, satisfied, scoreOf, printsScore };
