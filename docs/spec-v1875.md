# spec-v1875 — The engine four confidence limits come out of, with no test

> Status: **SHIPPED (2026-12-09)**: `lib/gamma-quantile.js` had no test. It is correct — and now something
> says so, in numbers a reader can check.

## Why this one

Thirty-nine of the repo's 1,594 lib modules are never named in a test file. Most are `*-worker.js` and
`*-run.js` plumbing whose logic lives in a tested module. `gamma-quantile.js` is not: it is 40 lines of
numerical analysis — a Lanczos log-gamma, a series and a continued fraction for the regularized incomplete
gamma, and a bisection — and four tools publish confidence limits out of it:

| Tool | What it prints from this file |
|---|---|
| `smr-v1659` | exact Poisson limits on a standardized mortality ratio (NCI SEER\*Stat's method) |
| `disproportionality-2x2-v1634` | Norén 2013's exact IC limits when the observed count is 0 |
| `nhsn-sir-v1655` | the SIR interval |
| `sample-size-v1769` | its gamma-posterior limits |

Nothing in the repo would have noticed a wrong digit in any of them.

## What the test asserts

Nine standard chi-square quantiles, through this file's own identity `X²(v, p) = 2 × gammaQuantile(v/2, p)`:
all agree to between 1e-9 and 1e-11. The exact Poisson limits the SMR tool publishes, at observed counts of
0, 10 and 100. `gammaP` against the two closed forms it has — `P(1, x) = 1 - e^-x` to 1e-14, and
`P(½, x) = erf(√x)` — and the agreement of its two branches at the seam `x = a + 1`, which no reference value
can test. That it is a distribution function: zero at or below zero, never falling, never above 1. That
`gammaQuantile` inverts `gammaP` to 1e-9 across five shapes and five quantiles. And the shapes a caller can
reach: a shape of 0 (the chi-square on no degrees of freedom) returns 0, and `p = 1` comes back finite rather
than looping, which matters because the bisection widens its own upper bound in a `while` loop.

## What it cost to find out the engine was right

Two of the reference values I reached for first were wrong — the exact Poisson limits at 100 observed, which
no six-decimal table publishes. The file disagreed with both. So they were settled the other way round, by
asking the distribution function, which the `P(1, x) = 1 - e^-x` identity pins independently of the
bisection: `gammaP(100, 81.363991)` is 0.025000000000 and `gammaP(101, 121.626794)` is 0.975000000000, each
to twelve places, and the figures from memory come to 0.024998 and 0.974992. The test says so where it
asserts them, because a reader checking it deserves to know which numbers came from a table and which from
the file itself.

## Verification

`test/unit/gamma-quantile.test.js`, 6 tests. 20,363 unit tests in all, lint's 25 gates.
