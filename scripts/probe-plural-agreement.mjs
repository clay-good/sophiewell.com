#!/usr/bin/env node
// spec-v1853: a count of exactly one printed with the plural noun beside it.
//
//   "Fever 1 days + 4/5 principal features"
//   "At 1 months this is outside the 16 to 30 month range the instrument was validated in"
//   "aPTT 1 seconds (row under 50): bolus 1,000 units"
//   "Mean 1 minutes. The 90th percentile is ..."
//   "Expected bladder capacity 90 mL for age 1 years"
//
// A generated sentence carries the plural because the plural is the common case, and nobody reads the
// answer at a count of one. 87 answers across 81 calculators said it. The catalog is not undecided about
// this: 309 libraries write the agreement by hand, inline, as `${n} day${n === 1 ? '' : 's'}`. These are the
// sentences that forgot, and `glucose-supply-quantity-check` forgot and remembered in the same line -- "so 1
// strips is 1 unit".
//
// What counts, and what the finder was wrong about twice. A literal 1, a space, then a plural count noun
// from the list below. The list is count nouns only: a mass noun takes no plural ("1 mg", "1 mL"), so it has
// nothing to disagree about.
//
// Two fences, each because the draft without it reported rows that are not defects:
//
//  1. The 1 must not be the tail of a larger figure or a label. "At 22+1 weeks" is a gestational age, and
//     "the day-1 tablets" are the tablets of day 1 -- both correct, both reported until the 1 was required to
//     stand alone (nothing of `+ - / . ,` or a letter in front of it).
//
//  2. The other direction was measured and is clean: a count of 2 or more with the singular noun, over the
//     same 66,061 answers, is not said anywhere. Only the plural-at-one direction is reported, so a sentence
//     that writes "every 2 week" would go unreported here. Nothing in the catalog writes one.
//
// The same question is asked of a rank: a number with "th" stuck on it where English wants "st", "nd" or
// "rd". One library built its own ordinals that way, in the same sentence as one of the plurals above.
//
// Two rows are judged below: a scale legend where the 1 is the score and not a count, and a sentence where
// the word is a verb.
//
// Asserts nothing; prints a report. test/unit/finder-ledgers.test.js gates it at zero.
//
//   node scripts/probe-plural-agreement.mjs
//   TOOLS=kawasaki-criteria node scripts/probe-plural-agreement.mjs
//   node scripts/probe-plural-agreement.mjs --all     # the judged rows too, with their reasons

import { META } from '../lib/meta.js';
import { REGISTRY } from '../mcp/catalog.js';

const ONLY = process.env.TOOLS ? new Set(process.env.TOOLS.split(',')) : null;
const ALL = process.argv.includes('--all');

// Plurals a sentence writes beside a 1 on purpose, each read.
const JUDGED = {
  'gerontonet-adr-risk|1 points': 'Not one count: the GerontoNet item for five drugs scores 0 or 1 depending on which reading the reader takes, and the sentence gives both -- "5 drugs: 0 or 1 points" is the plural of a pair, which the library already decides for the single-score case beside it.',
  'sandvik-incontinence|1 drops': 'Not a count: the Sandvik index prints its own answer options, and "amount of leakage (1 drops, 2 small splashes, 3 more)" is the scale, where 1 is the score and "drops" is what that score means.',
  'mra-potassium-dose-check|1 steps': 'Not a count: "the Inspra label\'s Table 1 steps 50 mg once daily down to 25 mg" names Table 1 and uses "steps" as a verb, so the 1 and the word beside it are not a quantity at all.',
};

// Count nouns the catalog measures things in. A mass noun ("mg", "mL") has no plural to disagree with.
const NOUNS = ['day', 'hour', 'week', 'month', 'year', 'minute', 'second', 'bag', 'vial', 'tablet',
  'capsule', 'dose', 'point', 'item', 'visit', 'event', 'cycle', 'session', 'breath', 'step', 'refill',
  'pill', 'syringe', 'ampule', 'criterion', 'reading', 'sample', 'record', 'row', 'entry', 'claim', 'line',
  'page', 'form', 'question', 'test', 'scan', 'film', 'tooth', 'site', 'lesion', 'node', 'limb', 'digit',
  'finger', 'toe', 'eye', 'ear', 'lead', 'beat', 'stool', 'episode', 'attempt', 'trial', 'course',
  'injection', 'infusion', 'puff', 'drop', 'spray', 'patch', 'strip', 'box', 'pack', 'carton', 'bottle',
  'tube', 'kit', 'set', 'lancet', 'time', 'member', 'isolate', 'package', 'unit', 'result', 'administration', 'fill', 'container', 'vaccination'];

