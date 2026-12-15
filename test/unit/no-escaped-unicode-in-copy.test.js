// spec-v2026: two notes (PEF zones, LVP albumin) printed a literal "’" to
// readers because the source held a doubled backslash ('\\u2019'). No lib or view
// string may carry an escaped escape.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

// The GS1 parser's regex deliberately matches a typed "\\u001d" group separator.
const ALLOWED = new Set(['lib/gs1-drug-barcode-parser-v1637.js']);

test('no lib or view file holds a doubled-backslash unicode escape', () => {
  const hits = [];
  for (const dir of ['lib', 'views']) {
    for (const f of readdirSync(new URL(`../../${dir}/`, import.meta.url))) {
      if (!f.endsWith('.js')) continue;
      const src = readFileSync(new URL(`../../${dir}/${f}`, import.meta.url), 'utf8');
      if (!ALLOWED.has(`${dir}/${f}`) && /\\\\u[0-9a-fA-F]{4}/.test(src)) hits.push(`${dir}/${f}`);
    }
  }
  assert.deepEqual(hits, []);
});
