# spec-v1982 — no figure in a sentence is written in exponent notation

> Status: **SHIPPED**

JavaScript writes any number under one millionth as `9.537e-7` when a sentence interpolates it. Readers
are not taught that notation. Thirteen tools printed it:

| tool | what the reader saw | now |
|---|---|---|
| `x-linked-bayes-risk`, 20 unaffected sons | Carrier probability 9.537e-7 | 9.537 × 10⁻⁷ |
| `eeg-band-power`, its own worked example | theta (4 to 8 Hz): 6.071e-9 | 6.071 × 10⁻⁹ |
| `percent-ionized`, pKa 18 | 1e-11% ionized | 1 × 10⁻¹¹% ionized |
| `ddi-basic-screen`, Ki 10⁶ | Cmax,u / Ki,u = 1e-7, below 0.02 | 1 × 10⁻⁷ |

`emax-hill-effect`, `two-compartment-params`, `dose-history-level`, `ddi-static-aucr`, `cohens-kappa`,
`sample-size-proportion` and the two Silness and Löe indices did the same when an input was very small or
very large. All four Bayes table tools share `lib/bayes-table.js`.

`plainNum()` in `lib/num.js` writes such a figure as `9.537 × 10⁻⁷` and returns everything else exactly as
`String()` would. `fmt()`, the display guard the views use, now calls it. The numbers in a result (a
posterior, a curve point) stay numbers; only the sentences change.

## Proof

`scripts/probe-exponent-notation.mjs` reuses `probe-raw-float`'s driver: the worked example, every enum
branch, and every numeric field varied, with readings down to 0.00001 and up to 10¹⁰ added. It found 78
figures in 12 tools before the fix and none after, over 511,379 answers. It is gated at zero, with a reach
floor, in `test/unit/finder-ledgers.test.js`. Restoring the old `lib/bayes-table.js` makes
x-linked-bayes-risk report 2 rows. `test/unit/num.test.js` pins `plainNum()`, `fmt()`, and the
x-linked table at 20 sons.

The same change rewrites the PUQE-24 summary's first sentence so the page description reads "The PUQE-24
quantifies nausea and vomiting of pregnancy over the last 24 hours (…)" instead of "The PUQE-24…", the hub
row the spec-v1972 clamp could not save.
