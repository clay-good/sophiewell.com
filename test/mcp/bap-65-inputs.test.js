// spec-v2008: the BAP-65 adapter passed the age box as `age`, which the lib does
// not read (it reads `ageOver65`), and had no pulse field at all. An agent could
// not reach class II or count a pulse > 109, so every class it got was low.
import test from 'node:test';
import assert from 'node:assert/strict';

import { computeCalculator } from '../../mcp/tools.js';

test('BAP-65 agent surface reads the age box: no acute variable and age > 65 is class II', () => {
  const r = computeCalculator({ id: 'bap-65', inputs: { 'bp-age': true } });
  assert.equal(r.valid, true, r.message);
  assert.equal(r.result.cls, 'II');
});

test('BAP-65 agent surface takes the pulse: all three acute variables is class V', () => {
  const r = computeCalculator({ id: 'bap-65', inputs: { 'bp-bun': true, 'bp-ams': true, 'bp-pulse': true } });
  assert.equal(r.valid, true, r.message);
  assert.equal(r.result.cls, 'V');
});
