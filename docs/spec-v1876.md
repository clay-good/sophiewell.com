# spec-v1876 — The segments that arrive without their parent

> Status: **SHIPPED (2026-12-09)**: three conditions in the X12 readers that no fixture had ever made true.
> All three are **correct**. None was asserted, so a refactor could have lost any of them in silence.

## How they were found

docs/spec-v1875.md established that every file under `lib/` is loaded by the unit suite, which retires "a
module no test exercises" as a vein. The sharper question is the one line coverage cannot answer: **which
conditions does no fixture make true?** Eighteen lib modules run at least 95% of their lines while taking
under 72% of their branches. In the X12 readers, those branches are all the same shape — a segment that
arrives without the parent segment the standard nests it under.

## What each one does, now asserted

| The file says | Read as | Why that is right |
|---|---|---|
| `ST` with no `GS` before it | the set is counted, under a group with `gs01` and `gs08` empty | `lib/file-kinds.js` prints those as "missing" and matches no version row, so the tool never guesses a format the envelope did not state |
| `IK4` with no `IK3` before it | the element error is kept in full; the segment row around it names nothing | the element error is real data; the empty segment row is dropped from the segment column by `rowsFor`'s `filter((e) => e.segment)`, so no reader is shown a bare `@` |
| `DTP` with no `EB` before it | a coverage row marked `reported` — **not** `active` | a date is not a benefit. Nobody is told coverage is in force on the strength of a bare date, and `summary.activePeople` stays 0 |
| `MSG` on a benefit | kept in order, in the `messages` column | it is often the only sentence in the file that explains the codes above it, and it reaches both the preview table and the CSV |

The 271 test drives the last one through `run()` rather than reaching for the unexported `rowsFor`, so what
it asserts is what a reader is actually handed.

## Method, for the next session

Line coverage says whether a module was exercised. **Branch coverage says which of its decisions nobody
made.** Read the uncovered line numbers exactly: the report's `170` for `x12-271-v1515.js` was the `MSG`
branch, not the `DTP` branch two lines above it, and the two look alike enough that a glance gets it wrong.

Line coverage of all three files is now 100%, and branch coverage moved: `x12-envelope.js` 70.97% → 72.73%,
`x12-999-v1515.js` 57.80% → 59.09%, `x12-271-v1515.js` 68.39% → 70.25%.

## Verification

Four tests added across `test/unit/x12-envelope.test.js`, `x12-999-v1515.test.js` and
`x12-271-v1515.test.js`. 20,368 unit tests in all, lint's 25 gates.
