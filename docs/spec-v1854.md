# spec-v1854 — "$21664.50"

> Status: **SHIPPED (2026-12-08)**: four libraries printed money without the separators the other 46 give it,
> and one named its figures in words instead of signing them. `money` in `lib/num.js` is the one rule, and
> `probe-money-format` — gated in `test/unit/finder-ledgers.test.js` — is what found them and keeps them
> fixed.

## The defect

46 libraries declare a local `money` of their own, and every one of them groups the figure and puts the sign
in front of it: `$37,037.01`, `$476,390.00`, `-$1,234.57`. Four did not, and these are the amounts a hospital
checks against a remittance and a manufacturer against a rebate invoice.

| Tool | What the reader saw |
|---|---|
| `drg-payment` | `Base DRG payment = weight 1.5 x wage-adjusted base $6500.00 = $21664.50` |
| `apc-payment` | `Total OPPS payment $120000000.00: each separately-payable APC = weight x $10000000.00 CF` |
| `medicaid-ura` | `Unit rebate amount $19999988.000000: basic $9999994.000000 plus inflation $9999994.000000` |
| `340b-ceiling-price` | `Unit rebate amount $9999991.500000; 340B ceiling price $8.500000 per unit` |
| `anesthesia-units` | `10 units x $100000 = 1000000.00 dollars; 50% for QK = 500000.00 dollars` |

`anesthesia-units` managed both in one sentence: a conversion factor printed raw, and the payment named in
words. Nothing else in the catalog writes an amount that way.

## The rule

```js
money(value, decimals = 2)   // 21664.5 -> '21,664.50'   19999988 at 6 -> '19,999,988.000000'
```

It takes the figure in dollars and returns it **without** the sign, because that is how the call sites are
written — the sign is already in the sentence. `decimals` is 2 for an ordinary amount and 6 for a unit rebate
amount or a 340B ceiling price, which CMS and HRSA publish to six places; the figure's precision is unchanged,
only its separators. Anything that is not a finite number is returned untouched, as `grouped` (spec-v1851)
does.

The 46 local copies were left alone. They are correct, they agree with each other, and several take cents
rather than dollars; consolidating them is not this change's business. They are the evidence for what the
format is.

## The finder, and what it was wrong about twice

`scripts/probe-money-format.mjs` reads every string an answer holds, over the worked example, each enum value,
and each numeric field at its declared ceiling and a few amounts either side of a thousand — 43,854 answers
across 2,348 calculators. It asks two questions: is a dollar amount of five or more digits written with no
separator in it, and is a figure named "N dollars" instead of signed.

1. **Precision is not format.** The first draft also reported three or more decimal places, on the theory that
   money is quoted to cents. 70 rows, and almost all of them right: a Medicare ASP payment limit is published
   to three decimals, an MFP to six, and `budget-impact-pmpm` quotes a per-member-per-month figure to four on
   purpose, because at two it would print `$0.00`. How precisely a figure is quoted is a sourced choice per
   figure, so the finder does not ask.
2. **A refusal names the unit.** "Enter the amount at stake in dollars" is a field being asked for again, not
   an answer. Refusals are dropped, as in the other finders.

## Verification

- `node scripts/probe-money-format.mjs` reports `43854 answer(s) across 2348 calculator(s) read, 0 money
  figure(s) not in the shape the catalog prints money in`.
- `test/unit/money-format.test.js` pins the rule at two and six places, and five answers driven until the
  separator shows.
- `test/unit/finder-ledgers.test.js` gates the finder at zero.
