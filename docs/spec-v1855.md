# spec-v1855 — The finder stopped at the counts it typed in

> Status: **SHIPPED (2026-12-08)**: `probe-plural-agreement` (spec-v1853) drove each numeric field to seven
> values and read 66,061 answers. The count a sentence prints is often not the count entered, so four defects
> sat behind that drive. It now drives 24 values, reads 183,905 answers, and is at zero again.

## How it was found

`test/integration/examples-that-rot.spec.js` carries, in a comment, an old example of an expectation that had
gone stale: `"Current gestational age: 87 weeks 1 days"`. The sentence is fixed and the comment is history —
but the shape of it was live somewhere else. `robinson-crl-dating` turns a crown-rump length of 10 mm into:

```
Robinson-Fleming gestational age 7 weeks 1 days (50 days) from CRL 10 mm.
```

spec-v1853's finder never asked it. Its drive was `[0, 1, 2, 3, 7, 30, 1.5]` — the counts a reader types — and
this tool's count is the **remainder of a division** the library does. No crown-rump length in that list
leaves one day over.

## The rule the drive was missing

A count in a sentence comes from one of three places, and only the first was being driven:

| Where the count comes from | Example |
|---|---|
| The field, as entered | "Fever 1 days" from a fever of 1 day |
| A figure derived from the field | "7 weeks **1 days**", the remainder of 50 days ÷ 7 |
| A count of something the library built | "1 of 1 units" — the vials a dose uses |

So the drive is now 0 to 13, then 15, 20, 25, 29, 30, 31, 50, 60, 100 — 24 values per numeric field, 183,905
answers across 2,348 calculators, and the run still takes about five seconds. The low integers are there
because a derived remainder is small; the spread above them because a derived count is not.

## What that found

| Tool | What the reader saw |
|---|---|
| `robinson-crl-dating` | `gestational age 7 weeks 1 days (50 days)` |
| `drug-wastage` | `the dose uses the full vial(s) (1 of 1 units)` |
| `sawchuk-zaske-dosing` | `half-life 1 hours`, and `every 1 hours predicts a peak of…` |

One row is judged, not fixed: `gerontonet-adr-risk` prints "5 drugs: 0 or 1 points", where the number covers
two possible scores at once and the plural is the plural of a pair. The library already decides the
single-score case in the same expression, so it had thought about this and was right.

## The lesson, for the next finder

This is the third thing spec-v1853's finder was wrong about, and the first two were fences — rows it reported
that were not defects. This one is the opposite and the more expensive kind: **a quiet report that means the
question was not asked**. "Clean" is a claim about reach, and the reach of a finder that drives a field is the
set of values it drives, not the set of figures the catalog can print.

## Verification

- `node scripts/probe-plural-agreement.mjs` reports `183905 answer(s) across 2348 calculator(s) read, 0
  figure(s) that do not agree with the word beside them`, with three judged rows.
- `test/unit/plural-agreement.test.js` pins the gestational age and the wastage sentence at a count of one.
- `test/unit/finder-ledgers.test.js` gates the finder at zero and requires each judged reason to read.
