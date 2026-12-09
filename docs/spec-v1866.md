# spec-v1866 — A figure the file stated, in a shape the reader dropped

> Status: **SHIPPED (2026-12-08)**: a real CARIN inpatient claim whose plan-paid amount was quoted as
> `"620.00"` answered with that figure **missing** and the rest of the claim printed. The two readers in this
> repo disagreed about the same shape, which is what made it one rule.

## What the reader saw

Driving a fixture claim's `Money.value` through the shapes a non-conformant export writes:

| `amount.value` | Before | After |
|---|---|---|
| `62000` (conformant) | `planPaid=62000` | `planPaid=62000` |
| `"620.00"` | `planPaid=null` | `planPaid=62000` |
| `{ amount: 620 }` | `planPaid=null` | refused: *This file's planPaid amount is an object, not a number…* |
| `"N/A"` | `planPaid=null` | refused: *…is "N/A", not a number…* |
| `true` | `planPaid=null` | refused: *…is the value true, not a number…* |
| absent | `planPaid=null` | `planPaid=null` |

`cents` read `typeof v === 'number' ? Math.round(v * 100) : null`, so **an unreadable figure became an absent
one**, and the surface prints an absent figure as one the file never stated. The file stated $620.00.

## Why a quoted number is read, not refused

Because this repo had already decided it. `lib/record-fhir.js`'s `quantity` reads `Number(q.value)` and has
always taken `"1.1"` from a reader's record. Two readers of one shape disagreeing — one reading it, one
quietly dropping it — is the "one rule written twice" vein, so `asNumber(value, what)` in `lib/num.js` is now
the single rule: absent stays absent, a clean numeric string is the number, and anything else present is
refused in a sentence naming the figure as the file names it.

## Left open, named

`record-fhir`'s `quantity` returns null for a `valueQuantity` whose value is an object, and `readFhir` has no
channel for *"one observation could not be read"* — it returns observations and nothing else, so one
unreadable row in a record of thousands disappears without a word. Giving it that channel reaches
`record-read.js`, the record surface and its tests, which is a change of its own and not this one.

## Verification

`test/unit/carin-eob-reader.test.js` drives the fixture's stated figure through all six shapes: the quoted
number must survive as the same figure, each unreadable shape must refuse with the figure named and without
`NaN` in the sentence, and an absent figure must stay absent. 20,349 unit tests pass.
