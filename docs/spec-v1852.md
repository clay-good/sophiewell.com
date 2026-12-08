# spec-v1852 — The record said the work was still to do

> Status: **SHIPPED (2026-12-08)**: 28 spec status lines corrected, 16 accounted for in a ledger, and
> `check-spec-status` added to the lint chain so a status line cannot outlive its work again.

## The defect

A status line is how the next person — or the next session — decides what is left to build. 44 specs were
marked **PROPOSED** or **IN PROGRESS**, and for 28 of them every tool the spec named was already in the live
catalog. `spec-v164` said PROPOSED for an ophthalmology pass whose `iol-power`, `visual-acuity-converter` and
`ocular-perfusion-pressure` have been shipped for months; `spec-v205` said it for eighteen pulmonology tools.

That is worse than untidy. The genuinely open work — ten named tools that were never built — was invisible,
because it read exactly like the 28 that were finished. Asked "what is left?", a scan of the records returns
43 specs, almost all of them done.

Two more records had the same drift in the other direction and were corrected the same day: `spec-v1659`
carried "Build gate, re-tested November 7, 2026 and still shut" for three tools that shipped in November, and
`spec-v1661` said "no coefficient is stated anywhere in this repository until then" for `kdri-kdpi`, whose
coefficients are in `lib/optn-kdpi.js`.

## What is actually left

Sixteen specs are genuinely open, and `OPEN` in `scripts/check-spec-status.mjs` says what is left in each.
The residue is ten tools, and every one of them has a reason:

| Not built | Why, as the record states it |
|---|---|
| `clinical-frailty-scale`, `pg-sga`, `bates-jensen`, `iqcode-short`, `mds-cps`, `medication-regimen-complexity`, `schonberg-index`, `suemoto-index`, `mitchell-mri` | Held at `spec-v172` §4 licensing review, or on a proprietary item set |
| `crib-ii`, `esas-r`, `gail-bcrat`, `poisoning-severity-score`, `qt-dispersion`, `toe-pressure-index` | `spec-v162` parks these by name: "implementable but low-frequency, parked pending a request" |
| `seattle-hf`, `advance-cvd`, `ukpds-risk`, `garvan-fracture`, `arvc-risk`, `cahp-score`, `crash2-mortality`, `balad-2`, `abc-mtp`, `mayo-adhesive`, `lithium-maintenance`, `screen-ppv-from-prior`, `total-error-vs-clia` | Named in a wave and never built. No spec records a build or a gate for them |
| `estimated-blood-volume`, `transfusion-volume` | Both quantities are already computed and printed inside `max-allowable-blood-loss` and `peds-transfusion-volume` |
| HAM-D, HAM-A, MADRS, MDQ, Y-BOCS, PCL-5 (`spec-v96`) | The catalog ships the unrestricted screeners; these are named in prose, not as ids |

Fourteen more ids read as missing and are not: a spec named the tool by a working name and it shipped under
another. `toe-pressure-index` is live as `toe-brachial-index`, `corrected-retic` as `retic-index`,
`four-ts` as `four-ts-hit`, `co-cn-antidote` as `cyanide-antidote-dose`, `mecki-score` as `mecki`. The gate
carries that map, so a rename does not read as a gap.

## The gate

For every spec marked PROPOSED or IN PROGRESS, `check-spec-status` takes the tool ids it names in backticks,
drops what is not a tool, resolves the working names above, and then:

- every named tool in the catalog → **the status is stale, and the build fails**;
- some named tool absent → the spec is open, and `OPEN` must say what is left;
- no tool named at all → doctrine or program text, left alone.

A reason in `OPEN` is itself a claim about the catalog, so it is checked both ways: a row whose tools have all
since shipped fails too, the same rule the finder ledgers use.

## Verification

`node scripts/check-spec-status.mjs` reports `16 spec(s) not marked shipped, 15 open with a ledger row`. It
runs in `npm run lint`, and `check-gates-documented` requires it to be named here.
