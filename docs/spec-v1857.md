# spec-v1857 — Asking the ledger's questions in every branch

> Status: **SHIPPED (2026-12-08)**: three finders asked their question only in the branch a calculator's
> worked example takes. Re-asking it with each enum field moved to each of its values doubled their reach and
> returned two fields, both read and judged. `nnt-arr`'s doubled full stop is fixed.

## The limit

spec-v1855 and spec-v1856 widened two finders along one axis: the **values** a numeric field is driven to.
This is the other axis. A calculator with an enum field has a branch per value, and a guard written inside one
branch cannot be seen from another — which is exactly how spec-v1849's finder reached zero after fourteen
fixes and still missed `blood-compat`'s plasma branch, the twin of the one just fixed.

Three finders drove numeric fields from the worked example's own configuration and nothing else:

| Finder | Asks | Reach before | Reach after |
|---|---|---|---|
| `probe-shared-result` | does an answer hand back the data every later answer is built from? | 36,833 holders | 84,175 |
| `probe-blank-as-zero` | does a blank read exactly as an entered 0? | 386 fields answered alike | 11,100 driven |
| `probe-negative-as-zero` | does a negative read exactly as 0? | one configuration | every enum value |

Each now builds the worked example plus one configuration per enum value, reports a field once whichever
configuration reached it, and still runs in under fifteen seconds.

## What came back

`probe-shared-result` and `probe-negative-as-zero` are still at zero, which is now a claim about 2.3 times as
many answers: the spec-v1849 and spec-v1850 copies hold in every branch, not only in the example's.

`probe-blank-as-zero` returned two fields, and both were read and judged rather than changed:

- **`ghent-marfan`, the aortic root Z score.** With ectopia lentis and an FBN1 mutation known to be associated
  with aortic disease, rule 4 diagnoses Marfan syndrome with no aortic measurement at all, and the answer names
  that rule. A Z of 2 or more would add rules 1 and 2 to the list and change no diagnosis. Where the Z does
  decide — ectopia lentis **without** that mutation — a blank is already refused, and says why.
- **`levodopa-equivalent-dose`, immediate-release levodopa.** A blank formulation field means the drug is not
  prescribed, which is what a zero dose of it is. The answer says what it counted: "300 mg a day, from 1 item",
  with pramipexole listed and no levodopa line. Where a COMT inhibitor is entered, which scales the levodopa it
  is taken with, a blank levodopa is refused instead.

## Also fixed

`nnt-arr` printed two full stops in a row when the control event rate was 0%: "Relative risk undefined
(control rate 0%).. NNT/NNH = 1/|ARR|". The first was inside the branch's own string and the second was the
sentence's. Found by a sweep for prose hygiene over every answer — which is otherwise **not** worth a finder:
130 rows, and all but this one were correct English the regexes could not read ("above 6.9 rules it in;",
"height 70 in.", "a doubling dilution (1, 2, 4, 8, ...)", "a doubling time is undefined").

## Verification

- `node scripts/probe-shared-result.mjs` reports `84175 array(s) and object(s) across 2344 calculator(s) read,
  0 handed back live`.
- `node scripts/probe-blank-as-zero.mjs` reports `0 field(s)` with two judged rows and
  `Reach: 11100 filled number field(s) driven`.
- `node scripts/probe-negative-as-zero.mjs` reports `0 field(s) ... 5 judged`.
- `test/unit/finder-ledgers.test.js` gates all three, and requires each judged reason to read.
