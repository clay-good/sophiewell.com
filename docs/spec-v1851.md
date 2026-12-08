# spec-v1851 — A dose one glance from ten times itself

> Status: **SHIPPED (2026-12-08)**: nine tools printed a five-digit quantity without the thousands separator
> they use everywhere else. `grouped` in `lib/num.js` is the one rule, and `probe-ungrouped-quantity` — gated
> in `test/unit/finder-ledgers.test.js` — is what found them and keeps them fixed.

## The defect

At four digits the eye reads an ungrouped figure correctly: 1050 mg is 1050 mg. At five it has to count them,
and an acetylcysteine bag of "15000 mg" sits one glance from 1500 and from 150000.

The catalog already prints 31 quantities that wide **with** the separator. These are the ones that escaped it,
and in three cases the library wrote the figure grouped in its own source and printed it bare to the reader —
so the author had already decided which way reads, in the same file:

| Tool | What the reader saw | What the same file wrote |
|---|---|---|
| `nac-dosing` | `bag 1 15000 mg in 200 mL`, `total 30000 mg` | `the three-bag 15,000 / 5,000 / 10,000 mg regimen` |
| `cdi-severity` | `WBC 18000 cells/uL is at or above the 15,000 threshold` | both, in one sentence |
| `nac-attr-stage` | `at or above 10000 ng/L`, `Youden-optimal 10461 ng/L` | `10,000 ng/L`, `10,461 ng/L` |
| `ddd-rate` | `DDDs = 1,200 g ÷ 100000 g` | both, in one sentence |
| `pbm-reimbursement-check` | `pays $4,100,001.50 for 1000000 units` | both, in one sentence |
| `igcccg`, `penn-state-ree`, `hadlock-efw`, `iv-osmolarity`, `opioid-conversion`, `vial-rounding`, `asp-payment`, `radiopharm-dispense-volume` | a marker threshold, a resting energy expenditure, a fetal weight, an osmolarity, a morphine equivalent, a rounded dose, a payment limit, a vial volume | a grouped quantity elsewhere in the module |

## The rule

`grouped(value)` returns the figure with `en-US` separators at 10,000 and above, and the value untouched below
that or when it is not a finite number, so a caller can pass a reading straight through. It is a separator and
not a rounding: `grouped(145737.870501158)` keeps every digit.

Structured output is left alone. `nac-dosing` still reports `bags[0].mg === 15000` as a number; this is about
what is printed, not what is reported.

## The finder was wrong twice first

Two drafts each reported rows that are not defects, and both fences are in the finder now:

1. **232 rows.** Driving a numeric field past the ceiling the catalog declares for it reads back the refusal,
   which quotes the nonsense value: "a serum albumin of 1000000 g/dL is above ~7, beyond…". That is a reader
   being asked to retype, not a quantity this catalog prints. 185 of the 232 were this. Fields are now driven
   to their declared ceiling and no further, and an answer that refuses is dropped.
2. **47 rows.** The library must group a quantity **somewhere itself** — a separator in its own source, or a
   `toLocaleString` call. That is what makes a bare figure a contradiction rather than a style the tool keeps
   throughout. Where a tool is uniformly bare there is nothing here to read as wrong, and 36 rows of a house
   style are not this finder's business.

What is left is answerable without judgement, and the unit is why: a run of five digits followed by `mg`,
`mL`, `cells` or `kcal` is a measured amount, while a CPT code, an NPI, an NDC, a journal page and a DOI
suffix are never followed by one. The finder reads 3,267 answers across the 471 tools that group a quantity
themselves, with no judged ledger.

    node scripts/probe-ungrouped-quantity.mjs
    TOOLS=nac-dosing node scripts/probe-ungrouped-quantity.mjs

## Verification

`test/unit/grouped-quantity.test.js` drives each of the four clearest tools to the entry that produced the
bare figure and asserts the printed sentence, including that `cdi-severity` now writes the reader's WBC the
same way as the threshold beside it. It also pins `grouped` itself: four digits and non-numbers pass through,
and a decimal keeps all of its digits.
