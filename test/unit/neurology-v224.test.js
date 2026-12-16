// spec-v224: worked examples for the neurology instruments. Point systems
// spec-v97 cross-verified (see module header for source pairs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  idMigraine, onls, endIt, engel, ilaeOutcome, salzburg, dhi,
} from '../../lib/neurology-v224.js';

test('id-migraine: positive at 2', () => {
  const r = idMigraine({ nausea: true, photophobia: true });
  assert.equal(r.score, 2);
  assert.equal(r.abnormal, true);
});
test('id-migraine: negative at 1', () => {
  assert.equal(idMigraine({ nausea: true }).abnormal, false);
});

test('onls: arm + leg', () => {
  const r = onls({ arm: '2', leg: '3' });
  assert.equal(r.score, 5);
});

test('end-it: unfavorable at 3', () => {
  const r = endIt({ encephalitis: true, ncse: true, imaging: '1' });
  assert.equal(r.score, 3);
  assert.equal(r.abnormal, true);
});
test('end-it: bilateral imaging scores 2', () => {
  assert.equal(endIt({ imaging: '2' }).score, 2);
});

test('engel: class mapping', () => {
  assert.equal(engel({ outcome: '1' }).engelClass, 'I');
  assert.equal(engel({ outcome: '4' }).engelClass, 'IV');
});
test('engel: invalid without outcome', () => { assert.equal(engel({}).valid, false); });

test('ilae: class from frequency', () => {
  assert.equal(ilaeOutcome({ seizureFree: true, seizureDays: 0, baselineDays: 50 }).ilaeClass, 1);
  assert.equal(ilaeOutcome({ seizureDays: 2, baselineDays: 50 }).ilaeClass, 3);
  assert.equal(ilaeOutcome({ seizureDays: 20, baselineDays: 50 }).ilaeClass, 4); // <= 25
  assert.equal(ilaeOutcome({ seizureDays: 200, baselineDays: 50 }).ilaeClass, 6); // > 100
});
test('ilae: invalid without baseline', () => { assert.equal(ilaeOutcome({ seizureDays: 5 }).valid, false); });

test('salzburg: definite with pattern > 2.5/s', () => {
  assert.match(salzburg({ pattern: '2' }).verdict, /Definite/);
});
test('salzburg: possible with EEG-only improvement', () => {
  assert.match(salzburg({ pattern: '1', eegOnlyImprovement: true }).verdict, /Possible/);
});
test('salzburg: not fulfilled', () => {
  assert.equal(salzburg({ pattern: '0' }).abnormal, false);
});

test('dhi: moderate band', () => {
  const r = dhi({ numberYes: 10, numberSometimes: 5 }); // 40+10
  assert.equal(r.score, 50);
  assert.match(r.band, /moderate/);
});
test('dhi: invalid when yes+sometimes > 25', () => {
  assert.equal(dhi({ numberYes: 20, numberSometimes: 10 }).valid, false);
});

test('spec-v1755: DHI refuses a fractional answer count', () => {
  const ex = { numberYes: 10, numberSometimes: 5 };
  assert.equal(dhi(ex).score, 50);
  const r = dhi({ ...ex, numberYes: 10.5 });
  assert.equal(r.valid, false);
  assert.match(r.message, /"Yes" answers must be a whole number/);
  assert.equal(dhi({ ...ex, numberYes: 11 }).score, 54);
});

// spec-v1819: a year has at most 366 days.
//
// The reader capped seizure DAYS PER YEAR at 100,000, so 999999 read as blank and the tool answered it
// with the sentence an empty form gets -- a list of four fields with no word about the one that was
// impossible. The ceiling is definitional rather than clinical, which is why it belongs here and not with
// a source (docs/spec-v1206.md). Both surfaces now state 0 to 366.
test('spec-v1819: seizure days per year cannot exceed 366', () => {
  const ok = { seizureDays: '4', baselineDays: '40' };
  assert.equal(ilaeOutcome(ok).valid, true);
  assert.equal(ilaeOutcome({ ...ok, seizureDays: '366' }).valid, true, '366 is a leap year');
  for (const [field, bad] of [['seizureDays', '367'], ['seizureDays', '999999'], ['baselineDays', '400']]) {
    const r = ilaeOutcome({ ...ok, [field]: bad });
    assert.equal(r.valid, false, `${field}=${bad}`);
    assert.match(r.message, /must be between 0 and 366/, `${field}=${bad}`);
    assert.doesNotMatch(r.message, /^Enter current seizure days/, `${field}=${bad}`);
  }
});

// spec-v2030: Wieser 2001 (reprinted in Kumar 2021, PMC8477827): class 1 completely seizure-free,
// 2 only auras, 3 one to three seizure days a year. The tile answered class 1 for "seizure-free" with
// 50 seizure days a year, class 3 ("1-3 seizure days") for 0 days, and class 4 for "auras only" with 10.
test('ilae: a seizure-free or auras-only box with seizure days, or 0 days with no box, is refused', () => {
  const free = ilaeOutcome({ seizureFree: true, seizureDays: 50, baselineDays: 50 });
  assert.equal(free.valid, false);
  assert.match(free.message, /^Enter 0 seizure days/);
  assert.equal(ilaeOutcome({ aurasOnly: true, seizureDays: 10, baselineDays: 50 }).valid, false);
  const zero = ilaeOutcome({ seizureDays: 0, baselineDays: 50 });
  assert.equal(zero.valid, false);
  assert.match(zero.message, /^Choose /);
  const both = ilaeOutcome({ seizureFree: true, aurasOnly: true, seizureDays: 0, baselineDays: 50 });
  assert.equal(both.valid, false);
  assert.equal(ilaeOutcome({ aurasOnly: true, seizureDays: 0, baselineDays: 50 }).ilaeClass, 2);
  assert.equal(ilaeOutcome({ seizureFree: true, seizureDays: 0, baselineDays: 50 }).ilaeClass, 1);
});

// spec-v2030: Gao Q, et al. Crit Care 2016;20:46 (PMC4768332) derived END-IT in convulsive status
// epilepticus, outcome modified Rankin 3-6 three months after discharge. The agent summary said
// "autoimmune-encephalitis status epilepticus", and the note gave no outcome or time point.
test('end-it: the agent summary and note name convulsive SE and the three-month outcome', async () => {
  const { default: adapters } = await import('../../mcp/adapters/neurology-v224.js');
  const a = adapters.find((x) => x.id === 'end-it-score');
  assert.doesNotMatch(a.summary, /autoimmune/);
  assert.match(a.summary, /convulsive status epilepticus/);
  assert.match(endIt({}).note, /three months after discharge/);
});

// spec-v2038: Leitinger 2015 names two routes to "possible NCSE"; fluctuation without evolution was missing,
// so a fluctuating slow pattern read "not fulfilled".
test('salzburg: a slow pattern with fluctuation but no evolution is possible NCSE', () => {
  const r = salzburg({ pattern: 1, fluctuation: true });
  assert.equal(r.bandLabel, 'Possible NCSE');
  assert.match(r.verdict, /fluctuation without definite evolution/);
  assert.equal(r.abnormal, true);
});
test('salzburg: fluctuation does not upgrade a pattern that meets neither EEG criterion', () => {
  assert.equal(salzburg({ pattern: 0, fluctuation: true }).bandLabel, 'Not fulfilled');
  assert.equal(salzburg({ pattern: 1, fluctuation: true, evolution: true }).bandLabel, 'Definite NCSE');
});
