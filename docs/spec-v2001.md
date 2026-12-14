# spec-v2001 — WHO CVD risk (2019 charts)

> Status: **SHIPPED** (`who-cvd-risk`)

The catalog's cardiovascular risk engines were each fitted to one country or continent. WHO's 2019 model is
the one recalibrated to 21 world regions, and its charts are what HEARTS programs use in primary care.

| Source | What it settled |
|---|---|
| Kaptoge et al., Lancet Glob Health 2019;7:e1332 (PMC7025029) | The model: MI/CHD and stroke Cox models, cloglog recalibration by region, combined assuming independence; ages 40–80 |
| CRAN `WHORiskCalculator` 1.1.0 (MIT) | Coefficients as plain text; region recalibration (GBD 2017) from the authors' Stata program `whocvdrisk` |
| 98 outputs of the authors' Stata program (that package's test fixture) | Port matches to 5×10⁻¹³ (laboratory and non-laboratory) |
| WHO HEARTS: risk-based CVD management, 2020 (IRIS 10665/333221) | All 21 regional laboratory charts, 30,800 printed cells: every one reproduced to the printed whole percent at the cell midpoints |

The paper's abstract example (a 60-year-old male smoker, SBP 140, cholesterol 5: "11% in Andean Latin America
to 30% in central Asia") is read off the chart cells, so it matches at the cells' midpoints (11.4% and 29.7%),
not at the exact values.

Only the laboratory-based model shipped here. The non-laboratory model followed in [spec-v2002](spec-v2002.md),
once its charts were read from the PDF itself.

## Proof

`test/unit/who-cvd-risk.test.js`: 42 printed chart cells (two per region), the paper's example, the risk levels,
the refusals.
