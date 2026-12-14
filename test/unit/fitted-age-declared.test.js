// spec-v1989: a tool that refuses an age as outside the range its model was fitted on must say
// that range in its published input schema. Six tools declared the physiologic 0-130 (or 18-120)
// and then refused most of it, so an agent reading describe_calculator was told an age was
// acceptable and was turned away when it sent one. Drives every declared numeric field at its
// declared floor, ceiling and midpoint from the worked example, and fails on any fitted-age refusal.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { META } from '../../lib/meta.js';
import { computeCalculator } from '../../mcp/tools.js';
import { REGISTRY } from '../../mcp/catalog.js';
import { fieldRange } from '../../mcp/fields.js';

test('no tool refuses a value inside its declared range as outside its fitted ages', () => {
  const rows = [];
  let reached = 0;
  for (const [id, t] of REGISTRY) {
    const ex = META[id]?.example?.fields;
    if (!ex) continue;
    for (const f of t.fields) {
      if (f.kind !== 'number') continue;
      const r = fieldRange(f);
      if (!r) continue;
      for (const v of [r.min, r.max, (r.min + r.max) / 2]) {
        if (v == null || !Number.isFinite(v)) continue;
        const val = r.exclusiveMin && v === r.min ? v + 1 : v;
        reached += 1;
        const m = /was fitted on ([^;]+);/.exec(JSON.stringify(computeCalculator({ id, inputs: { ...ex, [f.dom]: String(val) } })));
        if (m) rows.push(`${id} ${f.dom}: declares ${r.min}-${r.max}, refuses ${val} (${m[1]})`);
      }
    }
  }
  assert.ok(reached > 10000, `only ${reached} values driven; the sweep lost its reach`);
  assert.deepEqual(rows, []);
});

test('the fitted ranges reach the schema', () => {
  const schemaAge = (id, dom) => REGISTRY.get(id).inputSchema.properties[dom];
  assert.equal(schemaAge('score2', 's2-age').minimum, 40);
  assert.equal(schemaAge('score2', 's2-age').maximum, 69);
  assert.equal(schemaAge('charge-af', 'charge-age').minimum, 46);
  assert.equal(schemaAge('cambridge-diabetes-risk', 'camb-age').maximum, 64);
  assert.equal(schemaAge('score2-op', 'op-age').minimum, 70);
});

// spec-v1992: Reynolds' range depends on sex, so the schema's minimum is the lowest either sex accepts and
// the description states the rest. Hold the description to what the library does at each edge.
test('the Reynolds age description is the range the library enforces for each sex', () => {
  const e = REGISTRY.get('reynolds-risk');
  assert.equal(e.inputSchema.properties['rr-age'].description, 'Age (women 45 and over; men 50 to under 80) (years)');
  const ok = (age, sex) => computeCalculator({ id: 'reynolds-risk', inputs: { ...META['reynolds-risk'].example.fields, 'rr-age': String(age), 'rr-sex': sex } }).valid !== false;
  assert.equal(ok(44, '0'), false);
  assert.equal(ok(45, '0'), true);
  assert.equal(ok(95, '0'), true);
  assert.equal(ok(49, '1'), false);
  assert.equal(ok(50, '1'), true);
  assert.equal(ok(79, '1'), true);
  assert.equal(ok(80, '1'), false);
});
