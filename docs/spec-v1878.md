# spec-v1878 — `Number('')` is 0, in three places that bill people

> Status: **SHIPPED (2026-12-09)**: a blank field was read as the figure zero in three tools. One of them
> reversed a finding a pharmacy would take to its PBM.

## The shape

`Number('')` is `0`, and `0` passes every "is it a number, is it non-negative" check written after it. So a
field a reader left blank — a line that did not copy, a column a remittance left empty — arrived as a
confident zero. docs/spec-v1868.md closed this for a body weight in a health record; these are the same trap
in three tools that handle money.

docs/spec-v1877.md found the first by branch coverage. The other two were found by looking for its shape.

## 1. The appeal worklist's amount

`REF, medicare, 2026-10-01, , 60` — an amount that did not paste — was read as a denial of **$0**, and the
band stated the worklist's total with that claim missing from it: *"2 claims still appealable, $5,000.00 in
all"* when only one of the two had a figure. A biller gets a total they can act on and no sign anything is
absent. A blank is now a refusal naming the line, which is what every other field on that line already did.

## 2. The MAGI household's age and income

Same parse, higher stakes: a blank income made a household member earn **nothing**, and a blank age made an
adult a **newborn** — both inputs to a Medicaid eligibility answer under 42 CFR 435.603. The income's own
refusal reads *"enter the annual MAGI income as a number (0 if none)"*, so the rule was already written down;
the code just did not enforce it.

## 3. The pharmacy effective rate's ingredient cost

This one changes a verdict. Three generic claims at AWP $100 each, two paid $20 and one with a blank
ingredient cost, against an 85% guarantee:

| | Claims | Achieved discount | True-up |
|---|---|---|---|
| **Before** | 3 | 86.67% | **−$5** — the pharmacy beat its guarantee, nothing owed |
| **Now** | 2 | 80.00% | **+$10 owed**, and the left-out row is reported |

A blank summed as $0 makes the pharmacy look like it bought cheaper than it did. The row is now left out by
the module's own existing guard and counted in its own existing note — *"a number that could not be read"* —
so the fix is one word, `NaN` where it said `0`.

**A blank in an add-on column is still nothing added.** A dispensing fee, a concession or an acquisition cost
left blank reads as zero, because dropping a good claim over an unstated add-on would be worse than reading
it as none. Only the two figures the rate is computed *from* are held to "stated or not read".

## A thousands separator, while here

Two of these three strip `[$,]` from the figure, which anticipates `$1,200` — but the line is split on commas
*first*, so a grouped amount arrives as an extra field and the reader was told their line had the wrong
number of items. They wrote the figure the way the code was trying to accommodate. Both now add a sentence
when the line holds a grouped number: *"A comma inside an amount is read as the start of the next field:
write 1200, not 1,200."* A line that is simply short still gets the plain message.

## Verification

Five tests across `test/unit/appeal-worklist-v1516.test.js`, `magi-household-v1507.test.js` and
`pharmacy-effective-rate-v1638.test.js`, each with the figures above. 20,376 unit tests in all, lint's 25
gates.
