# spec-v1924 — The source blocks now check themselves

> Status: **SHIPPED (2026-12-09)**. One probe, two tests, no catalog change (2,393). Nine blocks
> that were prose are now a registry that re-tests itself by DOI.

## Why

Nine tools are unbuilt because their model is not published anywhere reachable. Every one of those
blocks was established by a search and then written into a sentence, and a sentence does not notice
when the world changes. [spec-v1923](spec-v1923.md) showed what that costs: SCORE2-Diabetes has been
open access at PMC10361012 all along, and the row said "not in PMC" because my title query matched
validation papers instead of the paper. **The block was mine, not the literature's**, and nothing in
the repo could have told the difference.

## The fix is the key, not the search

`scripts/probe-source-block-stale.mjs` holds one row per blocked tool: a **DOI**, the title that DOI
must return, the expected access status, and the reason for the block. It re-asks Europe PMC by DOI
on every run.

Keyed on DOI because **titles are exactly what failed**. Searching by author and title for the
Seattle Heart Failure Model returns a 2019 CMR DENSE paper; for the PG-SGA, a geriatric
rehabilitation study; for IPSS-M, a transfusion-patterns paper. All three are confident impostors.
Every DOI in the registry was checked once by hand against the title it should return, and the gate
re-checks that pairing forever after.

| tool | DOI resolves to its paper | access |
|---|---|---|
| `garvan-fracture`, `ukpds-risk`, `advance-cvd`, `seattle-hf`, `ipss-m-mds`, `p-mods`, `balad-2`, `pg-sga` | yes | closed |
| `score2-diabetes` | yes | **open** — registered as open, blocked instead by a reCAPTCHA-gated supplement |

## Two failures worth having

- **A DOI that stops returning its paper**, which means the registry has drifted off its source.
- **A source that has become open.** That is good news and a to-do: build it, or re-specify the row
  the way spec-v1923 did.

A lookup that cannot be made is **not** a failure. The probe skips unreachable DOIs and prints how
many, so an offline run reports nothing rather than reddening the tree over a network.

## The gate was run against the defect

Flipping `score2-diabetes` back to "closed" — the state spec-v1920 believed — makes it fail with:

```
score2-diabetes  IS NOW OPEN ACCESS at PMC10361012 -- the recorded block says closed.
```

So this gate would have caught that error by itself, on the first run after the paper appeared. The
registry also has to state a reason for every block, because a block with no stated cause is what
[spec-v1913](spec-v1913.md) found twice: a row nobody could check.

## Verification

Lint's 25 gates, the full unit suite, MCP tests, a11y, data:verify, sbom and build. The probe reports
9 of 9 blocks checked and 0 stale.
