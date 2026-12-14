# spec-v1988 — SCORE2-Diabetes, built from the authors' own calculator

> Status: **SHIPPED**

`score2-diabetes` (spec-v17 §3.1.4) was the last tile held back for a source. spec-v1923 found the paper open
access (PMC10361012) but its Table 2 rounded: those hazard ratios do not reproduce the paper's own worked
examples, and the exact effects sat in a supplement behind a reCAPTCHA, which this repo does not bypass.

The same supplement is served by Europe PMC's `supplementaryFiles` endpoint for the article, with no check in
front of it. It carries the authors' calculator spreadsheet (appendix 2), with every component effect, the
centering values and the formula in its cells.

## The model, verified three ways

| Check | Result |
|---|---|
| Authors' spreadsheet, its own pre-filled case (age 53, diagnosed at 30, smoker, 110 mmHg, TC 4.5, HDL 1.4, HbA1c 55, eGFR 95, moderate region) | 13.116444885691047% men, 10.302441868725165% women: matched to 1e-12 |
| CRAN `RiskScorescvd` 0.4.0, `SCORE2-Diabetes` function | the same coefficients, term for term |
| Paper's worked examples (age 60, non-smoker, 140 mmHg, TC 5.5, HDL 1.3, moderate region) | man A 11.0, man B 17.2, woman B 12.7, all as printed |

The linear predictor is SCORE2's shape with a diabetes term, its age interaction, the age at diagnosis, HbA1c
(centered at 31 mmol/mol, per 9.34), and ln eGFR (centered at 4.5, per 0.15, with a squared term). Baseline
survival (0.9605 men, 0.9776 women) and the four region recalibrations are SCORE2's, as the paper says; the
spreadsheet uses those, not the 0.9625 / 0.9795 that the rounded table suggested.

One printed figure does not match: woman A computes 7.6% where the paper's text says 7.9%. The abstract rounds
the same woman to 8%, both spreadsheet cases match exactly, and the other three examples are exact, so this is
read as a typo in the text and recorded here rather than fitted.

## Judgments

- **No risk category.** The paper states none. The 2023 ESC diabetes guideline's cut-points could not be read
  from a reachable source, so the tile prints the percentage only, the way `arvc-risk` does.
- **Ages 40 to 69 only**, the range of the authors' own risk charts, refused in the fitted-model sentence
  (`fittedAgeFault`).
- **HbA1c in mmol/mol only.** A percentage typed into the field (7.5) would read as 2.8% NGSP and lower the
  risk. Below 20 mmol/mol (4.0% NGSP) is refused with the conversion: subtract 2.15, multiply by 10.929.
- **A diagnosis age later than today's age** is refused. A blank field, a zero eGFR (it enters as a log) and a
  missing region are refused, never computed.

## Proof

`test/unit/score2-diabetes.test.js` (6 tests): the spreadsheet pin, the paper's examples, and each refusal.
The tool is wired into the catalog, its page, the agent registry, and every count surface (2,393 to 2,394).
The two records that called it blocked (`scripts/probe-source-block-stale.mjs`,
`scripts/probe-spec-id-alias.mjs`) no longer list it.
