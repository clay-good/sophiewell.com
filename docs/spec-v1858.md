# spec-v1858 — The rest of the ledger, asked in every branch

> Status: **SHIPPED (2026-12-08)**: the three remaining finders that drove a numeric field from the worked
> example's configuration alone now ask their question in every branch a calculator has. One field came back,
> was read, and is judged; no library changed.

## What was widened

spec-v1857 did this for `probe-shared-result`, `probe-blank-as-zero` and `probe-negative-as-zero`. These are
the three left that take one configuration and vary one number inside it:

| Finder | Asks | Reach now |
|---|---|---|
| `probe-impossible-as-zero` | does an impossible value score exactly as 0? | 4,457 fields where 0 moves the answer |
| `probe-sign-flipped` | does a negative read as its absolute value, or as absent? | 12,462 fields with a positive example value |
| `probe-entered-asked-for` | does an impossible value get asked for again as though blank? | 10,891 fields |

Each builds the worked example plus one configuration per enum value, reports a field once whichever
configuration reached it, and runs in under two seconds.

## What came back

`probe-impossible-as-zero` and `probe-entered-asked-for` are still at zero.

`probe-sign-flipped` found `ghent-marfan`'s aortic root Z score read, in one branch, exactly as the field left
blank. It is the same fact spec-v1857 judged for the same field in `probe-blank-as-zero`, which is itself worth
noting: **two finders asking different questions found the same branch**, which is what a widened drive looks
like when it is working.

With ectopia lentis and an FBN1 mutation known to be associated with aortic disease, rule 4 diagnoses Marfan
syndrome with no aortic measurement at all:

```
Z = -3   Marfan syndrome — rule 4: ectopia lentis with an FBN1 mutation known to be associated with aortic disease.
blank    Marfan syndrome — rule 4: ectopia lentis with an FBN1 mutation known to be associated with aortic disease.
Z = 3    Marfan syndrome — rule 1: aortic root dilatation and ectopia lentis; rule 2: ...; rule 4: ...
```

A Z of -3 and a blank Z give the same answer because neither satisfies an aortic rule, and the answer names
only the rule it used. Where the Z decides — ectopia lentis **without** that mutation — a blank is refused and
says why, and a negative Z is used as entered.

## The shape of this program, finished

Six finders, two axes, three specs:

| Axis | What it was | What it is | Found |
|---|---|---|---|
| The values a field is driven to (spec-v1855, spec-v1856) | 7 counts; one ceiling | 24 counts; a spread below the ceiling | 4 defects, then 19 figures |
| The branch the question is asked in (spec-v1857, spec-v1858) | the worked example | every enum value of every enum field | 3 fields, all judged |

The first axis found defects; the second found branches where a field does not matter and said so. Both are
worth having, and neither was visible from a report that said zero.

## Verification

- `node scripts/probe-impossible-as-zero.mjs` reports `0 field(s) ... 4 judged` and `Reach: 2348 calculators
  ... 4457 numeric fields where 0 changes the answer`.
- `node scripts/probe-sign-flipped.mjs` reports `0` in both sections, `3 row(s) judged`.
- `node scripts/probe-entered-asked-for.mjs` reports `0 say exactly what a blank field says`.
- `test/unit/finder-ledgers.test.js` gates all three and requires each judged reason to read.
