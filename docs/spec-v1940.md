# spec-v1940 — a blank became a stated zero on the way in

> Status: **SHIPPED**

spec-v1939 found `drg-payment` warning an API caller that a payment was "short by the capital share" and
saying nothing to a browser user who left the box empty, and traced it to one line in `mcp/fields.js`. This
is the sweep that line needed and the fix.

## The line

`makeToArgs` turns a blank number into `null`, correctly, and then hands that `null` to the field's own
`to` transform:

```js
if (f.kind === 'number') v = (raw === '' || ...) ? null : ...;
if (typeof f.to === 'function') v = f.to(v);          // <- null goes in
```

`to` was written for the enum→boolean and enum→number cases its comment names. 96 adapter fields now use
it, mostly for unit scaling — `to: (v) => Math.round(v * 100)` for dollars — and `Math.round(null * 100)`
is **0**. So a blank arrived at the library as a *stated zero*, and a library's own "was this given?" guard
could never fire.

## The sweep: 41 fields, and not one of them wanted this

Driving `f.to(null)` for every number field that has one:

| What `to(null)` returns | Fields |
|---|---|
| a number (always `0`) | **41** |
| `null` or `undefined` | 0 |
| anything else | 0 |
| throws | 0 |

Every one of the 41 turns a blank into zero, and none of them is written to handle a blank. The condition
is now `typeof f.to === 'function' && v !== null`.

## Six readings change, and each one is the library's own guard waking up

30 of the 36 drivable readings are byte-identical, because most libraries treat a null the same as a zero
anyway. The six that move:

| Row | Before | After |
|---|---|---|
| `drg-payment\|drg-cap` | `capitalStated: true` | `false` — the "short by the capital share" warning appears |
| `sequestration-adjust\|seq-patient` | `patientStated: true`, no note | the note names what was not entered |
| `allowed-amount\|aa-ded` | "The copay was not entered" | "The **remaining deductible** and copay were not entered" |
| `nsa-cost-share\|nsa-charge` | silent on the charge | "The provider billed charge is not entered…" |
| `cob-calc\|cob-sec-would` | a computed answer | **refuses** and names what to enter |
| `medicare-cost-share\|mc-ded` | patient owes **$100.00** | patient owes **$326.40** |

The last one is the one that matters to somebody. With the remaining Part B deductible left blank, the tile
was reading it as *met* and quoting the patient $100.00. `costShareAmount` is written to fall back to the
published annual deductible when none is entered — the sourced, conservative default — and that fallback
was unreachable from either surface. It fires now, applies the CY2026 figure of $283.00, and the answer is
$326.40. The old reading understated what the patient owes by **$226.40**.

### And that default was silent, so it is now disclosed

Having made the fallback reachable, leaving it unsaid would have traded one silent assumption for another:
"deductible met" for "deductible unmet". The form's label says it defaults, but a label is not in the
answer and an agent reads only the answer. So the reading now ends:

> The remaining deductible was not entered, so the full CY2026 Part B deductible of $283.00 is assumed;
> enter what is left of it if some has been met.

It fires on a blank and on an omitted key, and is absent when the value is entered.

## Four more judged rows gone, for the best reason a row can go

`probe-blank-as-zero` had `drg-payment|drg-cap`, `sequestration-adjust|seq-patient`,
`medicare-cost-share|mc-ded` and `allowed-amount|aa-ded` judged as `AMOUNT` — "zero is the ordinary reading
of a blank line". The `STALE-LEDGER` check reported all four the moment the fix landed. They are not
excused now; **the premise is gone.** A blank no longer reaches those libraries as a zero.

The probe's reach line is where to read the result, because it counts the population rather than the
findings:

    386 read a blank exactly as an entered 0     ->     382

Four fewer fields in the catalog where a blank is indistinguishable from a typed zero.

## Checked

- All 41 `to(null)` results enumerated before anything changed, which is what showed the class was uniform.
- All 36 drivable readings captured before and diffed after; the six that moved read by hand, in full,
  rather than from a 180-character preview.
- `medicare-cost-share` driven three ways — entered, blank, omitted — to confirm the new sentence fires on
  the last two only.
- The whole unit suite and all 51 ledgers; `probe-blank-as-zero` back to 0 rows with no stale judgement.
- The worked example enters the full deductible, so its own figure is unchanged; what moved is the blank.
