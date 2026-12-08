# spec-v1847 — Which figure a line is about

> Status: **SHIPPED (2026-12-08)**: `probe-band-contradiction` reads 695 comparisons, up from 374, and each
> one is now paired with the figure the sentence puts in front of it rather than with the tool's primary
> score. Still zero contradictions. A real parser defect was fixed on the way: a cutoff written with a true
> minus sign was read as positive.

## The gap

[spec-v1844](spec-v1844.md) checked the tool's **primary score** — the first of nine key names — against every
line in the sentence. That is sound while a sentence carries one figure, and wrong the moment it carries two:

```
Non-severe CDI -- WBC 14,400 cells/uL is below the 15,000 threshold and creatinine 1.2 mg/dL is below 1.5.
```

Held against the white cell count, the creatinine's line fails, and the check reported thirteen rows like it
the first time this widening was tried. It also left unread every **other** figure a page prints beside a
band — a urine output in mL/kg/h, a predicted mortality, a daily dose — though 23 such figure/cutoff pairs
sit within 2% of each other at the worked examples alone, which is exactly where a rounding defect lives
(see [spec-v1845](spec-v1845.md)).

## The rule

What every one of these sentences has in common is word order: whatever a line is about is written
immediately before it. So the subject of a line is **the last number there is before it**, and when that
number is not a figure the tool reported, the line is about something the finder cannot see and is skipped.

Four drafts, each discarded by a real answer from the catalog:

| Draft | What broke it |
|---|---|
| the primary score, anywhere in the sentence | the creatinine line above, read against the white cell count |
| the nearest figure inside the line's own clause | lost the canonical shape, where a colon stands between a figure and its line: `Forns index 1.22: below 4.2` |
| fall back to the only figure in the sentence | `Kinetic eGFR 47.22 mL/min; the baseline estimate was 100 (60 or more)` — the 60 is the baseline's band, and the baseline is prose, not a reported figure |
| the last number, full stop | `Surgical Risk Scale 10 (CEPOD 1 + ASA 4 + BUPA 5): a score of 8 or more` — the last term of the score's own sum |

So three qualifications, each from one of those rows: a number inside a bracket the line is not itself inside
is a breakdown and not the subject; a line carrying a unit, written inside it or straight after it, is about
a figure printed in that unit (`Highest BPE code 3: a pocket of 3.5 to 5.5 mm` names a depth, and the 3 is a
code); and a figure whose own key name says it is an **ordinal** — a grade, a code, a stage, a level — is
never the subject of an arithmetic line, because these sentences compare an ordinal by name and the line
beside it belongs to the measurement that put it in that grade.

## The parser defect

`who-growth-zscore` prints "WHO flags a weight-for-length z below −5 or above +5 as likely a measuring or
entry error" with a true minus sign, U+2212. The number pattern accepted only an ASCII hyphen, so the cutoff
read as **+5** — which is how the finder came to hold a z of −11.63 against "or above +5". Beyond the false
row, that means every negative cutoff in the catalog was being read with the wrong sign, so a genuine
contradiction at one would have passed. Both the pattern and the legend rule see it now.

## Reach

695 comparisons, against 374 before, and reach is what the report prints every run: a parser can be
quietened into silence, and silence is what a clean catalog looks like too. `band-contradiction.test.js`
drives each rule above over the sentence that produced it, in both directions. Negative-tested end to end by
moving `forns-index`'s band edge: four contradictions, gate fails.
