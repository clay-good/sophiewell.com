#!/usr/bin/env node
// spec-v1750: a date that is not one, or not one of ours, used as given.
//
// lib/num.js keeps the house date rule (`ymdFault`: the shape, the 1900-2100 window, the calendar) and the
// wall-clock parser (`wallClockUtc`). This sets every date and date-time field in the worked examples to 30
// February, month 13, and the year 1850 (keeping any time part), and every HH:MM field to 25:00, 12:75 and
// 24:30, and -- spec-v1870 -- to a date in another shape altogether ('2026/01/02', '20260102',
// 'not a date'), and lists the tools that still answer. spec-v1750 found 16 of 714 date probes answering (twelve
// copies of one parser with no year window, a rabies schedule, an iMID start date read as missing).
//
// Measured and NOT added, spec-v1871: crossing this with the branch axis (every non-example enum value, the
// way spec-v1858 widened the other finders) drives 5,964 probes and 231 answer -- and all 231 are the same
// answer the branch gives with its own valid date, byte for byte. In those branches the field is never read,
// and a date is refused exactly when it is read, which is the behaviour to keep. Nor does a date field set
// to a single space find anything: 82 of 238 answer, every one of them optional, every one identical to the
// same field left blank. Two clean negatives; no need to run either again.
//
// Asserts nothing; prints a report.
//
//   node scripts/probe-impossible-dates.mjs

import { META } from '../lib/meta.js';
import { computeCalculator } from '../mcp/tools.js';
import { allCalculators } from '../mcp/catalog.js';

const DATE = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/;
const TIME = /^\d{2}:\d{2}$/;
let rows = 0;
let probes = 0;
for (const t of allCalculators()) {
  const ex = META[t.id]?.example?.fields;
  if (!ex) continue;
  const base = computeCalculator({ id: t.id, inputs: { ...ex } });
  if (base.valid === false) continue;
  for (const f of (t.fields || [])) {
    const v = String(ex[f.dom] ?? '');
    let bads = [];
    // spec-v1870 widened this from "a day that does not exist" to "not a date of ours at all": a date field
    // reached from an agent or a prefilled link takes whatever string is sent, and `.slice(0, 10)` of a
    // string that is not a date is what made a record's date read as '[object Ob' (docs/spec-v1869.md).
    // NOT here, deliberately: '01/02/2026' and '2026-1-2', which lib/pa/date.js accepts on purpose and reads
    // month-first, the American way. 44 modules take dates from US notices and statutes written that way.
    // Nor '2026-01-02-T09:00': erisa-claim-clock slices a date field to ten characters, so it reads that as
    // January 2, which is the only day it could mean. And a field is not a file: record-fhir reads a
    // basic-form 20260102 from an export that writes it that way (docs/spec-v1869.md), while a field whose
    // shape is stated as YYYY-MM-DD, and which a browser fills from a date picker, refuses it.
    if (DATE.test(v)) {
      bads = ['2026-02-30', '2026-13-01', '1850-06-01', '2026/01/02', '20260102', 'not a date']
        .map((d) => d + v.slice(10));
    }
    else if (TIME.test(v)) bads = ['25:00', '12:75', '24:30'];
    for (const bad of bads) {
      probes++;
      const r = computeCalculator({ id: t.id, inputs: { ...ex, [f.dom]: bad } });
      if (r.valid === false) continue;
      rows++;
      const o = r.result || {};
      console.log(`${t.id}\t${f.dom}\t${bad}\t${String(o.bandLabel || o.band || o.text || '').slice(0, 90)}`);
    }
  }
}
console.error(`${rows} of ${probes} impossible dates or times still answer.`);
