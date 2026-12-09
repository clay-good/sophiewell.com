// spec-v1890: a value a field DECLARES is a promise to whoever reads the field. An agent reads `values:`
// off mcp/fields.js and picks from it; the browser builds its select from the same list. If one of those
// values is then refused for that field, the reader did exactly what they were told and got nothing.
//
// test/mcp/mcp-fuzz.test.js already drives every declared value, but `assertSafe` asks only that the tool
// not crash and that a refusal carry a message -- it tolerates `valid: false` by design, because its
// subject is safety. That a declared value is ACCEPTED is a different and stronger claim, and nothing
// asserted it.
//
// The values come from the field's own metadata, so there is no prose to parse. That matters: the first
// version of this question read the REFUSAL MESSAGES instead and asked whether every value a message names
// is accepted. It was wrong three times over -- it split "0.9-saline" at the period into "0", took "3-4"
// out of "3-4.5h", read a single example row ("such as 2026-03-02, 62") as two values, and counted "the
// mode was accepted, now enter the albumin it needs" as a rejection. 12,298 values driven that way, 353
// then 19 reported, and every one of them a tokenizing artefact. A gate over metadata has none of that.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allCalculators } from '../../mcp/catalog.js';
import { computeCalculator } from '../../mcp/tools.js';

test('every value an enum field declares is accepted for that field', () => {
  let fields = 0;
  let driven = 0;
  const refused = [];

  for (const t of allCalculators()) {
    if (!t.example?.fields) continue;
    for (const f of (t.fields || [])) {
      if (f.kind !== 'enum' || !Array.isArray(f.values) || !f.values.length) continue;
      fields += 1;
      for (const raw of f.values) {
        const v = String(typeof raw === 'object' ? raw.value : raw);
        let r;
        try {
          r = computeCalculator({ id: t.id, inputs: { ...t.example.fields, [f.dom]: v } });
        } catch (err) {
          refused.push(`${t.id} ${f.dom}=${v} threw: ${err.message}`);
          continue;
        }
        driven += 1;
        // A refusal naming some OTHER field is the tool accepting this value and asking for the next thing
        // it needs -- a mode that takes more inputs, a site that takes its findings. Only a refusal that
        // names THIS field is this value being turned away.
        if (r?.valid === false && String(r.message).includes(`"${f.dom}"`)) {
          refused.push(`${t.id} ${f.dom}=${v}: ${r.message}`);
        }
      }
    }
  }

  assert.deepEqual(refused, [], 'a field offers a value its own tool will not take');
  assert.ok(fields >= 4128, `only ${fields} enum fields reached; the sweep has lost reach`);
  assert.ok(driven >= 14529, `only ${driven} declared values driven; the sweep has lost reach`);
});
