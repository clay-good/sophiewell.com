// spec-v1843: epts-score against OPTN's April 2026 guide and its 2025 mapping table. The worked cases below were
// reproduced exactly by the live OPTN EPTS calculator (hrsa.unos.org) on December 1, 2026.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { eptsScore, rawEpts, eptsPercentile } from '../../lib/epts-score-v1843.js';
import { EPTS_TABLE, UPPERS } from '../../lib/optn-epts.js';

const now = new Date('2026-12-01T12:00:00Z');

test('three profiles reproduce the live OPTN calculator: 28%, 48% and 19%', () => {
  const b = eptsScore({ age: 50, diabetes: 'none', yearsOnDialysis: 5, priorTransplants: 0 }, now);
  assert.equal(b.epts, 28);
  assert.equal(b.band, 'EPTS 28%; raw 1.739.');
  assert.equal(eptsScore({ age: 60, diabetes: 'type2', yearsOnDialysis: 0, priorTransplants: 0 }, now).epts, 48);
  assert.equal(eptsScore({ age: 40, diabetes: 'none', yearsOnDialysis: 2, priorTransplants: 1 }, now).epts, 19);
});

test('the formula, pinned to the guide\'s coefficients, natural log, and both indicators', () => {
  // age 50, no diabetes, 5 years dialysis: 0.047*25 + 0.315*ln(6) = 1.175 + 0.5644... = 1.739404...
  assert.ok(Math.abs(rawEpts({ age: 50, diabetes: false, priorTransplant: false, yearsOnDialysis: 5 }) - (0.047 * 25 + 0.315 * Math.log(6))) < 1e-12);
  // the diabetes main effect and its interactions all fire together
  const d = rawEpts({ age: 60, diabetes: true, priorTransplant: false, yearsOnDialysis: 0 });
  assert.ok(Math.abs(d - (0.047 * 35 - 0.015 * 35 + 0.130 - 0.348 + 1.262)) < 1e-12);
  // age 25 is the ReLU hinge: no age term, only the not-on-dialysis indicator
  assert.ok(Math.abs(rawEpts({ age: 25, diabetes: false, priorTransplant: false, yearsOnDialysis: 0 }) - 0.130) < 1e-12);
  // a prior transplant adds 0.398 (no diabetes, so no interaction)
  assert.ok(Math.abs(rawEpts({ age: 25, diabetes: false, priorTransplant: true, yearsOnDialysis: 0 }) - (0.130 + 0.398)) < 1e-12);
});

test('the mapping table: 100 rising bounds; each upper bound inclusive, each lower bound exclusive', () => {
  assert.equal(UPPERS.length, 100);
  assert.ok(UPPERS.every((x, i) => !i || x > UPPERS[i - 1]));
  assert.equal(eptsPercentile(UPPERS[0]), 0);
  assert.equal(eptsPercentile(UPPERS[0] + 1e-12), 1);
  assert.equal(eptsPercentile(UPPERS[19]), 19);
  assert.equal(eptsPercentile(UPPERS[20]), 20);
  assert.equal(eptsPercentile(UPPERS[20] + 1e-12), 21);
  assert.equal(eptsPercentile(UPPERS[99] + 1e-9), 100);
  assert.equal(eptsPercentile(50), 100);
  assert.equal(EPTS_TABLE.referenceYear, 2025);
});

test('the 20% longevity-matching line appears at 20% or less, and not above it', () => {
  const low = eptsScore({ age: 25, diabetes: 'none', yearsOnDialysis: 0, priorTransplants: 0 }, now);
  assert.ok(low.epts <= 20);
  assert.match(low.notes.join(' '), /20% or less/);
  const high = eptsScore({ age: 60, diabetes: 'type2', yearsOnDialysis: 0, priorTransplants: 0 }, now);
  assert.ok(high.epts > 20);
  assert.doesNotMatch(high.notes.join(' '), /receive increased priority/);
});

test('diabetes type does not change the score; any prior transplant count collapses to one flag', () => {
  const t1 = eptsScore({ age: 55, diabetes: 'type1', yearsOnDialysis: 3, priorTransplants: 0 }, now).epts;
  const t2 = eptsScore({ age: 55, diabetes: 'type2', yearsOnDialysis: 3, priorTransplants: 0 }, now).epts;
  const other = eptsScore({ age: 55, diabetes: 'other', yearsOnDialysis: 3, priorTransplants: 0 }, now).epts;
  assert.equal(t1, t2);
  assert.equal(t2, other);
  const one = eptsScore({ age: 45, diabetes: 'none', yearsOnDialysis: 1, priorTransplants: 1 }, now).epts;
  const three = eptsScore({ age: 45, diabetes: 'none', yearsOnDialysis: 1, priorTransplants: 3 }, now).epts;
  assert.equal(one, three);
});

test('refusals: blanks, a pediatric age, a non-integer transplant count, and out-of-range values', () => {
  assert.equal(eptsScore({ diabetes: 'none', yearsOnDialysis: 0, priorTransplants: 0 }, now).valid, false);
  assert.equal(eptsScore({ age: 50, diabetes: '', yearsOnDialysis: 0, priorTransplants: 0 }, now).valid, false);
  assert.equal(eptsScore({ age: 50, diabetes: 'none', yearsOnDialysis: '', priorTransplants: 0 }, now).valid, false);
  assert.equal(eptsScore({ age: 17, diabetes: 'none', yearsOnDialysis: 0, priorTransplants: 0 }, now).valid, false);
  assert.equal(eptsScore({ age: 100, diabetes: 'none', yearsOnDialysis: 0, priorTransplants: 0 }, now).valid, false);
  assert.equal(eptsScore({ age: 50, diabetes: 'none', yearsOnDialysis: 91, priorTransplants: 0 }, now).valid, false);
  assert.equal(eptsScore({ age: 50, diabetes: 'none', yearsOnDialysis: 5, priorTransplants: 1.5 }, now).valid, false);
});

test('the table is refused after its re-read date', () => {
  assert.match(eptsScore({ age: 50, diabetes: 'none', yearsOnDialysis: 5, priorTransplants: 0 }, new Date('2027-07-01T12:00:00Z')).message, /past its re-read date/);
});

test('an out-of-range value is refused in the house wording, which asks the reader to check it', () => {
  assert.equal(eptsScore({ age: 5, diabetes: 'none', yearsOnDialysis: 5, priorTransplants: 0 }, now).message, 'Candidate age (years) must be between 18 and 99. Check the value entered.');
  assert.equal(eptsScore({ age: 50, diabetes: 'none', yearsOnDialysis: 95, priorTransplants: 0 }, now).message, 'Years on dialysis must be between 0 and 90. Check the value entered.');
});

test('years on dialysis longer than the candidate has been alive is refused, not scored', () => {
  // Age 30 with 40 years on dialysis scored EPTS 18%, inside the 20%-or-less longevity-matching group.
  assert.equal(eptsScore({ age: 30, diabetes: 'none', yearsOnDialysis: 40, priorTransplants: 0 }, now).message,
    'The years on dialysis (40) is above the candidate age (30); time on dialysis cannot be longer than the candidate has been alive. Check the values entered.');
  assert.equal(eptsScore({ age: 30, diabetes: 'none', yearsOnDialysis: 30, priorTransplants: 0 }, now).valid, true);
});
