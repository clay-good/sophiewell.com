# spec-v1916 — Who says these bands are the source's? Mostly, nothing we can check

> Status: **SHIPPED (2026-12-09)**. A new gated finder, no catalog change (2,393). It found no
> defect, and what it measured is the point.

## The claim

A tile's interpretation can set `sourceQuoted: true`. That is not decoration: it is a claim that the
bands shown are **the source's**, not the house's. [spec-v1915](spec-v1915.md) found one where the
claim was false in the plainest way — the Edmonton Frail Scale credited five frailty cut-points to a
paper that publishes none.

So: how many other tiles make that claim, and how much of it can be checked?

| | |
|---|---|
| tiles setting `sourceQuoted: true` | **1,525** |
| of those, stating numeric band edges | **1,151** |
| of those, whose citation is a PMC article | 10 |
| **of those, where PMC holds the full text** | **3** |

`scripts/probe-band-not-in-source.mjs` fetches those three, and asks whether the numbers their bands
state appear in the paper at all. **None is missing one.** No defect.

But the verdict covers **3 of 1,151 claims — 0.26%.** Eleven hundred tiles tell the reader their band
edges come from a named source, and almost none of it is checkable without a human opening a
paywalled PDF. That is the finding: not that the claims are wrong, but that **this is the repo's
largest unverifiable claim surface**, and until now nothing said so. The gate floors the 1,151, not
the 3, so a collapse in what the probe can *see* fails even though its verdict would still read
clean.

## The probe was wrong twice before it was right

**It accepted an abstract as the source.** The first version admitted any PMC response over 2,000
characters. PMC carries many older articles as metadata and abstract only — McIsaac 1998 is 3,083
characters of abstract — so the probe duly reported that the McIsaac bands state probabilities absent
from their source. True of the abstract; silent about the paper. The fix is structural, not a bigger
number: the presence of a `<body>` element is what says PMC holds the full text.

**Its reach line counted the sample as the population.** I incremented the claim-surface counter
*after* the PMC filter, so the line read "out of 10 tiles that claim their numeric bands are their
source's" when the true figure is 1,151. A denominator that silently describes the sample is exactly
the error [spec-v1911](spec-v1911.md) made about its own finders, repeated inside the instrument
built to catch that class of thing.

Both are the same mistake in different clothes: a measurement that reports confidently about a
population it never reached.

## The one candidate, read rather than believed

`mcisaac` was the only hit, and it is **not a defect.** Its abstract says the score ranges "from 0 to
4" while the tile's bands run to 5 — but the tile implements the modified score correctly: four
Centor features plus the age adjustment (+1 for ages 3-14, −1 for 45 and over), so 5 is reachable and
the abstract's range describes the clinical criteria alone. The worked example confirms it: age 50
with all four features scores 3, not 4.

Had the probe been trusted instead of read, the "fix" would have broken a correct tile. Every row
this finder prints is a candidate, and its ledger entry says so.

## Verification

Lint's 25 gates, the finder suite at 51 tests with **22 of 22 finders now carrying a reach floor**,
the full unit suite, MCP tests, a11y, data:verify, sbom and build.
