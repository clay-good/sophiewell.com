# spec-v1860 — Both axes at once

> Status: **SHIPPED (2026-12-08)**: the four finders that read how a figure is PRINTED drove their numbers
> only inside the worked example's own configuration. Driving them in every branch found 14 figures in 13
> libraries, and a new rule in `lib/num.js` for the unit words a reader picks from a list.

## What was missing

Two widenings landed separately:

| Spec | Axis | What it did |
|---|---|---|
| v1855, v1856 | the values a numeric field is driven to | 7 counts became 24; one ceiling became a spread |
| v1857, v1858 | the branch the question is asked in | the worked example became every enum value |

Neither crossed the other. A number was always driven inside the worked example's configuration, so **a
sentence that only one branch prints was never asked to print a large figure, or a count of one.** The reach
numbers said nothing about it: `probe-plural-agreement` read 183,905 answers and was clean.

Crossed, the same four finders read 410,177 answers (raw-float), 209,553 (plural) and 85,055 (money), and
asked a question they had not asked before.

## What they found

| Tool | Printed | Should print |
|---|---|---|
| `opioid-conversion` | `equianalgesic 200000 mg/day`, `start 100000 mg/day` | grouped, as the morphine-equivalent figure beside it already was |
| `calcium-replacement` | `= 27300 mg (1362.3 mEq)` | `27,300` — `fmtInt` did not group while its sibling `fmtNum` did |
| `cmea-sales-limit` | `14400 g of base in this sale` | grouped at the four print sites, the structured value left a number |
| `radiopharm-dispense-volume` | `it contains 100000 mL` | grouped, as the needed volume beside it was |
| `340b-ceiling-price` | `published as $8700000.00` | `$8,700,000.00` — spec-v1854 converted the ceiling price and left the published one |
| `medicaid-work-requirement-check` | `$100000.00` | the last local `money` helper that did not group |
| `cumulative-dose-limit` | `Bleomycin total 1 units` | `1 unit` |
| `chemo-dose-verify` | `1 units/m2`, `ordered 1 units` | `1 unit/m2`, `1 unit` |
| `taper-calendar` | `the smallest dose, 1 units` | `1 unit`, at seven print sites |
| `reconstitution-concentration` | `at 1 units/mL` | `1 unit/mL` |
| `admixture-concentration` | `For 1 units/mL` | `1 unit/mL` |
| `auc-trapezoid` | `terminal half-life 1 hours` | `1 hour` |
| `botulism-antitoxin-dose` | `At 1 years the label gives no dose` | `1 year` |
| `out-of-fridge-discard-date`, `otc-daily-max-check`, `denial-next-step` | `1 days` | `1 day` |

`medicaid-work-requirement-check` is the one no finder reaches: its income sentence is printed only when the
hours fall short, so a reader has to move two numeric fields at once — hours down and income up — and the
finders move one. It was found by grep, after the cross drive had found the reachable ones.

## The new rule: `unitLabel(shown, label)`

A dose unit a reader picks from a list is plural in the list, because a list reads better that way: "units",
"units/mL", "units/m2". Printed after a figure of one it reads "1 units/mL". This is spec-v1853's rule in the
one vocabulary spec-v1853 could not reach, because the word comes from the picklist and not from the sentence:

```js
export function unitLabel(shown, label) {
  const text = String(label);
  return plural(shown, text.replace(/\bunits\b/, 'unit'), text);
}
```

Only "units" inflects; mg, mL, mcg and mEq come back untouched. It takes the figure **as printed**, so the
word agrees with what the reader sees.

## Verification

- `probe-plural-agreement`, `probe-money-format`, `probe-ungrouped-quantity` and `probe-raw-float` all report
  zero, now at the crossed reach; all four are gated in `test/unit/finder-ledgers.test.js`.
- The money finder's pattern was briefly widened from five digits to four and put back: `grouped()` groups
  from 10,000 by spec-v1851's rule, so `$1234.567` is the house shape, not a defect. Three of the six rows
  that widening produced were false, which is the finder being wrong a third time.
- New cases in `test/unit/plural-agreement.test.js`, `test/unit/money-format.test.js` and
  `test/unit/grouped-quantity.test.js`, each pinning the sentence in the branch that prints it.
