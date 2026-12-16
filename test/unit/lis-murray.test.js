import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lisMurray } from '../../lib/scoring-v4.js';

test('lis-murray no injury: 0/300/5/80 -> 0.00', () => {
  const r = lisMurray({ quadrants: 0, pao2: 300, fio2: 0.4, peep: 5, complianceMlPerCmH2O: 80 });
  // P/F = 300/0.4 = 750 -> 0 pts; quadrants 0; PEEP 5 -> 0; compliance 80 -> 0
  assert.equal(r.score, 0);
  assert.match(r.band, /no lung injury/);
});

test('lis-murray mid: 2 quadrants / P/F 200 / PEEP 10 / compliance 50 -> 2.00', () => {
  // PaO2/FiO2 = 200; band 2. PEEP 10 -> band 2. Compliance 50 -> band 2.
  // Quadrants 2. Average (2+2+2+2)/4 = 2.00.
  const r = lisMurray({ quadrants: 2, pao2: 100, fio2: 0.5, peep: 10, complianceMlPerCmH2O: 50 });
  assert.ok(Math.abs(r.score - 2) < 0.005);
  assert.match(r.band, /mild-to-moderate/);
});

test('lis-murray severe: average > 2.5', () => {
  // 4 quadrants + P/F 80 (band 4) + PEEP 15 (band 4) + compliance 20 (band 3) -> 3.75
  const r = lisMurray({ quadrants: 4, pao2: 80, fio2: 1.0, peep: 15, complianceMlPerCmH2O: 20 });
  assert.ok(r.score > 2.5);
  assert.match(r.band, /severe lung injury/);
});

// spec-v1722: a chest film has four quadrants; 99 (once clamped to 4) and 2.5 are refused.
test('lis-murray refuses an off-scale or fractional quadrant count', () => {
  for (const quadrants of [99, 2.5]) {
    const r = lisMurray({ quadrants, pao2: 300, fio2: 0.4, peep: 5, complianceMlPerCmH2O: 80 });
    assert.equal(r.score, null);
    assert.match(r.band, /quadrant count must be/);
  }
});

// spec-v59 §2.1/§2.2: refuse from an empty instrument; no magic P/F of 300.
test('lis-murray refuses an all-empty instrument', () => {
  const r = lisMurray({});
  assert.equal(r.score, null);
  assert.equal(r.pfRatio, null);
  assert.match(r.band, /Enter all five/);
});
test('lis-murray refuses when FiO2 <= 0 (no fictitious P/F of 300)', () => {
  const r = lisMurray({ quadrants: 2, pao2: 100, fio2: 0, peep: 5, complianceMlPerCmH2O: 80 });
  assert.equal(r.score, null);
  assert.equal(r.pfRatio, null);
});

// spec-v2034: 28 / 0.28 and 49 / 0.28 are exactly 100 and 175, but floating point made them 99.99999999999999 and
// 174.99999999999997, one P/F band worse. Murray 1988: 100-174 scores 3, 175-224 scores 2.
test('lis-murray: a P/F of exactly 100 or 175 by arithmetic takes its own band', () => {
  const base = { quadrants: 0, peep: 5, complianceMlPerCmH2O: 80 };
  assert.equal(lisMurray({ ...base, pao2: 28, fio2: 0.28 }).parts.pf, 3);
  assert.equal(lisMurray({ ...base, pao2: 49, fio2: 0.28 }).parts.pf, 2);
});
