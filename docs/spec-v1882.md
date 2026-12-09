# spec-v1882 — The notes said a row was left out; the band did not

> Status: **SHIPPED (2026-12-09)**: one finder for a defect found four times by other means, and the four
> more it found at once. `scripts/probe-note-excludes-band-silent.mjs` reports **zero** and is held there by
> `test/unit/finder-ledgers.test.js`.

## Why this is a finder and not a fifth fix

Four defects in two days were one defect. docs/spec-v1872.md: a voided claim counted in a total.
docs/spec-v1879.md: a resident whose admission date could not be read. docs/spec-v1881.md, twice: a
calibration level with no defined recovery, and an outbreak exposure with no risk ratio.

Every time, **the module knew.** It had a note saying so — written by whoever built it, correct, and
specific. And every time the band, the line a reader reads first, spoke for the whole input while the verdict
had been reached over part of it:

```
notes  "Assigned 0: measured 10.2; recovery is not defined at zero."
band   "All 4 levels within ±3% recovery."          <- four, over three checked
```

Those four were found by two probes asking two *other* questions, one tool at a time. This probe asks the
question itself: for each pasted-list example it blanks and then zeroes each quantity, and reports an answer
whose notes name an exclusion where its band does not. Reach: 47 examples, 748 values driven. The first run
printed **27 rows across five tools.**

## The four

| Tool | The band said | It left out |
|---|---|---|
| `chair-day-planner` | *2 of 3 appointments scheduled … 50% of chair time booked.* | a line it could not read — and **this band already said *"2 do not fit"*** for the other kind of exclusion |
| `antimicrobial-day-counter` | *1 antimicrobial day and 3 days present, facility-wide inpatient.* | a stay with no date out, in a figure that goes to NHSN |
| `antibiogram-builder` | *Antibiogram of 2 first isolates … 0 duplicates removed.* | an undated isolate — while **naming the duplicates it removed on purpose** |
| `mtm-service-clock` | *completion 1 of 1 (100%).* | one of two enrollees, excluded from CMS's denominator |

The chair planner is the one that settles it. It carries one exclusion reason in the band already and carried
nothing for the other: the sibling test inside a single module, which is this repo's cheapest proof that
something is wrong rather than merely arguable.

`mtm-service-clock` deserves its own note. The rate is **CMS's**, computed over the enrollees its measure
counts, and it was never wrong. What was wrong is that the band did not say whom it was computed over, so a
plan with two enrollees and one under 18 read **100%** with no sign that half its list was not in the
denominator. The arithmetic is untouched; the sentence is new.

`antibiogram-builder` matters for the same reason by a different route: CLSI M39 asks for 30 isolates of an
organism before a percent susceptible is reported, which makes the size of the denominator the reader's first
question — and the band was answering it with a number that counted only the rows that survived.

## The one that was right

`spo2-arms-accuracy` is the best-behaved band of the five, and it is judged rather than fixed. It reports
**both** figures — the Arms over every pair and the Arms over the pairs inside the range the guidance covers
— each labelled with the range it is over: *"36.82% over all pairs (2.569% from 70% to 100% SpO2 …)"*. The
reader is never told the whole sample passed. They are given the whole-sample figure, which is the honest
one.

## The gate, and how it could go vacuous

The finder's ownership test is a short list of house wordings. That list is the dangerous part: extended to
match whatever each new band happens to say, it would pass everything and gate nothing. A band earns a place
on it by stating **both halves** of the claim — that something was left out, and that the figures do not
include it. One phrase was added here, for `could not be counted` beside `could not be read`, and the
reasoning is written at the list.

## Verification

Four test files, each with the whole input, one exclusion, two, and the branch that was already right (a
capacity exclusion still reading *"1 does not fit"*, a duplicate still reported on its own, a rate with no
denominator at all). 20,389 unit tests, lint's 25 gates, 495 MCP tests, a11y, data:verify, sbom, build, the
finder-ledger gate. Every published example's band is unchanged.
