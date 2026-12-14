# spec-v1994 — IPSS-M, from the authors' own reference code

> Status: **SHIPPED**

`ipss-m-mds` (spec-v24 §3.3.1) was recorded as blocked (spec-v1920): the molecular score needs its per-gene
weights, and no open paper reprints them. The authors publish them anyway, in their MIT-licensed R package
`ipssm` (github.com/papaemmelab/ipssm), the reference implementation behind their own web calculator. The
package's test suite pins the best, mean and worst scores of three example patients.

## As built

A translation of `R/IPSSMprocess.R`, `R/Nres.R` and `R/IPSSMmain.R`:

| Step | Rule (the package's) |
|---|---|
| Clinical | hemoglobin, platelets capped at 250 ×10⁹/L, marrow blasts ÷ 5, IPSS-R cytogenetic group as 0–4 |
| TP53 | multi-hit if 2 or more mutations, or 1 with loss of heterozygosity; LOH is inferred from a VAF above 55% or del(17p) |
| SF3B1 | split into SF3B1 with isolated del(5q) (+0.504) and SF3B1 without the listed co-mutations (−0.0794) |
| Residual genes | min(mutated, 2) over 15 genes, adjusted for the ones not tested |
| Score | Σ (value − cohort mean) × weight ÷ ln 2, rounded to 2 decimals |
| Not tested | the headline fills the cohort mean; the best and worst fills give the range shown beside it |

Inputs the package itself clamps are refused instead: hemoglobin outside 4–20 g/dL (the authors' calculator
range), blasts above 20% (the package's "0–20, i.e. MDS"). The 12 residual genes no other rule reads are
entered as two counts (mutated, not tested); BCOR, BCORL1 and STAG2 are asked one by one because the SF3B1
rule reads them.

The two residual-gene counts are required (0 and 12 if none were sequenced): left blank, they would read as
"all tested, none mutated", which is the least alarming answer, so the finders caught it.

The output is the score, its category (Very Low to Very High at −1.5, −0.5, 0, 0.5, 1.5) and, when anything
is not tested, which findings those are, by name, with the best-to-worst range. Survival figures per category are in the paper, not the package, and
are not shown.

## Proof

`test/unit/ipss-m-mds.test.js` reproduces all nine pinned values (pp347 0.30 / 0.31 / 0.63, pp564 4.55,
zeroScore 0.00, with categories), plus the TP53 and SF3B1 rules and each refusal. The worked example is the
package's patient pp347.
