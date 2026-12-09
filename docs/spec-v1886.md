# spec-v1886 — The other surface a reader leaves with

> Status: **SHIPPED (2026-12-09)**: the export checked against the band it sits beside, two columns added,
> and one invariant that would have caught this spec's own first draft.

## The question

docs/spec-v1883.md put *"1 fill dated outside 2025 is not in this rate"* into the bands of two CMS measures.
A band is what a reader sees. **The CSV is what they leave with** — and docs/spec-v1877.md found a receipt
stating a coinsurance rate the read had dropped, because the two surfaces computed it by different rules. So
the same question belongs here: does the export say what the band says?

Six tools hand back a CSV from their worked example. Four of them are tools whose bands changed this week.

| Tool | The export |
|---|---|
| `mtm-service-clock` | **already right** — `in denominator,reason left out` reads *"no, under 18 at the start of the year"* |
| `supd-measure` | said nothing |
| `partd-concurrent-use-measures` | named the member-level exclusion but not the dropped fill |
| `antibiogram-builder` | said nothing — and reported *2 isolates* where three rows were pasted |

`mtm-service-clock` shows the shape the others needed: the exclusion is a property of a row the export
already has.

## The fix, on the grain the export already has

A dropped fill belongs to a **member**, and the member has a row. So the count goes there:

```
member,in denominator,reason left out,statin fill,on gap list,fills dated outside 2025
A,yes,,no,yes,1          <- A's statin fill was dated 2024
B,yes,,no,yes,0
```

Without it, a plan exporting its gap list read *"A: no statin fill, on gap list"* with the one fact that
explains it missing. Both measures now carry the column; the rate and the tallies are untouched.

## The one judged

`antibiogram-builder` is **not** fixed here, and the reason is the export's grain rather than its honesty. Its
CSV is one row per organism and agent. A dropped row knows its organism, so a per-organism count is possible
— but it would repeat on every agent row of that organism, and a reader summing the column would overcount
their own dropped isolates. An export that invites a wrong total is worse than one that is silent where the
band is not. The band carries the count (docs/spec-v1882.md, docs/spec-v1883.md); a per-isolate export would
be its own change.

## The invariant, which this spec needed itself

**A header of six columns over rows of five.** That was this spec's first draft: the header was widened and
the row mapper was not. Nothing in the suite would have said so, because a CSV is checked by reading it — and
every cell after the gap would have been read under the wrong column name by any spreadsheet that opened it.

Every CSV a tool hands back is now asserted rectangular, counting fields by the quoting rules `csvText`
writes by, since a quoted cell may hold a comma. The field counter has its own test for that case, so a
future CSV cannot slip through the thing doing the checking.

## Verification

`test/unit/csv-out.test.js`: both new columns with the fill on its own member's row and 0 for the member who
had none, the pre-existing exact-text assertion updated with the reason in a comment, rectangularity across
all six exports, and the field counter against a quoted comma. 20,403 unit tests, lint's 25 gates, 495 MCP
tests, a11y, data:verify, sbom, build, and `example-correctness.spec.js` on chromium.
