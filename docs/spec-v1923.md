# spec-v1923 — SCORE2-Diabetes is open after all, and still not buildable

> Status: **SHIPPED (2026-12-09)**. One ledger row re-specified, no catalog change (2,393).
> **Corrects [spec-v1920](spec-v1920.md)**, which said the original is not in PMC. It is. The block
> is real but much narrower than recorded, and it is now one manual download from gone.

## The blocks were re-tested, and one was mine

Source blocks are claims about a moment. Nine were re-queried today. Eight still hold —
`garvan-fracture`, `ukpds-risk`, `advance-cvd`, `seattle-hf`, `ipss-m-mds`, `p-mods`, `balad-2` and
`pg-sga` all return closed originals. One did not:

**`score2-diabetes` is open access** — PMC10361012, *European Heart Journal*,
doi `10.1093/eurheartj/ehad260`. spec-v1920 reported "the 2023 original is not in PMC", and that was
wrong: my title query matched validation papers instead of the paper itself. The block was my search,
not the literature.

## What the open paper gives, and what it withholds

Enough to look buildable:

- **Table 2** lists every predictor as a sub-distribution hazard ratio, per sex, with age-interaction
  terms — the SCORE2 variables plus diabetes age at diagnosis, HbA1c and ln-eGFR with a quadratic term.
- The **centering values** (age 60, SBP 120, total cholesterol 6, HDL 1.3, diabetes onset 50, HbA1c 31
  mmol/mol, ln-eGFR 4.5), the **SDs** (HbA1c 9.34 mmol/mol, ln-eGFR 0.15) and the **baseline survival**
  (0.9625 men, 0.9795 women).
- A decisive sentence: *the rescaling factors used in recalibration of SCORE2-Diabetes were identical
  to those used in recalibration of the SCORE2 risk models* — the four-region `scale1`/`scale2` pairs
  this repo already carries in `lib/cvrisk-v103.js`.
- Four published worked examples, in the moderate-risk region: 11% and 17% for a man, 8% and 13% for
  a woman.

And not enough to build. Those hazard ratios are **combined and rounded to two decimals**, and they do
not reproduce the paper's own examples:

| inputs read as | man, ex. 1 (11%) | man, ex. 2 (17%) | woman, ex. 1 (8%) | woman, ex. 2 (13%) |
|---|---|---|---|---|
| the centering values | 9.9 | 16.1 | 6.6 | 11.2 |
| 140 / 6.0 / 1.3 (closest) | 10.9 | 17.7 | 7.4 | 12.4 |

The men come close under one reading of "average conventional risk factors"; the women stay about 0.6
points low under every reading tried. A tile that misses its source's own example by that much is not
a tile this catalog should carry, and guessing which rounding or which "average" closes the gap is the
move that shipped a retracted citation at [spec-v1914](spec-v1914.md).

The paper says where the real numbers are: *Supplementary data online, Supplementary methods* holds the
full component effects. That file is published alongside the article and is **behind a reCAPTCHA**,
which is not something to work around.

## Two details worth keeping

- **One table cell is missing from the publisher's XML.** The row for diabetes age at diagnosis
  declares five columns and carries four, which leaves the men's age-interaction term ambiguous. The
  rendered HTML settles it: men 0.90 with an **empty** interaction cell, women 0.89 with "–". Reading
  the table through the rendered page, not the XML, is what resolved it.
- **The architecture is already here.** `recalibrate()` with the cloglog link, the four-region scale
  pairs and the SCORE2 centering conventions are all in `lib/cvrisk-v103.js`. When the supplement
  arrives this is a coefficient block and a renderer, not a new engine.

## Status

`score2-diabetes` stays blocked, re-specified from "no open source" to "open source, rounded table,
exact coefficients in a reCAPTCHA-gated supplement". It is **owner-gated**: one manual download
unblocks a full build.

## Verification

Lint's 25 gates, the full unit suite, MCP tests, a11y, data:verify, sbom and build.
