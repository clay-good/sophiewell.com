// The CSV a list tool hands the reader: quoting, and no cell a spreadsheet would run as a formula.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { csvText } from '../../lib/csv-out.js';
import { supdMeasure } from '../../lib/supd-measure-v1638.js';
import { mtmServiceClock } from '../../lib/mtm-service-clock-v1638.js';
import { partdConcurrentUseMeasures } from '../../lib/partd-concurrent-use-measures-v1638.js';

test('cells are quoted when needed; a formula-looking cell gets an apostrophe; booleans read yes or no', () => {
  assert.equal(csvText(['a', 'b'], [['x, y', 'say "hi"']]), 'a,b\n"x, y","say ""hi"""');
  assert.equal(csvText(['a'], [['=HYPERLINK("x")'], ['+1'], ['-2'], ['@SUM(A1)']]), 'a\n"\'=HYPERLINK(""x"")"\n\'+1\n\'-2\n\'@SUM(A1)');
  assert.equal(csvText(['n', 'ok', 'gap'], [[-3, true, null]]), 'n,ok,gap\n-3,yes,');
});

test('SUPD, the MTM clock and the concurrent-use measures each return their rows as CSV', () => {
  const s = supdMeasure({ measurementYear: 2025, members: 'A, 60, yes', fills: 'A, 2025-01-10, diabetes\nA, 2025-04-10, diabetes' });
  // spec-v1886 added the last column: a fill this member had, dated outside the measurement year and
  // rightly dropped from the rate, which the export had not mentioned.
  assert.equal(s.csv, 'member,in denominator,reason left out,statin fill,on gap list,fills dated outside 2025\nA,yes,,no,yes,0');
  const m = mtmServiceClock({ contractYear: 2026, asOf: '2026-06-30', enrollees: 'A, 2026-03-01, no, , , 2026-03-10, , 70, no, yes' });
  assert.match(m.csv, /^enrollee,days enrolled,CMR in year,CMR offer due,days left,offer basis,quarters without TMR,in denominator,reason left out\nA,/);
  const c = partdConcurrentUseMeasures({ measurementYear: 2025, members: 'A, 70, yes', fills: 'A, 2025-01-01, 30, oxycodone, opioid' });
  assert.match(c.csv, /^member,COB in denominator/);
  assert.equal(c.csv.split('\n').length, 2);
});

test('the antibiogram and the payer policy diff guard formula-like text the same way', async () => {
  const { antibiogramBuilder } = await import('../../lib/antibiogram-builder-v1636.js');
  const r = antibiogramBuilder({ isolates: 'patient,organism,date,=cmd\nP1,@evil,2026-01-02,S' });
  assert.match(r.csv, /\n'@evil,1,'=cmd,1,1,/);
  const { diffCsv } = await import('../../lib/payer-policy-diff.js');
  assert.equal(diffCsv({ rows: [{ label: 'added', path: '=x', before: '', after: 'a, b', detail: 'say "hi"' }] }), 'change,item,before,after,detail\n"added","\'=x","","a, b","say ""hi"""\n');
});

// spec-v1886: a header of six columns over rows of five. That was this spec's own first draft -- the header
// was widened and the row mapper was not -- and nothing in the suite would have said so, because a CSV is
// checked by reading it. Every cell after the gap would have been read under the wrong column name by any
// spreadsheet that opened it.
//
// Fields are counted with the quoting rules csvText writes by, since a quoted cell may hold a comma.
const fields = (line) => {
  let n = 1; let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') { if (quoted && line[i + 1] === '"') i += 1; else quoted = !quoted; continue; }
    if (ch === ',' && !quoted) n += 1;
  }
  return n;
};

test('every CSV a tool hands the reader is rectangular', async () => {
  const { allCalculators } = await import('../../mcp/catalog.js');
  const { computeCalculator } = await import('../../mcp/tools.js');
  let checked = 0;
  for (const t of allCalculators()) {
    if (!t.example?.fields) continue;
    const r = computeCalculator({ id: t.id, inputs: { ...t.example.fields } });
    const csv = r?.valid === true ? r.result?.csv : null;
    if (typeof csv !== 'string' || !csv) continue;
    checked += 1;
    const lines = csv.split('\n').filter((l) => l !== '');
    const width = fields(lines[0]);
    for (const [i, line] of lines.entries()) {
      assert.equal(fields(line), width,
        `${t.id}: header has ${width} column(s), line ${i + 1} has ${fields(line)} -- "${line.slice(0, 70)}"`);
    }
  }
  assert.equal(checked, 6, 'the six tools whose worked example hands back a CSV');
});

// The quoted-comma case the counter above has to get right, so a future CSV cannot slip through it.
test('the field counter reads a quoted comma as one field', () => {
  assert.equal(fields('a,b,c'), 3);
  assert.equal(fields('"x, y",z'), 2);
  assert.equal(fields('"say ""hi"", friend",z'), 2);
  assert.equal(fields(''), 1);
});

// spec-v1886: docs/spec-v1883.md put "1 fill dated outside 2025 is not in this rate" in the band of both
// measures. The CSV is the other surface a reader leaves with, and it said nothing: a plan exporting its gap
// list got "A: no statin fill, on gap list" with the one fact that explains it missing. The dropped fill
// belongs to a member, so it goes in that member's row -- the grain the export already has.
test('a fill dropped for its date is counted in its own member row, in both measures', () => {
  const s = supdMeasure({
    measurementYear: 2025,
    members: 'A, 60, yes\nB, 62, yes',
    fills: 'A, 2025-01-10, diabetes\nA, 2025-04-10, diabetes\nA, 2024-05-01, statin'
      + '\nB, 2025-02-01, diabetes\nB, 2025-03-01, diabetes',
  });
  assert.match(s.band, /1 fill dated outside 2025 is not in this rate\.$/);
  const rows = s.csv.split('\n');
  assert.match(rows[0], /,fills dated outside 2025$/);
  assert.match(rows[1], /^A,yes,,no,yes,1$/, "A's own dropped fill is on A's row");
  assert.match(rows[2], /^B,yes,,no,yes,0$/, 'and B, who had none, reads 0');

  const c = partdConcurrentUseMeasures({
    measurementYear: 2025,
    members: 'A, 70, yes',
    fills: 'A, 2024-01-01, 30, oxycodone, opioid\nA, 2025-02-01, 30, oxycodone, opioid',
  });
  assert.match(c.band, /1 fill dated outside 2025 is not in these tallies\.$/);
  assert.match(c.csv.split('\n')[0], /,fills dated outside 2025$/);
  assert.match(c.csv.split('\n')[1], /,1$/);
});
