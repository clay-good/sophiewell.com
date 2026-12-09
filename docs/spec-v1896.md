# spec-v1896 — Can the chip a reader picked hide a tool from them?

> Status: **SHIPPED (2026-12-09)**: no. The margin that makes it impossible is **8 points wide**, it was
> never guarded, and now it is.

## The question

docs/spec-v1894.md established that the audience rubric is live for readers, and that a uniform penalty does
not reorder — it **culls**, against `threshold: 3`. The chips are very unevenly claimed (`clinicians` by
2,321 tiles, `coders` by 32), so the obvious worry is a reader who picks one and is quietly shown less.

They are shown less, and substantially:

| Chip | Back-end tag | Results kept vs the same query as "all" | Worst case |
|---|---|---|---|
| Nurse / Doctor / Pharmacist / RT | `clinicians` | 931 of 935 (100%) | "claim" 6/9 |
| Educator | `educators` | 930 of 935 (99%) | "claim" 6/9 |
| **EMS** | `field` | **569 of 935 (61%)** | "risk score" 57/405 |
| **Biller / Coder** | `billers` | **560 of 935 (60%)** | "risk score" 51/405 |

Narrowing is plausibly the point of an audience chip, and this spec does not argue with it. What it checks
is the floor underneath.

## The floor, and why it holds

The empty state says **"No tools match."** — a sentence about the whole catalogue. If a chip's penalty could
push every hit under the threshold, a reader would be told nothing matches while tools plainly do. It never
happens: 1,500 queries drawn from the tiles' own names × 4 chips, and **not one** result set emptied.

And the promise that matters most, per the findability work of `spec-v771`/`spec-v772`: a tool must be
findable **by its own name**. Driven over **16,744 (tile × audience) pairs** — every one of 2,392 tiles
against every audience a chip can produce — **zero** tiles were absent from their own name.

It holds for a structural reason, not by luck. `exactPhraseInName` is **10**, `audienceMisaligned` is
**−2**, and `threshold` is **3**: `10 − 2 = 8`, five clear points above the bar. Even a deliberately weak
one-token name measured 11 under a mismatched audience.

## What was not guarded

That 8-point margin. `test/unit/name-in-full.test.js` already holds the own-name promise, but through
`findCalculator`, which passes the literal `'all'` — so it said nothing about a reader who has picked a
chip. Nothing anywhere drove the browser path under a selected audience.

Proved rather than assumed: setting `audienceMisaligned` to `-20` makes the new test report **2,527** tools
absent from their own names. `lib/prompt.js` was restored byte-identical afterwards (`git diff --stat`
empty). So the gate fails the moment that margin is spent — by a bigger penalty, a higher threshold, or a
cheaper name match.

## A shortcut worth recording

The first version took **94 seconds**, which is the difference between a gate that runs on every push and
one nobody keeps. Whether a tile clears the threshold depends on that tile, the query and the audience — so
ranking the tile **alone** gives the same presence as ranking the whole catalogue: 2,000 comparisons, 0
disagreements. **4.9 seconds.**

Its *score* is not the same — the full catalogue adds a set-dependent fractional tiebreak (21.8457 against
21 alone). The first equivalence check compared scores and reported all 1,200 comparisons as disagreeing,
which looked like a refutation and was a badly posed question. **The shortcut is sound for presence and
wrong for scores**, and the test says so where someone might reuse it.

## Verification

20,423 unit tests, lint's 25 gates, 495 MCP tests, a11y, data:verify, sbom, build. One test added; `app.js`
and `lib/prompt.js` both byte-identical to `HEAD` after the two movement proofs.
