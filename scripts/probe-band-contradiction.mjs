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

// A number as these sentences write one, including a negative written with a true minus sign: a WHO z-score
// cutoff of "-5" is printed with U+2212, and reading it as +5 is how spec-v1847 found itself holding a z of
// -11.63 against "or above +5" (and would have missed a contradiction at any negative cutoff).
// A number as these sentences write one: -2.16, 1,200, 4.2, 96. Not a year inside a citation and not an
// ordinal suffix, both of which are dropped by the claim shapes below rather than here.
const NUM = String.raw`[-−]?\d{1,3}(?:,\d{3})+(?:\.\d+)?|[-−]?\d+(?:\.\d+)?`;
const toNum = (s) => Number(String(s).replace(/,/g, '').replace(/\u2212/g, '-'));

// A trailing unit or clause end, so "under 4712(b)" (a statute) and "code 3: a pocket" are not read as
// cutoffs: a cutoff is a bare quantity, not a number glued to a letter or an opening bracket.
const TAIL = String.raw`(?!\d|[.,]\d|\s*[(\[]|[a-zA-Z])`;
// Counting nouns that make "over N" mean "across N", not "greater than N": "12 steps over 339 minutes",
// "over 6 discharges", "0.5 mg over 30 seconds". A real cutoff in time says "more than"/"at least".
const ACROSS = String.raw`(?!\s*(?:seconds?|minutes?|hours?|days?|weeks?|months?|discharges?|doses?|steps?|visits?|admissions?|patients?|records?|claims?|lines?|items?|opportunities|actions|observations|events?|samples?|units?|INRs?|readings?|values?|results?)\b)`;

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
const NOT_A_CUTOFF = /sensitivit|specificit|predictive value|likelihood ratio|area under|c-statistic|confidence interval|\bCI\b|cohort|derivation|validation|patients|study|trial|per cent of|percent of|% of|published|reported in|median|mean of|was\b|were\b|n\s*=|\bversus\b|\bvs\b|per year|annually|\bAUC\b|\bnot\b|\bno\b|\bnor\b|\bneither\b|nearest row|falls between|the label gives|the label does|rows? of the|\btable\b|both are shown|\btarget\b|cut ?point|\bif given\b|\bwould\b|\bunless\b|\beach\b|\bper\b|\bwhen\b|\bonce\b|\bif\b|asks for|\brequires\b|the rule|stratum of|reaches the|would reach|change of|\bchange\b|smallest|meaningful|\bscored\b|\bgraded\b|\brated\b|\bcoded\b|\bsurfaces?\b|\bsites?\b/i;

// Guards that belong to the SENTENCE, not the clause.
//
// An enumeration of the rows or bands a value fell between puts its quantities in brackets, so the clause
// around one of them is the bracket and carries none of the words that make it an enumeration: "11.9 mg a
// day falls between rows of the Brixadi label's table (6 mg or less, 8 to 10, 12 to 16, 18 to 24 mg)".
// spec-v1847's first run read four of those as cutoffs the figure had missed, which is exactly backwards --
// the sentence is saying none of them applies. A REQUIREMENT reads the same way across a clause boundary:
// "the definition is not met: ... the rule asks for more than 2" states what the rule wants, not what this
// figure did. Negation stays a clause rule: "MRC sum 48/60: at or above 48 -- ICU-acquired weakness is not
// met" negates the conclusion, not the comparison, and the comparison there is exactly what to check.
const NOT_ABOUT_THIS_VALUE = /nearest row|falls between|the label gives|the label does|rows? of the|\btable\b|both are shown|asks for|\brequires\b|label's row|the row for/i;

// The clause a match sits in: a cutoff is qualified by the words beside it, not by a sentence two clauses
// away, and "(negative predictive value about 96%)" must not disqualify the "below 4.2" in front of it.
const CLAUSE = /[.;:()\[\]]|--|\u2014|\u2013\s/;
function clauseSpan(text, at, len) {
  let lo = 0, hi = text.length;
  for (const m of text.matchAll(new RegExp(CLAUSE, 'g'))) {
    if (m.index + m[0].length <= at) lo = m.index + m[0].length;
    else if (m.index >= at + len) { hi = m.index; break; }
  }
  return { lo, hi, text: text.slice(lo, hi) };
}
const clauseAround = (text, at, len) => clauseSpan(text, at, len).text;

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
      if (NOT_ABOUT_THIS_VALUE.test(text)) continue;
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

