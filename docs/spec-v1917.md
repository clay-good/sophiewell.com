# spec-v1917 — An absent id is not a gap

> Status: **SHIPPED (2026-12-09)**. A new probe and its gate, no catalog change (2,393). It turns
> [spec-v1915](spec-v1915.md)'s duplicate build into a check anyone can run in one line.

## The mistake, stated as a rule

spec-v1915 built a second Edmonton Frail Scale. The spec names it `edmonton-frail`; the catalog holds
`edmonton-frail-scale`. Nothing was wrong with the ledger or the gates — the absence check that
cleared the id printed six rows and the live tile sorted past the cut.

Specs name tools in backticks, and **1,274 of those ids are not in the catalog.** Most are genuinely
unbuilt. Some are another way of writing a tile that already exists. Nothing in the repo told the two
apart, so every future sweep over spec ids was going to re-offer the same trap.

## The check that was missing

```bash
node scripts/probe-spec-id-alias.mjs --id=edmonton-frail
```
```
PROVEN  edmonton-frail  is edmonton-frail-scale ("Edmonton Frail Scale (EFS)")  the live name spells out every word
```

One line, before building anything. Across all specs:

| | |
|---|---|
| absent ids named in specs | **1,274** |
| of those, with a live tile that extends or trims the id | **123** |
| **proven aliases** — the live tile's own *name* spells out every word of the absent id | **56** |
| judged by reading, alias or not | 12 |
| awaiting a read | 55 |

The proof is deliberately narrow. `acef-ii` resolves because a live tile is named "ACEF and ACEF II";
`bosniak-2019` because one is named "Bosniak Classification (renal cyst, 2019)". A shared prefix
alone proves nothing, which is why 55 rows wait for a human instead of being auto-resolved — and why
the twelve judged rows record **what the reading found, including the two that are not aliases**:
`capd-q1` is an item of the CAPD instrument, and the BIG score is not the GCS. Both are real
absences, and saying so is what stops the question being asked again.

## What is gated

Four tests in `test/unit/spec-id-alias.test.js`:

1. **The regression guard** — a spec's shorthand for a live tile must resolve to that tile. This is
   the one that would have stopped the duplicate.
2. **Every PROVEN target is in the catalog**, because a proof nobody can check is not a proof.
3. **A ratchet at 55 unread candidates.** None of the 55 is a defect; the number rising means a spec
   has named a live tile by a new id, or a tile was renamed — the condition that caused the duplicate.
   It may only go down.
4. **Reach on the population**, not the sample: 1,274 absent ids and 123 candidates, floored well
   below today's counts ([spec-v1916](spec-v1916.md)).

The honest limit: this finds a duplicate only where the two ids share a word stem. A tile proposed
under a wholly different name than the one it shipped under is still invisible here, and
`find-duplicate-tiles` remains the gate that catches those.

## Verification

Lint's 25 gates, the new tests, the full unit suite, MCP tests, a11y, data:verify, sbom and build.
