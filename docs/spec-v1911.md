# spec-v1911 — What the finder looked at, not only what it found

> Status: **SHIPPED (2026-12-09)**. Nine of the gated finders now assert how much they examined. The reach
> number was already being printed and thrown away.

## The gap

49 finders are gated in `test/unit/finder-ledgers.test.js`. For 28 of them, a collapse in reach is already
caught: their ledgers judge specific rows, so if a probe stopped reaching those rows the gate fails with
*"the ledger judges something the finder no longer reaches"*, and `minJudged` puts a floor under it.

**21 are pinned at `minJudged: 0`** — nothing judged, nothing found, nothing to go stale. For those, a clean
report and a broken selector are the same output. The repo's own lesson, worn thin by now: "clean" is a
claim about reach.

## The number was already there, on the wrong stream

A finder prints its findings on **stdout** and its reach on **stderr**:

```
probe-envelope-floor.mjs:38  console.log(`${r.id}\t${r.dom}\t...`)                      // a finding
probe-envelope-floor.mjs:40  console.error(`${rows} of ${driven} field(s) ...`)          // the reach
```

That split is deliberate and right — it keeps the gate's stdout parse free of summary noise. But the gate
ran its probes through `execFileSync`, which returns stdout only, so **the reach number was computed,
printed, and discarded**. `run` now goes through `spawnSync` and hands back both streams, reproducing the
throw on a non-zero exit exactly, because the caller reports that as "the finder did not run".

## Nine floors, measured not guessed

Each entry carries the regex that finds its own denominator and the count measured today:

| finder | denominator | today | floor |
|---|---|---|---|
| `probe-envelope-floor` | fields with a floor above 0 | 647 | 450 |
| `probe-impossible-dates` | impossible dates or times | 1,437 | 1,000 |
| `probe-envelope-inside` | values just inside an envelope | 1,701 | 1,200 |
| `probe-declared-cap-configs` | fields with a declared bound | 2,820 | 2,000 |
| `probe-borrowed-envelope` | accepted declarations | 706 | 500 |
| `probe-money-format` | calculators read | 2,348 | 2,000 |
| `probe-shared-result` | calculators read | 2,344 | 2,000 |
| `probe-ungrouped-quantity` | calculators that group a quantity | 471 | 350 |
| `probe-band-contradiction` | comparisons read | 1,098 | 750 |

Floors sit near 70% of today's count: loose enough to survive a refactor, tight enough to fail the day a
selector stops matching. Both failure paths are proved, one of them by accident:

- *reach collapsed* — floor raised above the real count: `probe-envelope-floor.mjs examined only 647, under
  its floor of 9999: its reach has collapsed, so a clean report here means nothing.`
- *no reach line at all* — my first regexes were written with doubled backslashes, so they matched nothing:
  `printed no reach line matching …; it may no longer examine anything`. Nine tests failed, which is exactly
  what should happen when a finder's reach cannot be read.

## Two designs I measured and dropped

**A generic "largest integer in the output" floor.** `probe-entered-asked-for` reports `999999` — a sentinel
in its own output, not a count. One probe was enough to kill the idea before it was written.

**Treating `probe-missing-list-reach` as dead.** It produced no numbers at all, which looked like a finder
examining nothing. It isn't: it prints `0 tile(s) refuse with a list …` and exits 0. That is a *findings*
count with **no denominator**, so for that probe "no tile has this defect" and "no tile was examined" really
are indistinguishable — but the finder is alive, and saying otherwise would have been wrong.

## What is left

**Corrected by [spec-v1912](spec-v1912.md): only ONE of the 21 printed no denominator.** I wrote here that 12 did — `probe-missing-list-reach`, `probe-impossible-changes-nothing`,
`probe-message-promises`, `probe-envelope-unbounded`, `probe-entered-asked-for`,
`probe-zero-in-a-pasted-line`, `probe-row-that-vanished`, `probe-clause-no-test-renders`,
`probe-refusal-unrendered`, `probe-static-exemption`, `probe-identifier-in-refusal`,
`probe-impossible-reads-as-absent`. Making those assertable means adding one `console.error` reach line to
each probe, then a floor here. That is a genuine next slice, not a guess to make now.

## Verification

The finder suite: 50 tests, all passing, ~88 s. Plus lint's 25 gates, 20,427 unit tests, 495 MCP tests,
a11y, data:verify, sbom, build.