// A cutoff counted in time, in people or in THINGS is not a cutoff on the figure the sentence reports. The
// unit may sit a word or two behind the number -- "more than 2 consecutive calendar days" -- so a couple of
// words are stepped over to find it (spec-v1847).
// "predicts survival under 3 weeks" and "burden over 2 drug(s)" are statements about something else that
// happen to sit in the same sentence as the score, and both were in the second draft's rows. A cutoff in a
// unit of MEASURE stays, because a reported figure often is one -- a salicylate over 100 mg/dL, a platelet
// count above 50,000/mm3 -- and dropping those would have cost the finder most of its reach.
const DIMENSION = /^\s*(?:[a-z]+\s+){0,2}(?:seconds?|minutes?|hours?|days?|weeks?|months?|years?|drugs?|drug\(s\)|beats?|breaths?|discharges?|members?|sextants?|capsules?|tablets?|doses?|bags?|episodes?|times?|surfaces?|sites?|teeth|items?|visits?|admissions?|steps?|records?|claims?|lines?|patients?|children|infants?)\b/i;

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

// spec-v1847: the figure a sentence is about is not always one of those nine keys.
//
// A page prints the figures its library reports -- a urine output in mL/kg/h, a predicted mortality, a daily
// dose -- and the band beside them names a cutoff in the same unit. 23 of those figure/cutoff pairs sit
// within 2% of each other at the worked examples alone, and none was being read, because `scoreOf` stops at
// the first of its own key names. So the subject of a sentence is the reported figure it prints EARLIEST:
// these sentences lead with the figure they are about ("Urine output 0.4 mL/kg/h over 6 hours: oliguria").
// A key whose name says it holds the cutoff rather than the reading is not a subject -- comparing a threshold
// with itself is not a claim about anyone's value.
const CUTOFF_KEY = /threshold|cutoff|cutpoint|limit|target|min|max/i;

// The figure a PARTICULAR claim is about: the reported figure written nearest before it, in its own clause.
//
// One sentence can carry two figures and two lines -- "WBC 14,400 cells/uL is below the 15,000 threshold and
// creatinine 1.2 mg/dL is below 1.5" -- and reading the sentence's first figure against both of its claims
// reported 161 rows, every one of them the creatinine's line held against the white cell count. Each clause
// says which figure it is about by putting it in front of its line, which is how anyone reads it.
//
// A key whose NAME says it holds a cutoff rather than a reading is not a subject: comparing a threshold with
// itself is not a claim about anyone's value.
function subjectFor(r, sentence, claim) {
  const masked = claimsIn(sentence).masked;
  const at = sentence.indexOf(claim.said);
  if (at < 0) return null;
  const figures = [];
  for (const [k, v] of Object.entries(r || {})) {
    if (typeof v !== 'number' || !Number.isFinite(v) || CUTOFF_KEY.test(k)) continue;
    if (ORDINAL_KEY.test(k)) continue;
    figures.push(v);
  }
  // The LAST number written before the line, and it has to be one of the tool's own figures.
  //
  // Three drafts got here. Taking the sentence's primary score read the creatinine's line against the white
  // cell count ("WBC 14,400 cells/uL is below the 15,000 threshold and creatinine 1.2 mg/dL is below 1.5").
  // Taking the nearest figure inside the claim's own clause lost the canonical shape, where a colon stands
  // between the figure and its line ("Forns index 1.22: below 4.2"). Falling back to the only figure in the
  // sentence read a line belonging to a number the result object does not carry ("Kinetic eGFR 47.22 mL/min;
  // the baseline estimate was 100 (60 or more)" -- the 60 is the BASELINE's band).
  //
  // What every one of those sentences has in common is word order: whatever a line is about is written
  // immediately before it. So the subject is the last number there is before the line, and when that number
  // is not a figure the tool reported, the claim is about something this finder cannot see and is skipped.
  // A number inside a bracket the line is not itself inside is a breakdown, not the subject: "Surgical Risk
  // Scale 10 (CEPOD 1 + ASA 4 + BUPA 5): a score of 8 or more is a common high-risk threshold" would
  // otherwise hold the score's line against the last term of its own sum.
  const inBrackets = bracketDepth(masked, at) > 0;
  let last = null;
  for (const m of masked.matchAll(new RegExp(NUM, 'g'))) {
    if (m.index >= at) break;
    if (!inBrackets && bracketDepth(masked, m.index) > 0) continue;
    last = { at: m.index, printed: toNum(m[0]), tail: masked.slice(m.index + m[0].length, m.index + m[0].length + 12) };
  }
  if (!last) return null;
  // A line carrying a unit is about a figure printed in that unit. "Highest BPE code 3: a pocket of 3.5 to
  // 5.5 mm" names a depth, and the 3 before it is a code; the sentence says so by not putting mm after it.
  // The line's unit may be written inside it ("between 2.9 and 3.4 g/dL") or straight after it ("more than 6
  // mm deep"); either way the figure it is about is printed in that unit.
  const unit = UNIT_IN_CLAIM.exec(claim.said) || UNIT_IN_CLAIM.exec(sentence.slice(at + claim.said.length, at + claim.said.length + 10));
  if (unit && !new RegExp(`^\\W*${unit[0]}\\b`, 'i').test(last.tail)) return null;
  // spec-v1861: and a fourth draft. When the number written before the line is the line's OWN threshold, it
  // is the cutoff restated in the clause before, not the subject: "the single-dose alternative is for adults
  // weighing 50 kg or more. Under 50 kg its course is 15 mg/kg" says 50 twice and reports no weight of its
  // own, so there is nothing here to hold the line against. Reached by the branch drive, which answers in
  // sentences the worked example never prints.
  const quoted = new RegExp(`(?<![\\d.,])${claim.a}(?![\\d.,])[^.;]{0,14}?\\bor (?:more|less|above|below|over|under)\\b`);
  if (sameFigure(last.printed, claim.a) && quoted.test(sentence.slice(0, at))) return null;
  // spec-v1861: and a new subject between the figure and the line takes the line with it. "one 400 mg
  // injection, with oral aripiprazole 10 to 20 mg" quotes the label's ORAL dose, a quantity this tool never
  // computes, and the 400 before it is the injection. A preposition and a noun phrase is the tell.
  if (/\b(?:with|plus|against|versus|alongside)\b[^,;:]*$/i.test(sentence.slice(last.at, at))) return null;
  const shown = figures.find((v) => sameFigure(v, last.printed));
  return shown === undefined ? null : { at: last.at, v: shown, printed: last.printed };
}

