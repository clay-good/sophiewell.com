# spec-v1861 — The band sentence, asked in every branch

> Status: **SHIPPED (2026-12-08)**: `probe-band-contradiction` swept its numbers inside the worked example's
> configuration only. Sweeping them in every branch widened it from 695 comparisons to 1,098, and the three
> rows that came back were two sentences worth rewriting and two gaps in the finder's own subject resolution.

## The cross

spec-v1860 crossed the value axis with the branch axis for the finders that read how a figure is **printed**.
This is the same cross for the sentence's own arithmetic: a band sentence is chosen by a branch, so the sweep
now runs once per enum value of every enum field, each with the numeric sweep inside it.

| | before | after |
|---|---|---|
| comparisons read | 695 | 1,098 |
| contradicted | 0 | 0 (three rows read, two sentences rewritten, two finder rules added) |

## The two sentences

```
PAED 12: emergence delirium by the cutoff of 10 or more; below the stricter cutoff of more than 12 ...
PAED 12: emergence delirium by the cutoff of 10 or more; at or below 12, the stricter cutoff some studies use.
```

A cutoff "of more than 12" that a score of 12 is "below" is correct and hard to read; the band now states the
side the score is on. (`paed-delirium`)

```
The Injectafer label gives the single-dose alternative for adults weighing 50 kg or more only. Under 50 kg ...
At 17.5 kg the Injectafer label does not give the single-dose alternative, which is for adults weighing
50 kg or more. Under 50 kg its course is 15 mg/kg in two doses.
```

The answer now opens with the weight the reader entered, instead of describing a rule and leaving them to
place themselves in it. (`iv-iron-course`)

## The two finder rules

Both are about **which figure a line is about**, which the header already calls the hard part — this is its
fourth and fifth draft, and both cases were only reachable once the branch drive started printing sentences
the worked example never prints.

1. **A cutoff restated is not a subject.** "the single-dose alternative is for adults weighing 50 kg or more.
   Under 50 kg its course is 15 mg/kg" writes 50 twice and reports no weight of its own. When the number
   before the line equals the line's own threshold *and* the text before it already quoted that threshold as
   "or more"/"or less", there is nothing here to hold the line against. Two comparisons skipped, which is why
   the reach reads 1,098 and not 1,115.

2. **A new subject between the figure and the line takes the line with it.** "one 400 mg injection, with oral
   aripiprazole 10 to 20 mg" quotes the label's *oral* dose, a quantity the tool never computes, and the 400
   before it is the injection. A preposition and a noun phrase — with, plus, against, versus, alongside — is
   the tell.

## Verification

- `node scripts/probe-band-contradiction.mjs` reports `1098 comparisons read, 0 contradicted`.
- `test/unit/band-contradiction.test.js` gates it at zero and pins both new rules' shapes through the
  exported `subjectFor`.
- `paed-delirium` and `iv-iron-course` unit tests pass with the rewritten sentences.
