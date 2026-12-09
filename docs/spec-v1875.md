# spec-v1875 — The engine four confidence limits come out of, with no test

> Status: **SHIPPED (2026-12-09)**: `lib/gamma-quantile.js` had no test. It is correct — and now something
> says so, in numbers a reader can check.

## Why this one

Thirty-nine of the repo's 1,594 lib modules are never named by filename in a test file. That measure
counts naming, not coverage: `decimal-comma.js` is on the list and is thoroughly tested by
`test/integration/decimal-comma.spec.js`, which names its CSS class rather than its module. Most of the
rest are `*-worker.js` and `*-run.js` plumbing whose logic lives in a tested module.

`gamma-quantile.js` is neither: it is 40 lines of
numerical analysis — a Lanczos log-gamma, a series and a continued fraction for the regularized incomplete
gamma, and a bisection — and four tools publish confidence limits out of it:

| Tool | What it takes from this file | Which function |
|---|---|---|
| `smr-v1659` | exact Poisson limits on a standardized mortality ratio (NCI SEER\*Stat's method) | `gammaQuantile` |
| `disproportionality-2x2-v1634` | Norén 2013's exact IC limits when the observed count is 0 | `gammaQuantile(½, p)` |
| `nhsn-sir-v1655` | its normal CDF, as `Φ(z) = ½(1 + sign(z) · P(½, z²/2))` | `gammaP` |
| `sample-size-v1769` | the same identity, for the same reason | `gammaP` |

Nothing in the repo would have noticed a wrong digit in any of them.

The last two are worth naming exactly, because the first draft of this spec got them wrong. They do not take
a gamma quantile at all: they reach `gammaP` through its half-integer branch to get a standard normal CDF,
which is the one branch a chi-square table cannot check. That is why the test below asserts that identity in
its own right, at the z values a two-sided 95% interval actually uses, and not only `erf(√x)` at two points.

**Named, not fixed:** that `normalCdf` line is written out twice, identically, one in each of those two
modules. Two copies of one rule drift, which is why this repo keeps such rules in `lib/num.js`. Both copies
agree today and both are now covered, so this is a note rather than a change — moving it would restructure
two clinical modules for a tidiness this spec can simply record.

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

## What the coverage question actually answered

The filename scan that picked this file was replaced with a real measurement — `node --test
--experimental-test-coverage` over the whole unit suite — and the answer is that **all 1,609 JS files under
`lib/` are loaded by it**, subdirectories included. Not one is dead. The 44 files under 60% of lines run are
DOM and worker modules whose remaining lines the Playwright suite drives: `decimal-comma.js` sits at 31.37%
in the unit suite and is thoroughly covered by `test/integration/decimal-comma.spec.js`, and the `*-run.js`
orchestrators' uncovered lines are `File`/`Blob` happy paths, not refusal sentences.

So "a module no test exercises" is not a vein in this repo, and a future session should not re-dig it.
`gamma-quantile.js` was the real gap it had, and it is closed.
