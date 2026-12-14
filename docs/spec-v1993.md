# spec-v1993 — CRASH-2, pinned to the paper's own chart

> Status: **SHIPPED**

`crash2-mortality` (spec-v207 §2.2) was recorded as held behind a bot check alongside CAHP. It was not: the
paper is open access in the BMJ (PMC3419468), and Europe PMC serves its web appendix, which prints both
models' equations.

## The source disagrees with itself

The appendix's simple model, `log odds = -4.333 + 0.742 MIC + 1.224 LIC - 0.289 AGE - 0.085 AGE² + 0.015 AGE³
- 0.128 SBP + 0.028 SBP² + 0.002 SBP³ - 0.231 GCS + 0.005 GCS²`, has two problems:

- It never says how AGE is scaled, though it defines SBP as (sbp − 120)/10 and GCS as gcs − 15.
- Its linear age term is negative, while the full model's is +0.316.

The paper's figure 4 settles both. It is a chart of 300 cells (age × GCS × SBP × income), each colored by the
model's risk at the cell's midpoint, in four bands. I read each cell's color from the image's pixels (all 300
are a single color) and evaluated readings of the formula against the 180 cells with closed SBP ranges:

| Reading of AGE | Linear term | Cells matched (of 180) |
|---|---|---|
| (age − 20)/10, the footnote's reference age | +0.289 | **175** |
| (age − 20)/10 | −0.289 (as printed) | 63 |
| (age − 30)/10 | +0.289 | 149 |
| age/10 | +0.289 | 104 |

The 5 misses all sit within 2.5 points of a band edge (for example 47.7% in a cell colored over 50%). That is
what the chart drawn from unrounded coefficients looks like against a formula printed to 3 decimals.

The full model was not built. Its footnote gives reference values (respiratory rate 11, heart rate 90) that
disagree with its own transforms (centered at 12 and 70), and no figure can check it.

## As built

| Input | Accepted | Why |
|---|---|---|
| Age | 15 to 81 | the chart's age bands |
| Systolic BP | 20 to 200 mmHg | above 200 the cubic term rises steeply (240 mmHg reads 86% for an alert 30-year-old); the chart's top column is "over 190" |
| GCS | 3 to 15, whole | |
| Country income | high, middle, low | required; never assumed |

The output is the risk of death in hospital within 4 weeks, for an average hospital in that income group with
no tranexamic acid, and the chart's band it falls in (under 6%, 6 to 20%, 21 to 50%, over 50%). The bands
are the paper's own; no other label is added.

## Proof

`test/unit/crash2-mortality.test.js`: the chart reproduction (175 of 180, the rest within 2.5 points of an
edge), the library against a hand-expanded log odds, and each refusal. The spec-status row for spec-v207 now
names CAHP alone.
