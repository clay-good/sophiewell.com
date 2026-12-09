#!/usr/bin/env node
// spec-v1887: an APPENDED conditional clause -- `+ (cond ? ' ...' : '')` -- on a sentence a reader reads.
// It is additive disclosure: the sentence reads one way, and when the condition fires it gains a clause
// saying what the figures do not cover, or which cutoff is disputed. Twenty-odd of these were added in
// spec-v1879 through spec-v1886.
//
// The clause renders ONLY when the condition fires, and a worked example is clean by construction, so the
// published example never shows one. That makes every format and example gate blind to it: its wording, its
// plurals and its interpolations are unverified until a test drives the condition. docs/spec-v1871.md found
// exactly that -- a clause of mine that had never rendered in any test.
//
// This reports a clause whose wording no unit test contains. It does NOT say the clause is wrong or
// unreachable: docs/spec-v1876.md's reading applies, a correct-but-unasserted branch. Each row is judged by
// driving it. The ledger below records what driving found.
//
//   node scripts/probe-clause-no-test-renders.mjs
//
// This finder does NOT attribute a clause to a field. An earlier draft read a window after each `band:` and
// mis-attributed twice -- billing-v79.js's clause is on `verdict` and scoring-v4.js's is on `text`, both
// read as band clauses -- because a fixed window runs past the end of the expression it meant to read. The
// claim that a clause's wording is rendered by no test is true whichever sentence carries it, so the field
// is not part of the claim.
import { readdirSync, readFileSync } from 'node:fs';

const libs = readdirSync('lib').filter((f) => f.endsWith('.js'));
// spec-v1888: scripts/grep-check.mjs forbids a literal em-dash or en-dash in source, so a test that pins a
// clause containing one has to write it as a \uXXXX escape -- and a literal substring search would never
// match it. Decoding the escapes in the test corpus is what makes the two ends comparable; without it this
// finder reports a clause that IS pinned, which is a false finding and the worst kind for a gate to make.
const tests = readdirSync('test/unit').filter((f) => f.endsWith('.js'))
  .map((f) => readFileSync(`test/unit/${f}`, 'utf8')).join('\n')
  .replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));

// An interpolation splits a clause into static runs; the longest is what a test would contain verbatim.
const longestRun = (clause) => clause
  .split(/\$\{[^}]*\}/)
  .map((x) => x.replace(/^[\s,;.]+|[\s,;.]+$/g, ''))
  .filter((x) => (x.match(/ /g) || []).length >= 3)
  .sort((a, b) => b.length - a.length)[0] || '';

const rows = [];
let clauses = 0;
for (const f of libs) {
  const src = readFileSync(`lib/${f}`, 'utf8');
  for (const m of src.matchAll(/\+\s*\(([^?]{1,120}?)\?\s*(`[^`]*`|'[^']*')\s*:\s*''\s*\)/g)) {
    const run = longestRun(m[2].slice(1, -1));
    if (run.length < 14) continue;
    clauses += 1;
    const phrase = run.slice(0, 45);
    if (tests.includes(phrase)) continue;
    rows.push({ file: f, when: m[1].trim().replace(/\s+/g, ' ').slice(0, 34), phrase });
  }
}

// spec-v1888: EMPTY, because all seven rows were driven and all seven are now PINNED by unit tests -- so
// the finder no longer reports them and there is nothing left for a ledger to vouch for. That is the end
// state this gate is for (docs/spec-v1794.md says the same of the declared-cap finder). A row added here
// later must say what DRIVING it found, never what reading it suggested.
//
// Driving taught three things worth keeping:
//   - `band` is not the only sentence a reader reads. These seven clauses live on `band`, `text`, `verdict`
//     and `missingNote`, and two are inside a REFUSAL message rather than an answer.
//   - Blanking a field is not omitting it: an optional enum refuses '' and accepts an absent key.
//   - A clause can need a COMBINATION no single-field sweep produces -- a score of exactly 45, four
//     criteria measured and not met with the fifth unassessed, one settings pair entered and the other not.
const JUDGED = new Map([]);

console.log(`appended clauses with prose a test could match: ${clauses}`);
console.log(`whose wording no unit test contains: ${rows.length}`);

// A ledger entry the finder no longer reaches is stale -- the clause was pinned, reworded or removed, and
// the reason left behind would otherwise go on vouching for something that is not there.
for (const file of JUDGED.keys()) {
  if (!rows.some((r) => r.file === file)) console.log(`STALE-LEDGER\t${file}\tno longer reported`);
}

for (const r of rows) {
  const why = JUDGED.get(r.file);
  if (why) console.log(`JUDGED\t${r.file}\twhen ${r.when}\t${why}`);
  else console.log(`  ${r.file}\twhen ${r.when}\t"${r.phrase}"`);
}

const unjudged = rows.filter((r) => !JUDGED.has(r.file));
console.log(`unjudged: ${unjudged.length}`);
process.exit(unjudged.length ? 1 : 0);
