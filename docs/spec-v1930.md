# spec-v1930 — Two counts on the front page that nothing checked

> Status: **SHIPPED (2026-12-09)**. Three tests, no prose changed, no catalog change (2,393).
> The README was already right. The point is that nothing would have noticed if it weren't.

## What was audited, and what was found

The front page's "Proof" row makes two numeric claims to the reader:

> **2,291** of the 2,393 link straight through to the source paper … **Twelve** more say "Search
> PubMed for this source" because no index carries the book chapter or pre-1946 paper they cite.

Both are **exactly right**. The repo's own `isSearchUrl()` and the grandfathered set agree: 2,303
tiles carry a source link, 12 of those can only offer a search, and 2,291 go straight to a document.

A first pass with a hand-written regex said 2,285 and 18, and the regex was wrong — it counted any
URL with "search" anywhere in it. Using the repo's own oracle instead of a fresh guess is what
settled it, and "fixing" a correct number on the strength of a bad measurement would have been the
worse outcome of the two available.

## Why they are worth gating anyway

`check-catalog-truth` guards the catalog count across **eight** surfaces — the title, both social
descriptions, image alt text, JSON-LD, `package.json`, the parity ledger and two lines of this very
README — because an unguarded visible count drifts. These two were left out, and they move on a
**different trigger**: not a tile being added, but a tile gaining or losing a source link.

[spec-v1927](spec-v1927.md) repointed six source links in a single commit three chunks ago. Had any
of them crossed between a document and a search page, this sentence would have quietly stopped being
true, and every gate in the chain would still have passed.

## The first version of this gate was a false gate

The test for the twelve searched the whole file for the digits `12`. It passed — and it passes
whatever that sentence says, because `width="120"` sits in the logo tag on line 2. Run against a
README edited to read "Nine", it reported success.

It now reads the token out of the sentence itself, and accepts the digit or the English word, because
the sentence is written in words. Run against the same edit, both tests fail and say what the true
counts are. A gate that has only ever passed has not been tested; this is the fifth time this week
that running one against the defect it describes was the step that mattered.

## And the full suite found a worse bug, which was also mine

The three new tests passed on their own and the suite then failed on a different one — the
source-block check added at [spec-v1924](spec-v1924.md) this morning. It asserts the probe exits 0
within two minutes. Run alone that is generous; run inside the full suite, nine sequential DOI
lookups ran past it, `spawnSync` returned a **null** status, and the suite went red over a slow
network.

The probe was written so that a DOI it cannot reach fails nothing. Then the test around it failed
anyway, which put the hole straight back one level up. It now treats a killed run, or a run that
never printed its reach line, as **no answer rather than a finding**, and allows four minutes. Only a
positive confirmation that a block has gone stale fails.

This would have been an intermittent red CI on a slow day, and nothing about it was visible from
running the new tests alone. **Run the whole suite, not the file you just wrote.**

## Verification

Lint's 25 gates, the full unit suite, MCP tests, a11y, data:verify, sbom and build. Both counts were
driven wrong and both tests failed; restored, both pass.