// A figure whose own name says it is an ordinal -- a grade, a code, a stage -- is not a length, so a range in
// millimetres is not a line it crossed but the DEFINITION of the ordinal it already is: "Ellman grade 3, type
// A: a partial-thickness articular-side tear more than 6 mm deep".
// A figure whose own name says it is an ordinal is never the subject of an arithmetic line. These sentences
// compare an ordinal by NAME ("Ellman grade 3, type A: a tear more than 6 mm deep", "Level 1 hypoglycemia
// (glucose 54 mg/dL): below 70, at or above 54") and the line beside it belongs to the measurement that put
// it in that grade, not to the grade's own number.
const ORDINAL_KEY = /grade|code|stage|class|type|level|band|category|rank/i;

// How many unclosed brackets stand before a position.
function bracketDepth(text, at) {
  let d = 0;
  for (let i = 0; i < at; i += 1) {
    if (text[i] === '(' || text[i] === '[') d += 1;
    else if ((text[i] === ')' || text[i] === ']') && d > 0) d -= 1;
  }
  return d;
}
const UNIT_IN_CLAIM = /\b(?:mg|mcg|ng|g|kg|mL|L|cm|mm|mmol|mEq|IU|units?|points?)\b/i;

// A figure of 1.22 printed as "1.22" or "1.2" is the same figure: a tool is allowed to round what it shows,
// and the rounded display is checked as well as the figure itself.
const sameFigure = (v, n) => [v, Math.round(v * 100) / 100, Math.round(v * 10) / 10, Math.round(v)].some((x) => x === n);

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
    const prose = proseOf(r);
    const parsed = prose.map((s) => ({ s, ...claimsIn(s) }));
    const cuts = [];
    for (const { s, claims } of parsed) {
      for (const c of claims) {
        cuts.push(c.a);
        if (c.op === 'in') cuts.push(c.b);
        const subject = subjectFor(r, s, c);
        if (!subject) continue;
        checked += 1;
        const vals = [subject.v, subject.printed];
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

  // spec-v1861: a band sentence is chosen by a branch, so the sweep is run again with each enum field moved
  // to each of its values. spec-v1860 crossed these two axes for the finders that read how a figure is
  // printed and found 14 figures in 13 libraries; this is the same cross for the sentence's own arithmetic.
  const branches = [['worked example', { ...ex }]];
  for (const f of e.fields) {
    if (f.kind !== 'enum' || !Array.isArray(f.values)) continue;
    for (const v of f.values) {
      if (String(ex[f.dom] ?? '') === String(v)) continue;
      branches.push([`${f.dom}=${v}`, { ...ex, [f.dom]: String(v) }]);
    }
  }
  for (const [where, cfg] of branches) {
    const cuts = look(cfg, where);
    for (const f of e.fields) {
      if (f.kind !== 'number') continue;
      for (const v of sweepValues(Number(cfg[f.dom]), cuts)) look({ ...cfg, [f.dom]: String(v) }, `${where}, ${f.dom}=${v}`);
    }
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
export { claimsIn, satisfied, scoreOf, subjectFor, printsScore };
