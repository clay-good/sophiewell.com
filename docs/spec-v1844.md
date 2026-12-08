# spec-v1844 — The two halves of an answer must agree

> Status: **SHIPPED (2026-12-08)**: `probe-band-contradiction` reads every comparison a tool's own answer
> makes about the figure it just reported and reports zero contradictions across the catalog. It runs inside
> `test/unit/finder-ledgers.test.js`, so a band edge that stops matching the sentence printed beside it now
> fails CI.

## The gap

Almost every tool answers in two halves that have to agree: a figure it computed, and a sentence naming the
line that figure fell on.

```
Forns index 1.22: below 4.2 -- significant fibrosis is ruled out
MRC sum 48/60: at or above 48 -- ICU-acquired weakness is not met
Hemodialysis recommended (EXTRIP). Read against a salicylate of 110 mg/dL -- over 100 mg/dL
```

The figure is computed; the sentence is written by hand. Nothing checked that they say the same thing. Thirty
finders cover what a tool does with an input — a blank, a negative, an impossible value, a value past its
envelope — and none covered what a tool says about its own output. A cutoff edited in one place and not the
other, or a `<` where the source reads `<=`, prints a contradiction in a single line: a value of 4.3 under the
words "below 4.2". A reader sees both halves at once, which is exactly why this is worth a gate.

## What it asks

For each tool, from the worked example and then with each numeric field driven across a spread of its value
**and to each cutoff the tool's own prose names, one step either side** (which is where an edge is written
wrong), parse every comparison in the answer's prose and flag one only when the figure the sentence reports
does not satisfy it.

## The result: zero, and the four rounds it took to believe it

The catalog is clean. Getting there was four runs, and every row in the first three was the finder being
wrong rather than a tool being wrong — the pattern [spec-v1793](spec-v1793.md) named, where the finder is the
defect. They are recorded here because each one is a rule about how these sentences are written:

| Run | Rows | What they were |
|---|---|---|
| 1 | 131 | the claim's own cutoff was read back as a value satisfying it, so every sentence agreed with itself; and negated comparisons ("is **not** over 11.75%"), where the figure failing the line is the point of the sentence |
| 2 | 51 | "over" meaning *across* ("12 steps over 339.38 minutes"); statute cites ("Under 4712(b)"); label tables listing the rows a value fell *between*; a target printed beside a measurement that has not met it |
| 3 | 40 | "at or above 48" read as the strict `>`; cutoffs carrying a unit of time or a count of things ("survival under 3 weeks", "burden over 2 drug(s)") |
| 4 | 48 | the instrument's **legend**, which states every band at once ("below 7 mild, 7 to 10 moderate, 11 or more severe") so one of them always disagrees with the figure; and a grade counted over items ("36 (29%) scored 3 or more") |
| 5 | **0** | — |

Two decisions shaped what it can see. The first draft asked whether *any* number the tool reported or was
given satisfied the comparison; in a tool with six inputs some input nearly always sits below a cutoff by
accident, so a contradicted band was masked by an unrelated field. The question that has an answer is
narrower: the subject is the tool's own primary figure, and a sentence is read only when it actually prints
that figure. And a cutoff counted in time, in people or in things is skipped, while a cutoff in a unit of
measure is kept — a reported figure often *is* one, and dropping those would have cost most of the reach.

## The gate

Two tests, because a parser that has been quietened says nothing in exactly the way a clean catalog does:

- `finder-ledgers.test.js` runs the finder and fails on any row, with no ledger — there is nothing to judge.
  Its report prints the number of comparisons it **read**, so a change that narrows its reach to nothing is
  visible rather than silent.
- `band-contradiction.test.js` drives the parser over the sentences that taught it each rule above, in both
  directions: the noise cases stay quiet, a real cutoff is still read, and a figure printed under a line it
  did not clear is still reported.

Negative-tested end to end by moving one band edge (`forns-index`, `score < 4.2` to `score < 6.0`): the
finder reports four contradictions and the gate fails.
