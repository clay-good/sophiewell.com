# spec-v1856 — The same blind spot, in the money finder

> Status: **SHIPPED (2026-12-08)**: spec-v1855 found that a finder reaches only the values it drives, not the
> figures the catalog can print. Driving `probe-money-format` the same way found 19 more ungrouped figures in
> six more tools, and one library's own `money` helper turned out to be the single local copy that did not
> group.

## What the drive was missing

`probe-money-format` (spec-v1854) drove each numeric field to its **declared ceiling** and a few small
amounts. A ceiling is one value, and the figure in the sentence is usually not the figure entered: it is a
charge minus an allowed amount, a premium times a penalty, a per-unit price times a package.

Driving the ceiling, then halves and tenths of it, then 100,000 / 50,000 / 10,000 / 5,000 / 1,000 / 500 / 100
/ 10 — clamped to the ceiling, never past it, because past it the answer is a refusal quoting the entry back —
raised the run from 43,854 answers to 65,929 and found:

| Tool | What the reader saw |
|---|---|
| `allowed-amount` | `the $11745.67 above the allowed is a contractual write-off` |
| `nsa-cost-share` | `the $11545.67 above the QPA may NOT be billed to the patient` |
| `partb-late-penalty` | `$3000.00 a month on a $10000.00 premium, $13000.00 in all` |
| `partd-late-penalty` | `1% of the $10000.00 base premium × 14 uncovered months` |
| `parta-premium` | `Part A premium $11000.00 a month in 2026` |
| `mfp-refund-check` | `(WAC $99999.00 - MFP $4.145072) × 60 units` |
| `340b-ceiling-price` | `Per package of 10000: $76900.00` |

## The correction to spec-v1854

That spec said 46 libraries declare a local `money` and **every one of them groups**. That was true of the
ones it had read. `medicare-penalties` declares

```js
const money = (x) => `$${x.toFixed(2)}`;
```

— the one local copy in the catalog that does not group. It was never driven high enough to show, which is
the same defect as the finder's: a figure nobody looks at is a figure nobody checks. It now calls the shared
rule.

`mfp-refund-check` keeps its own `unit()`, which prints a per-unit price to as many decimals as it was quoted
to (two at least, six at most) — that is a precision rule and spec-v1854 settled that precision is not format.
Only its whole part is grouped now.

## Also widened, and clean

`probe-ungrouped-quantity` (spec-v1851) drove numeric fields at the ceiling alone too. Widened the same way it
reads 6,650 answers instead of 3,268 and still reports zero, so the fix for those nine tools holds across the
spread and not just at the edge. `probe-raw-float` and `probe-fraction-rounded` already drive a spread.

## Verification

- `node scripts/probe-money-format.mjs` reports `65929 answer(s) across 2348 calculator(s) read, 0 money
  figure(s) not in the shape the catalog prints money in`.
- `node scripts/probe-ungrouped-quantity.mjs` reports `6650 answer(s) across 471 calculator(s) ... 0`.
- `test/unit/money-format.test.js` pins the write-off, the premium and the package price, each reached by
  driving a field **below** its ceiling.
