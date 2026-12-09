# spec-v1873 — "Less than 0.2" read as 0.2

> Status: **SHIPPED (2026-12-09)**: a lab result the laboratory did not measure exactly — a TSH `<0.01`, a
> viral load `<20`, a ferritin `>2000` — was read as that figure exactly, and offered to every tool that
> takes it, with its date, as if measured.

## What it did

FHIR's `Quantity.comparator` is how a laboratory says *this is a bound, not a value*. `record-fhir`'s
`quantity()` read `value` and `unit` and dropped it:

| `valueQuantity` | Before | After |
|---|---|---|
| `{ value: 1.1, unit: 'mg/dL' }` | creatinine 1.1 | unchanged |
| `{ value: 0.2, comparator: '<' }` | **creatinine 0.2** | not used: *The lab reported it as less than 0.2 mg/dL, which is a bound, not a value.* |
| `{ value: 2000, comparator: '>=' }` | **2000** | not used, in the same words with "at least" |
| `{ value: 1.1, comparator: 'ad' }` | 1.1 | 1.1 — not a comparator FHIR defines, so it is not one |

A creatinine of exactly 0.2 gives an eGFR computed from a bound, and the panel shows it as the value found.
The direction matters: a `<` creatinine inflates an eGFR, and a `>` ferritin or CRP moves a band.

These are not edge cases. `<0.01`, `<20`, `<0.3`, `>2000` are how ordinary results come back from ordinary
laboratories.

## Where the rule went

`quantity()` carries the comparator when it is one of the four FHIR defines, and `record-pick` sets the
result aside with a reason the panel already shows — the same mechanism the unreadable date uses
(docs/spec-v1869.md). It is **not** counted as unreadable (docs/spec-v1867.md): the reader read it perfectly
well, and what it says is that nobody measured the number.

A bounded result is still worth seeing, which is why it is a `notChosen` row with the laboratory's own
wording rather than a silent drop.

## Left open, named

`record-ccda`'s `PQ` has no comparator attribute; HL7 bounds a result with `IVL_PQ` low/high elements
instead, which this reader does not read at all today. Reading them is a change of its own.

## Verification

`test/unit/record-readers.test.js`: a measured result carries no comparator and still fills its tool; each of
the four comparators reaches the picker, fills nothing, is **not** counted as unreadable, and is explained in
the laboratory's own terms; and a comparator FHIR does not define is ignored. 20,356 unit tests, lint's 25
gates.
