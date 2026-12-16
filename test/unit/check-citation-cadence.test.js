// The monthly citation-cadence job is warn-only and always exits 0, so its printed line is its whole
// signal. These hold the line honest: a row that is due is named, and a run that checked nothing says so.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { cadenceMonths, findOverdue, parseLedgerRows } from '../../scripts/check-citation-cadence.mjs';

const SCRIPT = resolve('scripts/check-citation-cadence.mjs');
const utc = (s) => new Date(`${s}T00:00:00Z`);

function runIn(ledger) {
  const dir = mkdtempSync(join(tmpdir(), 'cadence-'));
  try {
    if (ledger !== null) {
      mkdirSync(join(dir, 'docs'));
      writeFileSync(join(dir, 'docs/citation-staleness.md'), ledger);
    }
    return execFileSync(process.execPath, [SCRIPT, '--asof', '2026-12-01'], { cwd: dir, encoding: 'utf8' });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const table = (...rows) => ['| tile id | accessed | justification |', '|---|---|---|', ...rows].join('\n');

test('a calendar cadence is read as its number of months', () => {
  assert.equal(cadenceMonths('current; review every 6 months'), 6);
  assert.equal(cadenceMonths('Class B, review annual'), 12);
  assert.equal(cadenceMonths('review yearly'), 12);
  assert.equal(cadenceMonths('review semiannual'), 6);
  assert.equal(cadenceMonths('review biannual'), 6);
  assert.equal(cadenceMonths('review quarterly'), 3);
});

test('an event cadence has no interval, and a plain row has no cadence', () => {
  assert.equal(cadenceMonths('review on publication of the next edition'), 'event');
  assert.equal(cadenceMonths('re-read on the next ACIP statement'), 'event');
  assert.equal(cadenceMonths('current'), null);
  assert.equal(cadenceMonths(null), null);
});

test('"the next annual update" is an annual cadence, not an event that never comes due', () => {
  assert.equal(cadenceMonths('carries the REFRESH discipline for the next annual update'), 12);
});

test('a row comes due on the day its interval is reached, not the day before', () => {
  const rows = [{ id: 'x', accessed: '2026-06-15', justification: 'review every 6 months' }];
  assert.deepEqual(findOverdue(rows, utc('2026-12-14')), []);
  assert.deepEqual(findOverdue(rows, utc('2026-12-15')).map((o) => [o.id, o.level]), [['x', 'warn']]);
});

test('an impossible accessed date is reported rather than rolled into the next month', () => {
  const rows = [{ id: 'x', accessed: '2026-02-31', justification: 'review annual' }];
  const [found] = findOverdue(rows, utc('2026-06-01'));
  assert.equal(found.level, 'note');
  assert.match(found.message, /no parseable accessed date/);
});

test('columns are found by header, so a table with them in another order still reads', () => {
  const rows = parseLedgerRows('| tile id | justification | accessed |\n|---|---|---|\n| `gold-abe` | review annual | 2026-07-15 |');
  assert.deepEqual(rows, [{ id: 'gold-abe', accessed: '2026-07-15', justification: 'review annual' }]);
});

test('the job names an overdue row', () => {
  assert.match(runIn(table('| gold-abe | 2025-07-15 | review annual |')), /\[warn\] gold-abe: last verified 2025-07-15/);
});

test('the job never reports clean when it read nothing', () => {
  for (const [ledger, why] of [[null, /could not be read/], ['# Citation staleness ledger\n', /no rows were found/]]) {
    const out = runIn(ledger);
    assert.match(out, /NOT CHECKED/);
    assert.match(out, why);
    assert.doesNotMatch(out, /clean/);
  }
});

test('the real ledger still parses and still has calendar-tracked rows', () => {
  const rows = parseLedgerRows(readFileSync('docs/citation-staleness.md', 'utf8'));
  assert.ok(rows.length > 100, `only ${rows.length} rows parsed`);
  assert.ok(rows.some((r) => typeof cadenceMonths(r.justification) === 'number'));
});
