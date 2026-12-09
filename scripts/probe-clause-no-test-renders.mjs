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
const tests = readdirSync('test/unit').filter((f) => f.endsWith('.js'))
  .map((f) => readFileSync(`test/unit/${f}`, 'utf8')).join('\n');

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

// Judged by driving each one (spec-v1887). A row is judged by DRIVING it, never by reading it.
//
// Four rows left this ledger the right way: awol-v777.js, vod-sos-v907.js, scoring-v4.js (morseFalls) and
// diabetes-diagnosis-v841.js are now PINNED by unit tests, so the finder stops reporting them and the ledger
// stops needing to vouch for them. What is left is OPEN -- which says this finder has not reached the
// clause, NOT that the clause is unreachable. Each needs a combination of inputs that single-field variation
// does not produce, and two of the three are not on `band` at all.
const JUDGED = new Map([
  ['billing-v79.js', 'OPEN: the clause is on `verdict`, and needs an MUE case where the units are already '
    + 'split across lines. Not reached by varying one field of the worked example; not shown unreachable.'],
  ['masld-criteria-v837.js', 'OPEN: needs no metabolic criterion met AND at least one left unassessed, which '
    + 'is a combination, not a single field. Not shown unreachable.'],
  ['nhsn-vae-v876.js', 'OPEN: needs an absent route item while the rest still qualify. Not reached by '
    + 'single-field variation; not shown unreachable.'],
]);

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
