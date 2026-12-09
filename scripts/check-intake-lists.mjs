// spec-v1865: `(eob.item || []).map(...)` in a module that reads a READER'S FILE.
//
// That guard protects against the field being absent and not at all against it being present with the wrong
// shape, so a file whose list holds a single object reached the reader as a TypeError message --
// "(eob.item || []).map is not a function" -- and in one case a string where a list belonged was ignored and
// the file read anyway (spec-v1864). lib/num.js `asList(value, what)` is the rule: absent reads as empty,
// anything else present and not a list is refused in a sentence that names the field and its shape.
//
// This gate governs the modules that parse a reader's own file, found the way they can be found: they call
// JSON.parse, they read through lib/json-stream.js, or they are named below. Any `x.y || []` in one of them
// is either asList's job or a judged row in ALLOW, with a reason that says whose structure it is. A list this
// repo built itself a few lines earlier is not a reader's file: a wrong shape there is a build error, and a
// sentence about the reader's export would be the wrong answer to it.

import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const LIB = new URL('../lib/', import.meta.url);

// Named rather than found: the record readers whose parser is not JSON, which take the same kind of file
// from the same reader, and schema-check, which walks a reader's parsed file against a schema this repo
// ships without calling JSON.parse itself.
const ALSO = new Set(['record-ccda.js', 'record-apple.js', 'record-read.js', 'schema-check.js']);

// Judged rows: a `|| []` over a structure this repo supplies, not a reader. The reason names whose it is.
const ALLOW = {
  'upload-intake.js:field.synonyms': 'field comes from lib/upload-fields.js, this repo\'s own table of what '
    + 'each upload column may be called. A synonyms key of the wrong shape is a build error, and the gate '
    + 'that reads that table would catch it before a reader ever uploaded anything.',
  'schema-check.js:s.required': 's is a JSON Schema this repo ships (the CMS Transparency in Coverage '
    + 'draft-07 schemas), not the file being checked. A `required` of the wrong shape would be CMS publishing '
    + 'a broken schema, which this module reports as a note rather than refusing a reader\'s file over.',
  'tic-file-check.js:r.advisories': 'r is a result this module built a few lines earlier, so its advisories '
    + 'list is always a list; the reader\'s file is long since parsed by the time this line runs.',
};

const RISKY = /([A-Za-z_$][A-Za-z0-9_$]*(?:\.[A-Za-z_$][A-Za-z0-9_$]*)+)\s*\|\|\s*\[\]/g;

const files = readdirSync(new URL(LIB)).filter((f) => f.endsWith('.js'));
const governed = [];
for (const name of files) {
  const src = readFileSync(join(new URL(LIB).pathname, name), 'utf8');
  if (ALSO.has(name) || src.includes('JSON.parse(') || src.includes("from './json-stream.js'")) {
    governed.push([name, src]);
  }
}

const faults = [];
const allowed = new Set();
for (const [name, src] of governed) {
  const lines = src.split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    if (lines[i].trimStart().startsWith('//')) continue;
    for (const m of lines[i].matchAll(RISKY)) {
      const key = `${name}:${m[1]}`;
      if (ALLOW[key]) { allowed.add(key); continue; }
      faults.push(`${name}:${i + 1}: \`${m[1]} || []\` reads a list a reader's file supplies. Use `
        + `asList(${m[1]}, '<field>') from lib/num.js, or add a judged row to ALLOW in this gate.`);
    }
  }
}

for (const key of Object.keys(ALLOW)) {
  if (!allowed.has(key)) faults.push(`${key}: has a row in ALLOW, but this gate no longer finds it. Drop the row.`);
  else if (String(ALLOW[key]).length < 60) faults.push(`${key}: its ALLOW reason does not say whose structure it is.`);
}

if (faults.length) {
  console.error('check-intake-lists: FAIL');
  for (const f of faults) console.error(`  ${f}`);
  console.error('\nA file a reader hands this repo is refused in words or read as a list, never in a stack');
  console.error('trace (docs/spec-v1864.md, docs/spec-v1865.md).');
  process.exit(1);
}

console.log(`check-intake-lists: clean (${governed.length} reader module(s), ${Object.keys(ALLOW).length} judged row(s)).`);
