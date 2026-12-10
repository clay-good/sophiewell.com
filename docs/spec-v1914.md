# spec-v1914 — `arvc-risk`, and the retracted paper the spec told me to build from

> Status: **SHIPPED (2026-12-09)**. Catalog 2,392 → **2,393**. Closes the last buildable tile
> of [spec-v209](spec-v209.md) §2.2.

## Why this one

[spec-v1913](spec-v1913.md) separated the eleven specs below SHIPPED into the blocked and the
buildable, and found five tools in three specs with no recorded blocker. Of those five, only this
one has an open-access source: `advance-cvd`, `ukpds-risk` and `garvan-fracture` are in journals
with no PMC copy, and `seattle-hf` turns out to be **already deferred in the code** — the lib
header records that its coefficient, baseline-survival and device-modifier set is not reproducible
from two open sources, which is [spec-v97](spec-v97.md)'s bar. That note is in
`lib/cardiology-risk-v209.js`, not in the spec, which is why spec-v1913's sweep over spec text
read the wave as unblocked. **A spec is not where this repo keeps its blockers.**

The lib header also already listed `arvcRisk` among its exports. The function did not exist.

## The paper the spec cites is retracted

spec-v209 §2.2 cites Eur Heart J 2019;40(23):1850-1858. PubMed carries that article under the
title **"Retracted and Republished: A new prediction model for ventricular arrhythmias in
arrhythmogenic right ventricular cardiomyopathy."** Building from the cited DOI would have
implemented a withdrawn model.

The republication is Eur Heart J 2022;43(32):e1-e9 (`10.1093/eurheartj/ehac180`, PMC9392651), and
it is what this tile implements. The citation in spec-v209 has been corrected to point there, with
the retraction named so nobody re-reads the old one.

I found this only because the first `efetch` came back with the retraction in the title. Nothing in
the spec, and nothing in a search for the model by name, says the source was withdrawn.

## The model, verified three ways

```
P(sustained VA within 5 years) = 1 − 0.8396^exp(LP)

LP = 0.488·male − 0.022·age + 0.657·recent cardiac syncope + 0.811·NSVT
     + 0.170·ln(24 h PVC count) + 0.113·(anterior + inferior leads with TWI) − 0.025·RVEF
```

[spec-v97](spec-v97.md) asks for two independent open sources. There are three checks here:

| check | source |
|---|---|
| the formula as published | the republication itself (PMC9392651) |
| the same formula, restated verbatim | an independent external-validation paper (PMC9392650) |
| **each coefficient against its own hazard ratio** | the republication's model table |

The third is the one worth keeping. Every coefficient is the natural log of the hazard ratio the
same paper prints: male 1.63 → 0.488, syncope 1.93 → 0.657, NSVT 2.25 → 0.811, PVC(ln) 1.19 →
0.170, TWI 1.12 → 0.113. That is an **arithmetic** check on the transcription rather than another
reading of the same sentence, and it is asserted in the unit tests, so a slipped digit fails a test
even if every other number still looks plausible.

## Three judgments, each of which could have gone the easy way

**No risk band.** The paper weighs a range of possible ICD thresholds against the ITFC consensus
algorithm (its Figure 3) and endorses none. So the tile reports the percentage and says the source
endorses no threshold. Inventing "low / intermediate / high" here would have been a cutoff stated
in this repo's voice that its source does not carry. The house already has this pattern — "no
cutoff is asserted because the source publishes none" — and a test asserts those three words never
appear in the band.

**Five years only, though the spec asked for 1, 2 and 5.** Only the 5-year baseline survival is in
the paper's main text; the 1- to 4-year terms are in supplementary Table S7, which is not readable
from the sources I can reach. Shipping a 1-year number would have meant inventing a baseline. The
spec's §2.2 now records the reduction and why.

**Sex is three-state, not a checkbox.** It carries a hazard ratio of 1.63, and an unticked box
would mean both "female" and "not answered yet" — so a reader who never reached the control would
be silently scored as female. That is the silent-default vein this repo has mined repeatedly
([spec-v1684](spec-v1684.md)), so sex refuses when absent. A zero PVC count refuses for a related
reason: the count enters as `ln()`, so 0 is **outside** the published domain rather than a low
value, and substituting `ln(1) = 0` would answer a question the model cannot answer.

## Worked example

A 35-year-old man, diagnosed with definite ARVC, prior NSVT, 1,000 PVCs on 24-hour Holter, four
anterior/inferior leads with T-wave inversion, RVEF 40%: **42.6%** 5-year risk of a first sustained
ventricular arrhythmia. Hand-checked: LP = 1.155318, exp(LP) = 3.17513, 1 − 0.8396^3.17513 = 0.4260.

## Verification

12 unit tests for this tile (worked example, an independent re-derivation of the formula, the
hazard-ratio cross-check, the empty form, an unanswered sex, a zero PVC count, out-of-range values,
the absent threshold, every predictor moving the answer, and the direction of each). Then lint's 25
gates, 20,440 unit tests, 495 MCP tests, a11y, data:verify, sbom and build.

Count surfaces moved: README's blurb, its source-link line (2,290 → 2,291 of 2,393), the group-G
table in `docs/architecture.md`, the parity close-line, `index.html`, `package.json`, and the MCP
coverage ledger — which caught the omission itself, because [spec-v1910](spec-v1910.md) had just
made it bidirectional.