// A 1 that stands on its own, then a plural count noun. Nothing of `+ - / . ,` or a letter may come first:
// "22+1 weeks" and "the day-1 tablets" are both correct and were both reported before this fence.
const SAID = new RegExp(String.raw`(?<![\d.,+\-\/A-Za-z])1 (${NOUNS.join('|')})s\b`, 'g');

// The same agreement, on a rank instead of a count: a number with "th" stuck on it, where English wants
// "st", "nd" or "rd". `turnaround-time-percentile` built its rank that way and said "the 1th of 1 time".
const RANK = /(?<![\d.,])(\d+)th\b/g;
function wrongSuffix(n) {
  const t = n % 100;
  if (t >= 11 && t <= 13) return false;
  return (n % 10) === 1 || (n % 10) === 2 || (n % 10) === 3;
}

// The counts a field is driven to. 0 to 13 and a few further values, because the count a sentence prints is
// often NOT the count entered: `robinson-crl-dating` turns a crown-rump length of 10 mm into "7 weeks 1
// days", and a seven-value drive never reached it (spec-v1855).
const DRIVE = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 1.5, 15, 20, 25, 29, 30, 31, 50, 60, 100];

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

  // The worked example, then each enum value, then each numeric field at the counts a sentence can disagree
  // about: one, and the values either side of it.
  // spec-v1860: and the count of one again IN EVERY BRANCH. spec-v1856 widened the values a field is driven
  // to and spec-v1858 widened the branch the question is asked in, but separately, so a number was only ever
  // driven inside the worked example's configuration -- and a sentence only one branch prints was never asked
  // to print a count of one. The cross drive keeps the counts a sentence disagrees about most -- one, and two to read it against, which is all this question needs.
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
    for (const value of DRIVE) inputs.push({ ...example, [field.dom]: String(value) });
    for (const branch of branches.slice(1)) {
      for (const value of [1, 2]) inputs.push({ ...branch, [field.dom]: String(value) });
    }
  }

  for (const input of inputs) {
    let out;
    try { out = entry.compute(entry.toArgs(input)); } catch { continue; }
    if (!out || out.valid === false) continue;
    answersRead += 1;
    for (const said of strings(out)) {
      for (const match of said.matchAll(RANK)) {
        if (!wrongSuffix(Number(match[1]))) continue;
        const key = `${id}|${match[1]}th`;
        if (JUDGED[key]) { judgedSeen.add(key); if (!ALL) continue; }
        if (!rows.has(key)) rows.set(key, said.slice(Math.max(0, match.index - 60), match.index + 70));
      }
      for (const match of said.matchAll(SAID)) {
        const key = `${id}|1 ${match[1]}s`;
        if (JUDGED[key]) { judgedSeen.add(key); if (!ALL) continue; }
        if (!rows.has(key)) {
          rows.set(key, said.slice(Math.max(0, match.index - 60), match.index + 70));
        }
      }
    }
  }
}

const stale = Object.keys(JUDGED).filter((k) => !judgedSeen.has(k) && (!ONLY || ONLY.has(k.split('|')[0])));

for (const [key, said] of rows) {
  const [id, figure] = key.split('|');
  if (JUDGED[key]) console.log(`JUDGED\t${id}\t${figure}\t${JUDGED[key]}`);
  else console.log(`${id}\t${figure}\t...${said}...`);
}
if (stale.length) {
  console.log(`STALE-LEDGER: ${stale.length} judged row(s) this run no longer reaches: ${stale.join(', ')}.`);
  console.log('A reason cannot outlive what it describes -- re-read the sentence and remove the row.');
}

const found = [...rows.keys()].filter((k) => !JUDGED[k]);
console.log(`\nprobe-plural-agreement: ${answersRead} answer(s) across ${toolsRead} calculator(s) read, `
  + `${found.length} figure(s) that do not agree with the word beside them.`);
