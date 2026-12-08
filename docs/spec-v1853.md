# spec-v1853 — "Fever 1 days"

> Status: **SHIPPED (2026-12-08)**: 87 answers across 81 calculators printed a count of exactly one with the
> plural noun beside it, and one built its ordinals by appending "th" and said "the 1th of 1 times". `plural`
> and `ordinal` in `lib/num.js` are the two rules, and `probe-plural-agreement` — gated in
> `test/unit/finder-ledgers.test.js` — is what found them and keeps them fixed.

## The defect

A generated sentence carries the plural because the plural is the common case. Nobody reads the answer at a
count of one, so nobody saw these:

| Tool | What the reader saw |
|---|---|
| `kawasaki-criteria` | `Fever 1 days + 4/5 principal features` |
| `mchat-rf` | `At 1 months this is outside the 16 to 30 month range the instrument was validated in` |
| `peds-heparin-nomogram` | `aPTT 1 seconds (row under 50): bolus 1,000 units` |
| `turnaround-time-percentile` | `Mean 1 minutes. The 90th percentile is the 1th of 1 times in order` |
| `koff-bladder-capacity` | `Expected bladder capacity 90 mL for age 1 years` |
| `glucose-supply-quantity-check` | `1 unit of lancets is 100 lancets, so 1 strips is 1 unit` |
| `hiv-pep-occupational` | `1 hours have passed. Prophylaxis should begin as soon as possible` |
| `cs-biennial-inventory` | `a container holding 1 tablets or capsules: not more than 1,000` |

The catalog is not undecided about this. **309 libraries already write the agreement by hand**, inline, as
`${n} day${n === 1 ? '' : 's'}`. `glucose-supply-quantity-check` forgot and remembered in one line, and
`serial-dilution` writes `step${steps.length === 1 ? '' : 's'}` four lines above the sentence that printed
`gives 1 units/mL`. The house style was never in question; these are the files that forgot it.

## The rules

```js
plural(count, word, many = `${word}s`)   // 'day'  |  'days'
ordinal(n)                               // '1st', '2nd', '3rd', '11th', '21st'
```

`plural` reads the count as a number, because a form hands its fields over as strings and the sentence around
it reads them the same way. Anything that is not a count of one takes the plural, a blank and a non-number
included: `-- days` is what those print, and `-- day` would read worse. The third argument is for a noun whose
plural is not the word plus "s" — `plural(n, 'tablet or capsule', 'tablets or capsules')`.

`ordinal` is `ca-apot-calculator`'s own body, which was already right, moved to `lib/num.js` and imported back
— one rule, one place, for the reason at the top of that file. Nothing about its behavior changed.

Six libraries declare a local `plural` of their own that prints the **count as well as** the noun, grouped
(`claims-pct-medicare`, `pharmacy-spread-check`, `mfp-refund-reconcile`, `itemized-bill-check`, `nadac-margin`,
`tic-file-check`). Those are a different shape and they are correct; they were left alone.

## What was fixed

250 printing sites in 81 libraries, 235 of them by wrapping the noun. Four needed more than that, because the
noun came from a variable and not from the sentence:

| Tool | Why |
|---|---|
| `cmea-sales-limit` | `unitWord` was `'tablets or capsules'`, a constant beside a count; it now takes the count |
| `vaccine-interval-validity` | the unit labels are plural because a picklist reads better that way, so the label is singularized at one |
| `serial-dilution` | `units/mL` moves with the count; `%`, `mg/mL` and `mcg/mL` are symbols with no plural |
| `turnaround-time-percentile` | the rank and the percentile were built with `${n}th` |

## The finder, and what it was wrong about twice

`scripts/probe-plural-agreement.mjs` reads every string an answer holds, over the worked example, each enum
value, and each numeric field at the counts a sentence can disagree about (0, 1, 2, 3, 7, 30, 1.5). It reports
a literal 1 followed by a plural count noun, and a number with "th" where English wants "st", "nd" or "rd".
66,061 answers across 2,348 calculators.

The noun list is count nouns only. A mass noun takes no plural — "1 mg", "1 mL" — so it has nothing to
disagree about and reporting it would be noise.

Two fences, each because the draft without it reported rows that are not defects:

1. **The 1 must stand alone.** "At 22+1 weeks" is a gestational age and "the day-1 tablets" are the tablets of
   day 1. Both are correct and both were reported until nothing of `+ - / . ,` or a letter was allowed in
   front of the 1.
2. **The other direction is clean.** A count of two or more with the singular noun was measured over the same
   66,061 answers and is not said anywhere, so only the plural-at-one direction is reported.

Two rows are judged, with their reasons in the finder: `sandvik-incontinence` prints its own scale, where
"amount of leakage (1 drops, 2 small splashes, 3 more)" has 1 as the score and not a count, and
`mra-potassium-dose-check` says "the Inspra label's Table 1 steps 50 mg once daily down to 25 mg", where
"steps" is a verb.

## Verification

- `node scripts/probe-plural-agreement.mjs` reports `66061 answer(s) across 2348 calculator(s) read, 0
  figure(s) that do not agree with the word beside them`.
- `test/unit/plural-agreement.test.js` pins both helpers, including the string counts a form supplies, and
  nine sentences at a count of one — each the tool's own worked example with one field moved to 1.
- `test/unit/finder-ledgers.test.js` gates the finder at zero, requires both judged rows to still be reached,
  and requires each reason to read.
