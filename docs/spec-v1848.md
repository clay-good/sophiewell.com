# spec-v1848 — Sixteen digits of a quantity measured to one

> Status: **SHIPPED (2026-12-08)**: twelve tools printed float noise into their own sentences. Each figure is
> now rounded where it is computed, `lib/cut-display.js` no longer falls back to a raw value when a cutoff
> does not terminate, and `probe-raw-float` — gated in `test/unit/finder-ledgers.test.js` — is what found
> them and keeps them fixed.

## The defect

`fmt()` in `lib/num.js` is the display guard for a figure a **view** prints. It never sees a figure a library
builds into a string, and that is where every one of these lived:

| Tool | What the reader saw |
|---|---|
| `auth-runout` | `the 0.3999999999999999 units left` |
| `light-criteria` | `protein ratio 0.7559999999999999 > 0.5` |
| `ketorolac-limit-check` | `29.950000000000003 mg remain under the ceiling` |
| `staff-turnover-rate` | `3.950000000000003 unfilled of 44.95 budgeted positions` |
| `fmcsa-hearing-standard` | `ISO converted to ANSI: 40, 40, -3.6500000000000004 dB` |
| `days-supply` | `65.32400000000001-day supply: 699.9000000000001 units` |
| `glucose-supply-quantity-check` | `Above usual utilization by 149.89999999999998 strips` |
| `osha-standard-threshold-shift` | `age-corrected ... 9, 9, 0.3330000000000002 dB` |

Every one is a subtraction, a division or a unit conversion interpolated straight into prose. None needed an
exotic input: 44.95 budgeted positions, 89.95 mg given, an ISO threshold of 4.85 dB.

Two of them were a rounding **round trip**. `light-criteria` computed the ratio as a percentage, rounded that
to one decimal, and divided by 100 again — and 75.6 ÷ 100 is 0.7559999999999999, so the rounding was what
created the noise. Three decimals of the ratio is the same precision, said once.

## The rule

A figure is noise when its **significant decimals** — the decimals after any leading zeros — reach 12. That
is the threshold because nothing in this catalog means that much precision:

| Figure | Significant decimals | Reading |
|---|---|---|
| `87.19999999999999` | 14 | noise |
| `0.5770000000000001` | 16 | noise |
| `0.9718412736` | 10 | a published coefficient (`charge-af`), left alone |
| `0.0000000000000000000012` | 2 | a real, tiny concentration: small, not noisy |

So a figure is never reported for being small, only for carrying more precision than the arithmetic can mean.
One figure is judged rather than fixed: `kdri-kdpi` divides by `1.45737870501158`, the median KDRI_RAO OPTN
publishes to exactly those digits. Shortening it would move the KDPI away from OPTN's own calculator, so it
stays as published, and the sentence says what it is.

## The shared helper had the same bug

`fewest()` in `lib/cut-display.js` returns the shortest rendering of a value that still lands on the same side
of every cutoff. Against a cutoff that does not terminate — 70 ÷ 18 — **no** rounded rendering compared equal
to it, so the helper fell back to the raw value, and `hypoglycemia-level` printed `3.888888888888889 mmol/L`.

It now makes a second pass, comparing against the cutoff at the same precision as the value: 3.9 is equal to
3.9, which is both true and what the band beside it prints. The second pass is a **fallback**, which is the
whole of the change. A first draft compared against the rounded cutoff from the start, and that is wider than
the defect: `reference-change-value` prints a rise of 13.9% against a cutoff of 13.859%, and 13.859 rounded to
three significant digits is 13.9, so the figure stopped being readable against its own line and the tool
started spending a digit it did not need. Every cutoff a shorter print can already be read against — which is
every literal in the catalog — decides exactly as it did before.

## The finder

`probe-raw-float` walks every string a result returns — band, label, notes, detail, nested arrays and objects
— over each tool's worked example, each numeric field driven on its own, and a set of round readings. It
reports `135,376 answers read, 0 figures with 12 or more significant decimals`, and prints `STALE-LEDGER` if a
judged row stops being reached, so a reason cannot outlive what it describes.

    node scripts/probe-raw-float.mjs
    TOOLS=light-criteria node scripts/probe-raw-float.mjs
    node scripts/probe-raw-float.mjs --all     # the judged rows too, with their reasons

## Verification

`test/unit/raw-float-printed.test.js` takes each tool's own worked example, moves the one field that produced
the noise, and asserts both that no figure carries eleven or more decimals and that the figure the sentence
now names is the right one (`30.05 mg remain`, `3.95 unfilled`, `protein ratio 0.756`). Its counter-case
asserts that `kdri-kdpi` still prints OPTN's constant in full, so the rule stays about arithmetic rather than
about long numbers.
