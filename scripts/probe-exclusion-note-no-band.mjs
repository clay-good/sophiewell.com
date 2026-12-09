#!/usr/bin/env node
// spec-v1883: every module whose note reports rows dropped from its own answer, checked against its band.
//
// docs/spec-v1882.md built the runtime probe for this: blank and zero each quantity of a worked example and
// report an answer whose notes name an exclusion where its band does not. It found four defects at once, and
// it has a hard limit -- it can only see the 47 examples whose input is a pasted list. The file readers, the
// measures, the screens and the clocks are all out of its reach, and docs/spec-v1867.md to docs/spec-v1874.md
// say the file readers are where the richest defects live.
//
// So this is the static half, and it reaches every module. It reads lib/ for a note that REPORTS a dropped
// row -- one that counts something, so it interpolates -- and checks whether the band of the same module
// either carries the exclusion in the house wording or names the thing the note counts.
//
// A static scan is approximate twice over, and both showed up at once when it was written:
//   - it must read the WHOLE band expression. Reading one line called three bands fixed the day before
//     unfixed, because their new clause sits on the next line.
//   - a note that does not interpolate explains a RULE ("Children's hospitals are expressly left out of the
//     exclusion") and is not a dropped row at all. Fifteen of the first 27 rows were that.
// It also points at a module rather than a line: in `stopp-start-v3` it flagged the `conditional` note while
// the understated count came from `unchecked`, two lists in one function. Drive the module before fixing it.
//
// Asserts nothing; prints a report. `test/unit/finder-ledgers.test.js` holds the count at zero.
//
//   node scripts/probe-exclusion-note-no-band.mjs
//   node scripts/probe-exclusion-note-no-band.mjs --all

import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const ALL = process.argv.includes('--all');

// A judged row names a band that is right to say nothing, with the reason.
const JUDGED = {
  // A standing caveat, not an exclusion this answer made: it lists the cost categories the tool does not ask
  // for, and it is in EVERY answer, including the worked example's. The figure is of what was entered, which
  // is what the tool is for, and the note says plainly that a cost left out lowers the result.
  'cost-of-dispensing-v1638.js|missing': 'a standing scope caveat present in every answer, not a dropped row',
  // "N of M claims priced against NADAC" states the exclusion in the count itself, and the no-priced branch
  // says it outright ("None of the 2 claims could be priced"). Unlike chair-day-planner (docs/spec-v1882.md)
  // this band has no reason-clause convention elsewhere for its absence to be read against.
  'pharmacy-spread-check.js|noBench': 'the band counts the priced claims against the pasted ones',
  'pharmacy-spread-check.js|invalid': 'the band counts the priced claims against the pasted ones',
  // The note gives the REASON a dose is invalid, and the band already says it is invalid. Nothing was
  // dropped from a figure.
  'vaccine-interval-validity-v1638.js|gap': 'the note is the reason for the verdict the band already states',
};

// A note that reports rows dropped from THIS answer.
const NOTE = /could not be (?:read|counted|priced)|not counted|not ranked|left out|not in the figure|was not checked|entered in error|skipped/i;
// The same claim where it is read first. Short on purpose: see docs/spec-v1882.md.
const OWNS = /not counted here|not ranked here|no defined recovery|could not be (read|counted|priced)|left out|was not checked|not included|not in the figure|not in this rate|not in these tallies|not in these figures|not in this figure|not counted as tested|not checked/i;
const HELPERS = new Set(['plural', 'pct', 'r', 'fmt', 'money', 'days', 'Number', 'String', 'Math', 'JSON', 'many']);

const files = [];
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.js')) files.push(p);
  }
};
walk('lib');

const rows = [];
let scanned = 0;
let sites = 0;
const judgedSeen = new Set();

for (const f of files.sort()) {
  const s = readFileSync(f, 'utf8');
  // The whole band expression, not its first line: a clause on the next line is still the band.
  const band = [...s.matchAll(/\bband\s*[:=]\s*/g)].map((m) => s.slice(m.index + m[0].length, m.index + m[0].length + 700)).join(' ');
  if (!band) continue;
  scanned += 1;
  for (const m of s.matchAll(/notes\.push\(([^\n]{0,400})/g)) {
    const note = m[1];
    if (!NOTE.test(note)) continue;
    const ids = [...new Set([...note.matchAll(/\$\{([A-Za-z_][A-Za-z0-9_]*)/g)].map((x) => x[1]))]
      .filter((i) => !HELPERS.has(i));
    if (!ids.length) continue;                       // a static note explains a RULE, not a dropped row
    sites += 1;
    if (OWNS.test(band)) continue;
    if (ids.some((i) => band.includes(i))) continue;
    const k = `${f.split('/').pop()}|${ids[0]}`;
    if (JUDGED[k]) {
      judgedSeen.add(k);
      if (ALL) console.log(`JUDGED\t${k}\t${JUDGED[k]}`);
      continue;
    }
    rows.push({ k, note: note.replace(/\s+/g, ' ').slice(0, 86) });
  }
}

const stale = Object.keys(JUDGED).filter((k) => !judgedSeen.has(k));
if (stale.length) {
  console.log(`STALE-LEDGER: ${stale.length} judged row(s) this run no longer reaches: ${stale.join(', ')}.`);
  console.log('A reason cannot outlive what it describes -- re-read the module and remove the row.');
}

console.log(`${rows.length} module(s) whose note reports a dropped row where the band neither carries the`);
console.log('exclusion nor names what the note counts.\n');
for (const r of rows) console.log(`  ${r.k}  ${r.note}`);
console.log(`\nReach: ${scanned} lib file(s) with a band, ${sites} note(s) that report a dropped row.`);
