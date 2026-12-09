// spec-v1516 tool 3: appeal worklist.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { appealWorklist as w } from '../../lib/denial-next-step-v1516.js';

const claims = 'C-100, medicare, 2026-08-01, 1200\nC-101, ma, 2026-08-20, 5400\nC-102, medicaid, 2026-09-01, 800, 90\nC-103, ma, 2026-06-01, 300\nC-104, employer, 2026-09-10, 2500';

test('sorted by days left, then amount; missed deadlines listed apart', () => {
  const r = w({ claims, asOf: '2026-09-26' });
  assert.deepEqual(r.open.map((x) => x.ref), ['C-101', 'C-102', 'C-100', 'C-104']);
  assert.deepEqual(r.past, ['C-103']);
  assert.equal(r.open[0].due, '2026-10-24');
});

test('ties on days left sort by the larger amount first', () => {
  const r = w({ claims: 'A, ma, 2026-09-01, 100\nB, ma, 2026-09-01, 900', asOf: '2026-09-26' });
  assert.deepEqual(r.open.map((x) => x.ref), ['B', 'A']);
});

test('medicaid and other need a window; bad lines ask', () => {
  assert.equal(w({ claims: 'X, medicaid, 2026-09-01, 100', asOf: '2026-09-26' }).valid, false);
  assert.match(w({ claims: 'X, cigna, 2026-09-01, 100' }).message, /payer type/);
  assert.equal(w({}).valid, false);
});

// spec-v1878: `Number('')` is 0, so an amount left blank was read as a denial of $0 -- and the band stated
// the worklist's total with that claim missing from it: "$5,000.00 in all" over two claims when only one had
// a figure. A biller pasting a worklist with one amount that did not copy got a total they could act on and
// no sign anything was absent. A blank is now a refusal, which is what every other field on the line does.
test('an amount left blank is refused, not read as a denial of $0', () => {
  const asOf = '2026-09-26';
  for (const [label, line] of [
    ['empty', 'C-200, medicare, 2026-08-01, , 60'],
    ['all spaces', 'C-200, medicare, 2026-08-01,    , 60'],
    ['not a number', 'C-200, medicare, 2026-08-01, abc, 60'],
    ['negative', 'C-200, medicare, 2026-08-01, -5, 60'],
  ]) {
    const r = w({ claims: line, asOf });
    assert.equal(r.valid, false, `${label} is refused`);
    assert.equal(r.message, 'Line 1: enter the amount as a number.', `${label} says which line and what to do`);
  }

  // One blank among several: the whole read is refused, naming the line, rather than totalling the rest.
  const mixed = w({ claims: 'C-201, medicare, 2026-08-01, 5000, 60\nC-202, medicare, 2026-08-02, , 60', asOf });
  assert.equal(mixed.valid, false);
  assert.equal(mixed.message, 'Line 2: enter the amount as a number.');

  // A real $0 denial is still a figure the file stated, and still read.
  const zero = w({ claims: 'C-203, medicare, 2026-08-01, 0, 60', asOf });
  assert.equal(zero.valid, true);
  assert.equal(zero.rows[0].amount, 0);
  // And a dollar sign is still allowed, as it always was.
  assert.equal(w({ claims: 'C-204, medicare, 2026-08-01, $1200, 60', asOf }).rows[0].amount, 1200);
});

// spec-v1878: the amount's own `[$,]` strip anticipates "$1,200", but the line is split on commas first, so
// a grouped amount arrives as an extra field. The reader was told their line had the wrong number of fields,
// which is true and useless: they wrote the amount the way the code was trying to accommodate.
test('a thousands separator in an amount is named, not reported as a field count', () => {
  const grouped = w({ claims: 'C-300, medicare, 2026-08-01, $1,200, 60', asOf: '2026-09-26' });
  assert.equal(grouped.valid, false);
  assert.match(grouped.message, /A comma inside an amount is read as the start of the next field: write 1200, not 1,200\.$/);

  // A line that is simply short still gets the plain message, with nothing about commas.
  const short = w({ claims: 'C-301, medicare, 2026-08-01', asOf: '2026-09-26' });
  assert.equal(short.valid, false);
  assert.match(short.message, /enter reference, payer type, denial date, amount, and a window in days for medicaid or other\.$/);
});
