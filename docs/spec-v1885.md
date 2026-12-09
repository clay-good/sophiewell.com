# spec-v1885 — Two questions asked of the record readers, and two clean answers

> Status: **SHIPPED (2026-12-09)**: **no defect found.** Two questions measured, both clean, both now
> invariants in the unit suite so that today's answer is not left to luck.

## Why ask here

Four finders now hold the "a row went in and nothing came of it" question at zero
(docs/spec-v1879.md, docs/spec-v1881.md, docs/spec-v1882.md, docs/spec-v1883.md, docs/spec-v1884.md). Three
of the five drive **worked examples**, so they only reach the 47 tools whose input is a pasted list, and the
fourth is a static read of `lib/`. The record readers — the FHIR, C-CDA and Apple Health files a reader
uploads — have no runtime finder at all, and docs/spec-v1867.md through docs/spec-v1874.md say that is where
the richest defects have been.

So the question was put to them directly. Twice. Both times the answer was that the readers are already
right, which is worth recording as plainly as a defect would be.

## 1. Does every observation get accounted for?

A reader lifts observations out of a file; the picker chooses one per concept and lists the rest in
`notChosen` with a reason. If those two do not add up to what was read, an observation vanished.

Measured across both readers and all three fixtures: **15 observations, 10 chosen, 5 listed, every time.**

The denominator is the part worth getting right, and the first version of this test got it wrong twice.
`values` holds more than the file put there: `age` and `sex` come from the patient's birth date and gender,
and `bmi` and `egfr` are **computed** from other values. Counting those made 15 observations balance to 17.
The test now derives the concepts an observation could have filled from the concept map's own codes, so
nothing is hardcoded — a concept counts only if some observation in the file carries a code for it. It also
checks that every reason is a sentence rather than an empty string, and that `unreadable` stays its own
count (docs/spec-v1868.md).

## 2. Can a value reach a field in the wrong unit?

`record-units.js`'s `toField` converts a concept's value into the field's unit and returns `null` when it
cannot, so the field is left unfilled rather than filled wrongly. One line is the exception:

```js
if (!fieldUnit) return value;     // the concept's own unit, passed straight through
```

That is right for a dimensionless concept and silently wrong for any other. A field wanting mg/dL, tagged
with a concept held in mmol/L and declaring no unit, would be prefilled with the mmol/L figure — no
conversion, no refusal, nothing on screen.

Measured: **58 tagged non-derived fields, 57 declaring a unit**, and the one that does not is MELD-Na's INR —
a ratio, canonical unit `1`, with nothing to convert. The invariant now fails if a tagged field has no unit
unless its concept is dimensionless, and separately pins that the only bare field is still that one, so the
exemption cannot quietly widen.

## Why a clean result is worth a spec

docs/spec-v1875.md retired "a lib module no test exercises" as a vein by measuring it, and that measurement
has saved the loop from re-digging it since. The same applies here: the reader family is the most tempting
place to go looking, and these two questions are now answered, with the answers pinned rather than
remembered. The next question asked of the readers should be a different one.

## Verification

20,400 unit tests, lint's 25 gates, 495 MCP tests, a11y, data:verify, sbom, build. No library file changed,
so no example or displayed figure moves.
