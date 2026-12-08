// spec-v1848: a figure built into a sentence inside a library is never seen by `fmt()`, so float noise from a
// subtraction, a division or a unit conversion reached the reader -- "the 0.3999999999999999 units left".
// These are the exact inputs that produced each of those sentences; every one is a round number of the kind a
// reader types, so the noise was not an exotic case.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REGISTRY } from '../../mcp/catalog.js';
import { META } from '../../lib/meta.js';

const NOISE = /\d\.\d{11,}/;

const say = (id, fields) => {
  const e = REGISTRY.get(id);
  assert.ok(e, `${id} is in the registry`);
  const out = e.compute(e.toArgs(fields));
  return JSON.stringify(out);
};

// Each row is the tool's own worked example with one field moved to the value that produced the noise.
const EX = (id, over) => ({ ...META[id].example.fields, ...over });

const cases = [
  ['light-criteria', EX('light-criteria', { 'lc-pprot': '4.536' }), 'protein ratio 0.756'],
  ['auth-runout', EX('auth-runout', { 'ar-approved': '2.4', 'ar-used': '2' }), '0.4 units left'],
  ['ketorolac-limit-check', EX('ketorolac-limit-check', { 'ket-mg': '89.95' }), '30.05 mg remain'],
  ['staff-turnover-rate', EX('staff-turnover-rate', { 'str-budgeted': '44.95' }), '3.95 unfilled'],
  ['fmcsa-hearing-standard', EX('fmcsa-hearing-standard', { 'fhs-2000': '4.85' }), null],
  ['glucose-supply-quantity-check', EX('glucose-supply-quantity-check', { 'gsq-strips': '449.9' }), '149.9 strips'],
  ['osha-standard-threshold-shift', EX('osha-standard-threshold-shift', { 'sts-right-r4': '8.333' }), null],
];

for (const [id, fields, expect] of cases) {
  test(`${id}: no float noise in what it says`, () => {
    const said = say(id, fields);
    assert.doesNotMatch(said, NOISE, `${id} printed float noise: ${said}`);
    if (expect) assert.match(said, new RegExp(expect.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  });
}

test('the figure OPTN publishes keeps its digits', () => {
  // The counter-case: the rule is about arithmetic, not about long numbers. kdri-kdpi divides by the median
  // KDRI_RAO exactly as published, and shortening it would move the KDPI away from OPTN's own calculator.
  const e = REGISTRY.get('kdri-kdpi');
  const said = JSON.stringify(e.compute(e.toArgs(META['kdri-kdpi'].example.fields)));
  assert.match(said, /1\.45737870501158/);
});
